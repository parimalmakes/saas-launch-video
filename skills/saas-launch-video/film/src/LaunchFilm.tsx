import type { CSSProperties, ReactNode } from 'react';
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
} from 'remotion';
import { brand, fontStack, hexToRgb, loadBrandFonts, mediaFile, mixWithWhite } from './brand';
import { FPS, TOTAL_FRAMES, cuts, type SceneId } from './timeline';

const W = 1920;
const H = 1080;
const isLight = brand.mode === 'light';
const t = brand.theme;

const [ar, ag, ab] = hexToRgb(t.accent);
const [er, eg, eb] = hexToRgb(t.accentEnd || t.accent);

const studioInk = isLight ? '#111113' : '#f4f4f6';
const studioMuted = isLight ? '#52525b' : '#a1a1aa';
const chromeBg = isLight ? '#f0ece9' : '#18161a';
const frameBorder = isLight ? `rgba(${ar},${ag},${ab},0.22)` : `rgba(255,255,255,0.18)`;
const shadow3D = isLight
  ? `0 50px 110px -18px rgba(${Math.round(ar * 0.3)},${Math.round(ag * 0.2)},${Math.round(ab * 0.2)},0.28), 0 18px 40px -12px rgba(15,15,20,0.16), 0 0 0 1px rgba(255,255,255,0.85)`
  : `0 60px 130px -15px rgba(0,0,0,0.92), 0 0 80px -20px rgba(${ar},${ag},${ab},0.28), inset 0 1px 0 rgba(255,255,255,0.18)`;

const displayStyle = (size: number, color = studioInk): CSSProperties => ({
  fontFamily: fontStack(brand.fonts.display),
  fontWeight: brand.fonts.weight,
  fontSize: size,
  lineHeight: 1.06,
  letterSpacing: '-0.038em',
  color,
});

const bodyStyle = (size: number, color = studioMuted, weight = 500): CSSProperties => ({
  fontFamily: fontStack(brand.fonts.body),
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.38,
  letterSpacing: '-0.015em',
  color,
});

const LogoMark = ({ size = 84, style }: { size?: number; style?: CSSProperties }) => (
  <Img
    src={mediaFile('logo.png')}
    style={{
      width: size * brand.logo.ratio,
      height: size,
      objectFit: 'contain',
      display: 'block',
      borderRadius: brand.logo.kind === 'badge' ? size * 0.23 : undefined,
      ...style,
    }}
  />
);

/** Brand-inspired living studio backdrop: warm/cool tinted from the product's own accent palette. */
const BrandBackdrop = ({ frame, solid }: { frame: number; solid?: string }) => {
  if (solid) return <AbsoluteFill style={{ background: solid }} />;

  const driftX = Math.sin(frame / 75) * 8;
  const driftY = Math.cos(frame / 90) * 6;

  if (isLight) {
    const p1 = mixWithWhite(t.accent, 0.08);
    const p2 = mixWithWhite(t.accent, 0.16);
    const p3 = mixWithWhite(t.accentEnd || t.accent, 0.24);
    return (
      <AbsoluteFill
        style={{
          background: `linear-gradient(135deg, ${p1} 0%, ${p2} 50%, ${p3} 100%)`,
          backgroundImage: `
            radial-gradient(ellipse 65% 55% at ${22 + driftX}% ${18 + driftY}%, rgba(${ar},${ag},${ab},0.22), transparent 62%),
            radial-gradient(ellipse 60% 55% at ${80 - driftX}% ${84 - driftY}%, rgba(${er},${eg},${eb},0.26), transparent 62%),
            linear-gradient(135deg, ${p1} 0%, ${p2} 50%, ${p3} 100%)
          `,
        }}
      />
    );
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#09080b',
        backgroundImage: `
          radial-gradient(ellipse 68% 58% at ${20 + driftX}% ${16 + driftY}%, rgba(${ar},${ag},${ab},0.32), transparent 62%),
          radial-gradient(ellipse 62% 55% at ${82 - driftX}% ${85 - driftY}%, rgba(${er},${eg},${eb},0.24), transparent 62%),
          linear-gradient(140deg, #0b090d 0%, #151013 50%, #0d0a0c 100%)
        `,
      }}
    />
  );
};

const Stage = ({ frame, solid, children }: { frame: number; solid?: string; children?: ReactNode }) => (
  <AbsoluteFill style={{ overflow: 'hidden' }}>
    <BrandBackdrop frame={frame} solid={solid} />
    {children}
  </AbsoluteFill>
);

