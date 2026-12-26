// Multi-page brand & live demo extractor (up to 7 pages + demo.mp4 + phone.png) with --mode=light|dark.
// Usage: node scripts/brand.mjs https://example.com [--mode=dark|light]
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { ensureBrowser } from '@remotion/renderer';
import { chromium } from 'playwright-core';

const args = process.argv.slice(2);
const link = args.find((a) => !a.startsWith('--'));
const modeArg = args.find((a) => a.startsWith('--mode='))?.split('=')[1];
const mode = modeArg === 'light' ? 'light' : 'dark';

if (!link) throw new Error('Give a website link: node scripts/brand.mjs https://example.com [--mode=dark|light]');
const site = new URL(link.includes('://') ? link : `https://${link}`);
if (site.protocol !== 'https:' && site.protocol !== 'http:') throw new Error(`Not a website link: ${link}`);

const DIR = 'public/brand';
const TMP_VIDEO = `${DIR}/_raw_video`;
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 402, height: 900 };

rmSync(DIR, { recursive: true, force: true });
mkdirSync(TMP_VIDEO, { recursive: true });

const status = await ensureBrowser();
if (!status.path) throw new Error(`Remotion has no browser to use: ${status.type}`);
const browser = await chromium.launch({ executablePath: status.path });
const styles = new Map();

const initScript = (m) => {
  try {
    localStorage.setItem('macindex-ui-v1', JSON.stringify({ state: { theme: m }, version: 0 }));
  } catch {}
};

const applyThemeHint = async (page) => {
  await page.evaluate((m) => {
    document.documentElement.dataset.theme = m;
    document.documentElement.classList.toggle('dark', m === 'dark');
    try {
      const uiRaw = localStorage.getItem('macindex-ui-v1');
      if (uiRaw) {
        const parsed = JSON.parse(uiRaw);
        if (parsed?.state) {
          parsed.state.theme = m;
          localStorage.setItem('macindex-ui-v1', JSON.stringify(parsed));
        }
      }
    } catch {}
  }, mode);
};

// 1. Record live interactive session on Home
const recContext = await browser.newContext({
  viewport: DESK,
  deviceScaleFactor: 1,
  colorScheme: mode,
  recordVideo: { dir: TMP_VIDEO, size: DESK },
});
await recContext.addInitScript(initScript, mode);
const recStart = Date.now();
const page = await recContext.newPage();
page.on('response', async (r) => {
  if (r.request().resourceType() === 'stylesheet' && r.ok()) {
    styles.set(r.url(), await r.text().catch(() => ''));
  }
});

const answer = await page.goto(site.href, { waitUntil: 'load', timeout: 45_000 });
if (!answer?.ok()) throw new Error(`${site.href} answered ${answer?.status()}`);
await page.waitForTimeout(2000);
await applyThemeHint(page);
await page.keyboard.press('Escape');
await page.evaluate(() => {
  document
    .querySelectorAll('[id*=cookie i], [class*=cookie i], [id*=consent i], [class*=consent i]')
    .forEach((e) => {
      if (!['HTML', 'BODY', 'MAIN'].includes(e.tagName)) e.remove();
    });
});
await page.waitForTimeout(500);
const readySec = ((Date.now() - recStart) / 1000).toFixed(2);
await page.waitForTimeout(1000);

// Capture page-0.png (home hero)
await page.screenshot({ path: `${DIR}/page-0.png` });

// Smooth scroll down to showcase live directory/content
for (let step = 0; step < 16; step++) {
  await page.mouse.wheel(0, 65);
  await page.waitForTimeout(55);
}
await page.waitForTimeout(700);

// Interact with search input if present
const searchInput = page.locator('input[type="search"], input[placeholder*="search" i]').first();
if (await searchInput.count()) {
  await searchInput.click().catch(() => {});
  await page.waitForTimeout(300);
  await page.keyboard.type('notch', { delay: 110 }).catch(() => {});
  await page.waitForTimeout(1400);
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(300);
}

// Smooth scroll further for snapZoom2
for (let step = 0; step < 12; step++) {
  await page.mouse.wheel(0, 75);
  await page.waitForTimeout(55);
}
await page.waitForTimeout(800);

