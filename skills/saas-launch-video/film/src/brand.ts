import { continueRender, delayRender, staticFile } from 'remotion';
import data from './brand.json';

export interface ZoomTarget {
  scale: number;
  x: number;
  y: number;
}

export interface BrandConfig {
  name: string;
  domain: string;
  mode: 'light' | 'dark';
  logo: {
    kind: 'badge' | 'flat' | 'detailed';
    light: boolean;
    ratio: number;
  };
  theme: {
    dark: boolean;
    background: string;
    card: string;
    surface: string;
    ink: string;
    muted: string;
    border: string;
    accent: string;
    accentEnd: string;
    onAccent: string;
  };
  fonts: {
    display: string;
    body: string;
    weight: number;
    faces: Array<{ family: string; file: string; weight?: string; style?: string }>;
  };
  headline: string;
  subheadline: string;
  accentLine: string;
  routeLabels: string[];
  pages: string[];
  zooms: {
    search: ZoomTarget;
    grid: ZoomTarget;
  };
  cta: string;
  sound: string | null;
}

export const brand = data as BrandConfig;

export const mediaFile = (name: string) => staticFile(`brand/${name}`);

export const fontStack = (family: string) =>
  `"${family}", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mixWithWhite(hex: string, ratio: number): string {
  const [r, g, b] = hexToRgb(hex);
  const mr = Math.round(255 * (1 - ratio) + r * ratio);
  const mg = Math.round(255 * (1 - ratio) + g * ratio);
  const mb = Math.round(255 * (1 - ratio) + b * ratio);
  return `rgb(${mr}, ${mg}, ${mb})`;
}

let fontsLoaded = false;
export function loadBrandFonts() {
  if (fontsLoaded || typeof document === 'undefined' || !brand.fonts.faces.length) return;
  fontsLoaded = true;
  const handle = delayRender('Loading brand fonts');
  Promise.all(
    brand.fonts.faces.map(async (f) => {
      try {
        const face = new FontFace(f.family, `url(${mediaFile(f.file)})`, {
          weight: f.weight ?? '400',
          style: f.style ?? 'normal',
        });
        await face.load();
        document.fonts.add(face);
      } catch {
        // Fallback to system stack
      }
    }),
  ).finally(() => continueRender(handle));
}