const WindowChrome = ({ title }: { title: string }) => (
  <div
    style={{
      height: 42,
      background: chromeBg,
      borderBottom: `1px solid ${frameBorder}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 18px',
      flexShrink: 0,
    }}
  >
    <div style={{ display: 'flex', gap: 8 }}>
      <div style={{ width: 12, height: 12, borderRadius: 6, background: '#ff5f57' }} />
      <div style={{ width: 12, height: 12, borderRadius: 6, background: '#febc2e' }} />
      <div style={{ width: 12, height: 12, borderRadius: 6, background: '#28c840' }} />
    </div>
    <div style={bodyStyle(14, studioMuted, 500)}>{title}</div>
    <div style={{ width: 52 }} />
  </div>
);

const RoutePill = ({ label, f, len }: { label: string; f: number; len: number }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 200 } });
  const op = interpolate(f, [0, 7, len - 7, len], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        bottom: 34,
        opacity: op,
        transform: `translateY(${(1 - s) * 16}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 20px',
        borderRadius: 999,
        background: isLight ? 'rgba(255,255,255,0.95)' : 'rgba(20,18,22,0.94)',
        border: `1px solid ${frameBorder}`,
        boxShadow: '0 14px 34px rgba(0,0,0,0.22)',
      }}
    >
      <div style={{ width: 8, height: 8, borderRadius: 4, background: t.accent }} />
      <span style={bodyStyle(19, studioInk, 600)}>{label}</span>
    </div>
  );
};

/** Beat 1: Snappy logo + name slam */
const SlamScene = ({ frame, f }: { frame: number; f: number }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 11, mass: 0.5, stiffness: 230 } });
  return (
    <Stage frame={frame}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          transform: `scale(${interpolate(s, [0, 1], [0.74, 1])})`,
          opacity: interpolate(f, [0, 5], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <LogoMark size={116} />
        <span style={displayStyle(98)}>{brand.name}</span>
      </div>
    </Stage>
  );
};