// Extract internal links (including app/detail pages + nav routes) & theme tokens
const info = await page.evaluate((m) => {
  const clean = (s) => (s ?? '').split(/\s+/).join(' ').trim();
  const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  const toHex = (css) => {
    if (!css || css === 'transparent') return null;
    pen.clearRect(0, 0, 1, 1);
    pen.fillStyle = '#0000';
    pen.fillStyle = css;
    pen.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
    if (a < 20) return null;
    return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
  };
  const lum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const rootStyle = getComputedStyle(document.documentElement);
  const vars = {};
  for (const sheet of document.styleSheets) {
    try {
      for (const rule of sheet.cssRules) {
        if (!rule.style) continue;
        for (const prop of rule.style) {
          if (prop.startsWith('--')) {
            const hex = toHex(rootStyle.getPropertyValue(prop).trim());
            if (hex) vars[prop] = hex;
          }
        }
      }
    } catch {}
  }

  const isDark = m === 'dark';
  const background = toHex(getComputedStyle(document.body).backgroundColor) || vars['--background'] || (isDark ? '#0d0d10' : '#f4f4f6');
  const ink = vars['--foreground'] || toHex(getComputedStyle(document.body).color) || (isDark ? '#f4f4f5' : '#111113');
  const card = vars['--card'] || vars['--surface-card'] || (isDark ? '#18181b' : '#ffffff');
  const surface = vars['--muted'] || vars['--secondary'] || (isDark ? '#27272a' : '#ededf0');
  const muted = vars['--muted-foreground'] || (isDark ? '#a1a1aa' : '#52525b');
  const border = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(12,12,14,0.12)';

  const candidates = [vars['--primary'], vars['--signal'], vars['--brand'], vars['--ring']].filter(Boolean);
  for (const el of document.querySelectorAll('a, button')) {
    const bg = toHex(getComputedStyle(el).backgroundColor);
    if (bg) candidates.push(bg);
  }
  const sat = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
    return Math.max(r, g, b) - Math.min(r, g, b);
  };
  const accent = candidates.find((c) => sat(c) > 0.25) || '#ff5722';
  const accentEnd = vars['--primary-end'] || vars['--signal-hover'] || accent;
  const onAccent = lum(accent) > 0.45 ? '#111113' : '#ffffff';

  const skipPattern = /\/(login|auth|privacy|terms|refund|sitemap|ai\.txt|llms|api\/)/i;
  const allLinks = [...document.querySelectorAll('a[href]')]
    .map((a) => {
      try {
        const u = new URL(a.href, location.origin);
        return { href: u.href, path: u.pathname, label: clean(a.innerText).split('\n')[0].slice(0, 28) };
      } catch {
        return null;
      }
    })
    .filter((l) => l && l.href.startsWith(location.origin) && l.path !== '/' && !skipPattern.test(l.path));

  // Prioritize diverse routes: 1-2 nav/directory routes, 1-2 detail pages (/apps/...), deals/compare/pricing
  const seenPaths = new Set();
  const routes = [];
  const pushUnique = (l) => {
    if (!l || seenPaths.has(l.path)) return;
    seenPaths.add(l.path);
    routes.push(l);
  };

  const detailLink = allLinks.find((l) => /\/(apps|product|item|tool)\//i.test(l.path));
  const compareLink = allLinks.find((l) => /\/(compare|alternatives)\b/i.test(l.path));
  const dealsLink = allLinks.find((l) => /\/(deals|pricing|homebrew|open-source)\b/i.test(l.path));
  if (detailLink) pushUnique(detailLink);
  if (compareLink) pushUnique(compareLink);
  if (dealsLink) pushUnique(dealsLink);
  for (const l of allLinks) {
    pushUnique(l);
    if (routes.length >= 6) break;
  }

  const iconEl = document.querySelector('link[rel*="icon"]');
  const iconUrl = iconEl ? new URL(iconEl.getAttribute('href'), document.baseURI).href : null;
  const h1 = clean(document.querySelector('h1')?.innerText);
  const description = clean(document.querySelector('meta[name="description"]')?.getAttribute('content'));
  const siteName =
    clean(document.querySelector('meta[property="og:site_name"]')?.getAttribute('content')) ||
    clean(document.title.split(/[|\-–—:]/)[0]);
  const h1Font = clean(getComputedStyle(document.querySelector('h1') || document.body).fontFamily.split(',')[0].replace(/["']/g, ''));
  const bodyFont = clean(getComputedStyle(document.body).fontFamily.split(',')[0].replace(/["']/g, ''));

  return {
    siteName,
    title: clean(document.title),
    description,
    h1,
    routes,
    theme: { dark: isDark, background, card, surface, ink, muted, border, accent, accentEnd, onAccent },
    iconUrl,
    h1Font,
    bodyFont,
  };
}, mode);

await recContext.close();

// Convert recorded webm to 60fps mp4
const webmFile = readdirSync(TMP_VIDEO).find((f) => f.endsWith('.webm'));
if (webmFile) {
  execFileSync(
    'ffmpeg',
    [
      '-v', 'error', '-y',
      '-ss', readySec,
      '-i', `${TMP_VIDEO}/${webmFile}`,
      '-r', '60', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16',
      `${DIR}/demo.mp4`,
    ],
    { stdio: 'inherit' },
  );
}
rmSync(TMP_VIDEO, { recursive: true, force: true });

// 2. Explore up to 6 additional internal pages in clean HiDPI context
const shotCtx = await browser.newContext({ viewport: DESK, deviceScaleFactor: 2, colorScheme: mode });
await shotCtx.addInitScript(initScript, mode);
const shotPage = await shotCtx.newPage();
const capturedLabels = [];
const pages = ['page-0.png'];

for (let i = 0; i < 6; i++) {
  const route = info.routes[i];
  const filename = `page-${i + 1}.png`;
  const file = `${DIR}/${filename}`;
  if (route) {
    try {
      await shotPage.goto(route.href, { waitUntil: 'load', timeout: 25_000 });
      await shotPage.waitForTimeout(1300);
      await applyThemeHint(shotPage);
      await shotPage.waitForTimeout(250);
      await shotPage.screenshot({ path: file });
      pages.push(filename);
      capturedLabels.push(route.label || route.path.replace(/\//g, ' ').trim());
      continue;
    } catch {}
  }
  await shotPage.goto(site.href, { waitUntil: 'load', timeout: 25_000 });
  await shotPage.waitForTimeout(900);
  await applyThemeHint(shotPage);
  await shotPage.evaluate((y) => window.scrollTo(0, y), (i + 1) * 550);
  await shotPage.waitForTimeout(350);
  await shotPage.screenshot({ path: file });
  pages.push(filename);
  capturedLabels.push('Explore');
}

// Save logo.png
if (info.iconUrl) {
  try {
    const res = await fetch(info.iconUrl);
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('svg') || info.iconUrl.endsWith('.svg')) {
        const svgPage = await browser.newPage({ viewport: { width: 512, height: 512 } });
        await svgPage.setContent(
          `<body style="margin:0;background:transparent;display:grid;place-items:center;width:512px;height:512px">${buf
            .toString('utf8')
            .replace(/<svg/, '<svg width="512" height="512"')}</body>`,
        );
        await svgPage.screenshot({ path: `${DIR}/logo.png`, omitBackground: true });
        await svgPage.close();
      } else if (ct.includes('png')) {
        writeFileSync(`${DIR}/logo.png`, buf);
      }
    }
  } catch {}
}

// 3. Mobile screenshot in chosen mode
const phoneCtx = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 2, isMobile: true, colorScheme: mode });
await phoneCtx.addInitScript(initScript, mode);
const phonePage = await phoneCtx.newPage();
await phonePage.goto(site.href, { waitUntil: 'load', timeout: 35_000 });
await phonePage.waitForTimeout(1400);
await applyThemeHint(phonePage);
await phonePage.waitForTimeout(300);
await phonePage.screenshot({ path: `${DIR}/phone.png` });

await browser.close();

const domain = site.hostname.replace(/^www\./, '');
const name = info.siteName || domain.split('.')[0];
const headline = info.h1 || info.description || `${name}`;

const brandJson = {
  name,
  domain,
  mode,
  logo: { kind: 'badge', light: false, ratio: 1 },
  theme: info.theme,
  fonts: { display: info.h1Font || 'Inter', body: info.bodyFont || 'Inter', weight: 600, faces: [] },
  headline: headline.slice(0, 64),
  subheadline: (info.description || headline).slice(0, 120),
  accentLine: `Built for ${domain}`,
  demoBenefits: {
    hero: headline.slice(0, 46),
    search: 'Find the right tool in seconds.',
    grid: 'Compare specs, pricing & support.',
  },
  pageBenefits: capturedLabels.map((l) => `Explore ${l} with verified specs.`),
  pages,
  zooms: {
    search: { scale: 1.44, x: 190, y: 145 },
    grid: { scale: 1.24, x: -90, y: -60 },
  },
  cta: domain,
  sound: null,
};

writeFileSync(`${DIR}/site.json`, JSON.stringify(info, null, 2));
writeFileSync('src/brand.json', JSON.stringify(brandJson, null, 2));
console.log(`${name} (${mode} mode): demo.mp4 + ${pages.length} pages + phone ready.`);