/** Beat 2: Kinetic word-by-word headline reveal */
const KineticHeadlineScene = ({ frame, f }: { frame: number; f: number }) => {
  const words = brand.headline.split(' ');
  return (
    <Stage frame={frame}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexWrap: 'wrap',
          alignContent: 'center',
          justifyContent: 'center',
          gap: '12px 20px',
          padding: '0 240px',
        }}
      >
        {words.map((w, i) => {
          const p = spring({ frame: Math.max(0, f - i * 3), fps: FPS, config: { damping: 13, mass: 0.5, stiffness: 220 } });
          const isHighlight = i >= words.length - 2;
          return (
            <span
              key={`${w}-${i}`}
              style={{
                ...displayStyle(82, isHighlight ? t.accent : studioInk),
                opacity: p,
                transform: `translateY(${(1 - p) * 28}px)`,
                display: 'inline-block',
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </Stage>
  );
};

/** Beat 3: Rapid 6-page montage flash cut */
const RapidMontageScene = ({ frame, f, len }: { frame: number; f: number; len: number }) => {
  const count = Math.min(6, brand.pages.length);
  const idx = Math.min(count - 1, Math.floor((f / len) * count));
  const src = brand.pages[idx] || brand.pages[0];
  return (
    <Stage frame={frame}>
      <div
        style={{
          position: 'absolute',
          inset: 52,
          borderRadius: 22,
          overflow: 'hidden',
          border: `1px solid ${frameBorder}`,
          boxShadow: shadow3D,
          transform: `scale(${1 + idx * 0.025})`,
        }}
      >
        <Img src={mediaFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
      </div>
    </Stage>
  );
};

/** Beats 4, 5, 6: Continuous live 3D browser demo + dual snap-zooms */
const LiveDemo3D = ({
  frame,
  beat,
  f,
  len,
}: {
  frame: number;
  beat: 'hero3D' | 'snapZoom1' | 'snapZoom2';
  f: number;
  len: number;
}) => {
  const videoStart = cuts.find((c) => c.id === 'hero3D')!.at;
  const videoOffset = Math.max(0, frame - videoStart);

  let scale = 1;
  let rotX = 0;
  let rotY = 0;
  let tx = 0;
  let ty = 0;
  let label = brand.domain;

  if (beat === 'hero3D') {
    const enter = spring({ frame: f, fps: FPS, config: { damping: 13, mass: 0.6, stiffness: 175 } });
    scale = interpolate(enter, [0, 1], [0.82, 1.0]);
    rotX = interpolate(enter, [0, 1], [16, 2]);
    rotY = interpolate(enter, [0, 1], [-14, -2]);
  } else if (beat === 'snapZoom1') {
    const zoom = spring({ frame: f, fps: FPS, config: { damping: 13, mass: 0.55, stiffness: 170 } });
    scale = interpolate(zoom, [0, 1], [1.0, brand.zooms.search.scale]);
    rotX = interpolate(zoom, [0, 1], [2, 0]);
    rotY = interpolate(zoom, [0, 1], [-2, 4]);
    tx = interpolate(zoom, [0, 1], [0, brand.zooms.search.x]);
    ty = interpolate(zoom, [0, 1], [0, brand.zooms.search.y]);
    label = 'Live search & filtering';
  } else {
    const pan = spring({ frame: f, fps: FPS, config: { damping: 14, mass: 0.6, stiffness: 165 } });
    scale = interpolate(pan, [0, 1], [brand.zooms.search.scale, brand.zooms.grid.scale]);
    rotY = interpolate(pan, [0, 1], [4, -3]);
    tx = interpolate(pan, [0, 1], [brand.zooms.search.x, brand.zooms.grid.x]);
    ty = interpolate(pan, [0, 1], [brand.zooms.search.y, brand.zooms.grid.y]);
    label = 'Verified native specs';
  }

  return (
    <Stage frame={frame}>
      <div style={{ position: 'absolute', inset: 0, perspective: 1400, display: 'grid', placeItems: 'center' }}>
        <div
          style={{
            width: 1540,
            height: 890,
            borderRadius: 20,
            background: t.card,
            border: `1px solid ${frameBorder}`,
            boxShadow: shadow3D,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            transform: `translate(${tx}px, ${ty}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`,
            transformStyle: 'preserve-3d',
          }}
        >
          <WindowChrome title={brand.domain} />
          <OffthreadVideo
            src={mediaFile('demo.mp4')}
            startFrom={videoOffset}
            muted
            style={{ width: '100%', height: 848, objectFit: 'cover', objectPosition: 'top' }}
          />
        </div>
      </div>
      <RoutePill label={label} f={f} len={len} />
    </Stage>
  );
};

/** Beats 7–12: Fast whip-pan 3D transitions across 6 explored internal pages */
const RouteWhipScene = ({
  frame,
  pageIndex,
  dir,
  f,
  len,
}: {
  frame: number;
  pageIndex: number;
  dir: 1 | -1;
  f: number;
  len: number;
}) => {
  const enter = spring({ frame: f, fps: FPS, config: { damping: 13, mass: 0.5, stiffness: 210 } });
  const slideX = interpolate(enter, [0, 1], [dir * 460, 0]);
  const rotY = interpolate(enter, [0, 1], [dir * 18, dir * -2]);
  const rotX = interpolate(f, [0, len], [5, 0], { extrapolateRight: 'clamp' });
  const driftZoom = interpolate(f, [0, len], [1.02, 1.12], { extrapolateRight: 'clamp' });
  const src = brand.pages[pageIndex] || brand.pages[pageIndex % brand.pages.length];
  const label = brand.routeLabels[pageIndex - 1] || 'Explore';

  return (
    <Stage frame={frame}>
      <div style={{ position: 'absolute', inset: 0, perspective: 1400, display: 'grid', placeItems: 'center' }}>
        <div
          style={{
            width: 1560,
            height: 900,
            borderRadius: 20,
            background: t.card,
            border: `1px solid ${frameBorder}`,
            boxShadow: shadow3D,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            transform: `translateX(${slideX}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${driftZoom})`,
          }}
        >
          <WindowChrome title={brand.domain} />
          <Img src={mediaFile(src)} style={{ width: '100%', height: 858, objectFit: 'cover', objectPosition: 'top' }} />
        </div>
      </div>
      <RoutePill label={label} f={f} len={len} />
    </Stage>
  );
};

/** Beat 13: 3D cascading fan-out of 6 real pages */
const Cascade3DScene = ({ frame, f }: { frame: number; f: number }) => {
  const slice = brand.pages.slice(0, 6);
  return (
    <Stage frame={frame}>
      <div style={{ position: 'absolute', inset: 0, perspective: 1600 }}>
        {slice.map((src, i) => {
          const p = spring({ frame: Math.max(0, f - i * 4), fps: FPS, config: { damping: 14, mass: 0.55, stiffness: 185 } });
          const x = -360 + i * 145;
          const y = -95 + i * 38;
          const rotY = -16 + i * 2.5;
          return (
            <div
              key={`${src}-${i}`}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 920,
                height: 575,
                marginLeft: -460,
                marginTop: -288,
                borderRadius: 18,
                overflow: 'hidden',
                border: `1px solid ${frameBorder}`,
                boxShadow: shadow3D,
                opacity: p,
                transform: `translate(${x}px, ${y + (1 - p) * 160}px) rotateX(8deg) rotateY(${rotY}deg) scale(${interpolate(p, [0, 1], [0.85, 1])})`,
              }}
            >
              <Img src={mediaFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

/** Beat 14: Dual opposing angled 3D filmstrips of all captured pages */
const Filmstrip3DScene = ({ frame, f, len }: { frame: number; f: number; len: number }) => {
  const shift1 = interpolate(f, [0, len], [40, -340]);
  const shift2 = interpolate(f, [0, len], [-340, 40]);
  const strip = [...brand.pages, ...brand.pages];

  return (
    <Stage frame={frame}>
      <div
        style={{
          position: 'absolute',
          inset: -80,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 36,
          transform: 'rotate(-6deg) scale(1.06)',
        }}
      >
        <div style={{ display: 'flex', gap: 28, transform: `translateX(${shift1}px)` }}>
          {strip.map((s, i) => (
            <Img
              key={`t-${i}`}
              src={mediaFile(s)}
              style={{
                width: 680,
                height: 425,
                objectFit: 'cover',
                borderRadius: 18,
                border: `1px solid ${frameBorder}`,
                boxShadow: shadow3D,
              }}
            />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 28, transform: `translateX(${shift2}px)` }}>
          {strip.map((s, i) => (
            <Img
              key={`b-${i}`}
              src={mediaFile(s)}
              style={{
                width: 680,
                height: 425,
                objectFit: 'cover',
                borderRadius: 18,
                border: `1px solid ${frameBorder}`,
                boxShadow: shadow3D,
              }}
            />
          ))}
        </div>
      </div>
    </Stage>
  );
};

/** Beat 15: Desktop + iPhone 3D hardware duo */
const MobileDesktop3DScene = ({ frame, f, len }: { frame: number; f: number; len: number }) => {
  const enter = spring({ frame: f, fps: FPS, config: { damping: 14, mass: 0.55, stiffness: 185 } });
  const deskX = interpolate(enter, [0, 1], [-180, 0]);
  const phoneX = interpolate(enter, [0, 1], [180, 0]);
  const float = interpolate(f, [0, len], [6, -8]);

  return (
    <Stage frame={frame}>
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 120,
          width: 1280,
          height: 830,
          borderRadius: 20,
          background: t.card,
          border: `1px solid ${frameBorder}`,
          boxShadow: shadow3D,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          transform: `translate(${deskX}px, ${float}px)`,
        }}
      >
        <WindowChrome title={brand.domain} />
        <Img src={mediaFile(brand.pages[1] || brand.pages[0])} style={{ width: '100%', height: 788, objectFit: 'cover', objectPosition: 'top' }} />
      </div>

      <div
        style={{
          position: 'absolute',
          right: 115,
          top: 110,
          width: 396,
          height: 840,
          borderRadius: 54,
          background: '#0a0a0c',
          padding: 13,
          boxShadow: shadow3D,
          transform: `translate(${phoneX}px, ${-float}px)`,
        }}
      >
        <div style={{ width: '100%', height: '100%', borderRadius: 42, overflow: 'hidden', position: 'relative' }}>
          <Img src={mediaFile('phone.png')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 108,
              height: 28,
              borderRadius: 14,
              background: '#000',
            }}
          />
        </div>
      </div>
    </Stage>
  );
};

/** Beat 16: Clean solid accent beat (no gradient) */
const AccentBeatScene = ({ frame, f }: { frame: number; f: number }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 12, mass: 0.5, stiffness: 220 } });
  return (
    <Stage frame={frame} solid={t.accent}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          transform: `scale(${interpolate(s, [0, 1], [0.86, 1])})`,
        }}
      >
        <LogoMark size={108} />
        <span style={displayStyle(88, t.onAccent)}>{brand.accentLine}</span>
      </div>
    </Stage>
  );
};

/** Beat 17: Editorial solid-surface end card — zero gradients, zero glowing pills, zero AI slop */
const FinaleScene = ({ frame, f }: { frame: number; f: number }) => {
  const bg = isLight ? '#ffffff' : '#0a0a0c';
  const ink = isLight ? '#111113' : '#f4f4f6';
  const muted = isLight ? '#52525b' : '#a1a1aa';
  const ruleColor = isLight ? 'rgba(12,12,14,0.12)' : 'rgba(255,255,255,0.14)';

  const logoSpring = spring({ frame: f, fps: FPS, config: { damping: 14, mass: 0.55, stiffness: 200 } });
  const ruleProgress = spring({ frame: Math.max(0, f - 6), fps: FPS, config: { damping: 18, stiffness: 150 } });
  const metaSpring = spring({ frame: Math.max(0, f - 10), fps: FPS, config: { damping: 16, stiffness: 170 } });

  return (
    <Stage frame={frame} solid={bg}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 220px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            opacity: logoSpring,
            transform: `translateY(${(1 - logoSpring) * 20}px)`,
          }}
        >
          <LogoMark size={96} />
          <span style={displayStyle(92, ink)}>{brand.name}</span>
        </div>

        <div
          style={{
            marginTop: 34,
            marginBottom: 32,
            height: 1,
            width: interpolate(ruleProgress, [0, 1], [0, 560]),
            background: ruleColor,
          }}
        />

        <div
          style={{
            ...bodyStyle(30, muted, 400),
            textAlign: 'center',
            maxWidth: 860,
            opacity: metaSpring,
            transform: `translateY(${(1 - metaSpring) * 14}px)`,
          }}
        >
          {brand.headline}
        </div>

        <div
          style={{
            marginTop: 28,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            opacity: metaSpring,
            transform: `translateY(${(1 - metaSpring) * 14}px)`,
          }}
        >
          <div style={{ width: 8, height: 8, borderRadius: 4, background: t.accent }} />
          <span style={{ ...bodyStyle(26, ink, 600), letterSpacing: '-0.02em' }}>{brand.domain}</span>
        </div>
      </div>
    </Stage>
  );
};

export const LaunchFilm = () => {
  loadBrandFonts();
  const frame = useCurrentFrame();

  const renderScene = (id: SceneId, f: number, len: number) => {
    switch (id) {
      case 'slam':
        return <SlamScene frame={frame} f={f} />;
      case 'kineticHeadline':
        return <KineticHeadlineScene frame={frame} f={f} />;
      case 'rapidMontage':
        return <RapidMontageScene frame={frame} f={f} len={len} />;
      case 'hero3D':
      case 'snapZoom1':
      case 'snapZoom2':
        return <LiveDemo3D frame={frame} beat={id} f={f} len={len} />;
      case 'whip1':
        return <RouteWhipScene frame={frame} pageIndex={1} dir={1} f={f} len={len} />;
      case 'whip2':
        return <RouteWhipScene frame={frame} pageIndex={2} dir={-1} f={f} len={len} />;
      case 'whip3':
        return <RouteWhipScene frame={frame} pageIndex={3} dir={1} f={f} len={len} />;
      case 'whip4':
        return <RouteWhipScene frame={frame} pageIndex={4} dir={-1} f={f} len={len} />;
      case 'whip5':
        return <RouteWhipScene frame={frame} pageIndex={5} dir={1} f={f} len={len} />;
      case 'whip6':
        return <RouteWhipScene frame={frame} pageIndex={6} dir={-1} f={f} len={len} />;
      case 'cascade3D':
        return <Cascade3DScene frame={frame} f={f} />;
      case 'filmstrip3D':
        return <Filmstrip3DScene frame={frame} f={f} len={len} />;
      case 'mobileDesktop3D':
        return <MobileDesktop3DScene frame={frame} f={f} len={len} />;
      case 'accentBeat':
        return <AccentBeatScene frame={frame} f={f} />;
      case 'finale':
        return <FinaleScene frame={frame} f={f} />;
    }
  };

  return (
    <AbsoluteFill>
      {brand.sound && <Audio src={mediaFile(brand.sound)} />}
      {cuts.map((c) => (
        <Sequence key={c.id} from={c.at} durationInFrames={c.end - c.at}>
          {renderScene(c.id, Math.max(0, frame - c.at), c.end - c.at)}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Root = () => (
  <Composition id="LaunchFilm" component={LaunchFilm} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
);
