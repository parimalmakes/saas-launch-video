import type { CSSProperties, ReactNode } from 'react';
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
} from 'remotion';
import { brand, fontStack, loadBrandFonts, mediaFile } from './brand';
import { FPS, TOTAL_FRAMES, cuts, type SceneId } from './timeline';

const W = 1920;
const H = 1080;
const isLight = brand.mode === 'light';
const t = brand.theme;

const studioBg = isLight ? '#f5f5f7' : '#08080a';
// High-contrast stage behind product windows so the UI surface pops cleanly in both modes
const stageBg = isLight
  ? 'linear-gradient(145deg, #d3d5de 0%, #bec1ce 52%, #cbced8 100%)'
  : 'linear-gradient(145deg, #22232b 0%, #16161c 55%, #1e1f26 100%)';
const studioInk = isLight ? '#111113' : '#f4f4f6';
const studioMuted = isLight ? '#52525b' : '#a1a1aa';
const chromeBg = isLight ? '#e8e8ec' : '#1b1b20';
const frameBorder = isLight ? 'rgba(12,12,14,0.22)' : 'rgba(255,255,255,0.22)';
const shadow3D = isLight
  ? '0 55px 110px -18px rgba(15,15,28,0.38), 0 20px 44px -12px rgba(15,15,28,0.22), 0 0 0 1px rgba(255,255,255,0.75)'
  : '0 60px 130px -15px rgba(0,0,0,0.92), 0 22px 48px -12px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.18)';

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

const StudioCanvas = ({ bg = studioBg, children }: { bg?: string; children?: ReactNode }) => (
  <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>{children}</AbsoluteFill>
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
  const s = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 180 } });
  const op = interpolate(f, [0, 8, len - 8, len], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        bottom: 36,
        opacity: op,
        transform: `translateY(${(1 - s) * 18}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 20px',
        borderRadius: 999,
        background: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(20,20,24,0.92)',
        border: `1px solid ${frameBorder}`,
        boxShadow: '0 12px 30px rgba(0,0,0,0.2)',
      }}
    >
      <div style={{ width: 8, height: 8, borderRadius: 4, background: t.accent }} />
      <span style={bodyStyle(19, studioInk, 600)}>{label}</span>
    </div>
  );
};

/** Beat 1: Snappy logo + name slam */
const SlamScene = ({ f }: { f: number }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 11, mass: 0.55, stiffness: 220 } });
  return (
    <StudioCanvas>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          transform: `scale(${interpolate(s, [0, 1], [0.76, 1])})`,
          opacity: interpolate(f, [0, 5], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <LogoMark size={112} />
        <span style={displayStyle(96)}>{brand.name}</span>
      </div>
    </StudioCanvas>
  );
};

/** Beat 2: Kinetic word-by-word headline reveal */
const KineticHeadlineScene = ({ f }: { f: number }) => {
  const words = brand.headline.split(' ');
  return (
    <StudioCanvas>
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
          const p = spring({ frame: Math.max(0, f - i * 3), fps: FPS, config: { damping: 13, mass: 0.5, stiffness: 210 } });
          const isLastTwo = i >= words.length - 2;
          return (
            <span
              key={`${w}-${i}`}
              style={{
                ...displayStyle(82, isLastTwo ? t.accent : studioInk),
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
    </StudioCanvas>
  );
};

/** Beat 3: Rapid 3-page flash cut teasing the whole product */
const RapidFlashScene = ({ f, len }: { f: number; len: number }) => {
  const step = Math.min(2, Math.floor((f / len) * 3));
  const src = brand.pages[step] || brand.pages[0];
  return (
    <StudioCanvas bg={stageBg}>
      <div
        style={{
          position: 'absolute',
          inset: 48,
          borderRadius: 22,
          overflow: 'hidden',
          border: `1px solid ${frameBorder}`,
          boxShadow: shadow3D,
          transform: `scale(${1 + step * 0.03})`,
        }}
      >
        <Img src={mediaFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
      </div>
    </StudioCanvas>
  );
};

/** Beats 4 & 5: Live 3D browser demo + snap-zoom into real search/interaction */
const LiveDemo3D = ({
  frame,
  isZoom,
  f,
  len,
}: {
  frame: number;
  isZoom: boolean;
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

  if (!isZoom) {
    const enter = spring({ frame: f, fps: FPS, config: { damping: 13, mass: 0.65, stiffness: 170 } });
    scale = interpolate(enter, [0, 1], [0.84, 1.0]);
    rotX = interpolate(enter, [0, 1], [16, 2]);
    rotY = interpolate(enter, [0, 1], [-14, -2]);
  } else {
    const zoom = spring({ frame: f, fps: FPS, config: { damping: 14, mass: 0.6, stiffness: 160 } });
    scale = interpolate(zoom, [0, 1], [1.0, brand.zooms.search.scale]);
    rotX = interpolate(zoom, [0, 1], [2, 0]);
    rotY = interpolate(zoom, [0, 1], [-2, 4]);
    tx = interpolate(zoom, [0, 1], [0, brand.zooms.search.x]);
    ty = interpolate(zoom, [0, 1], [0, brand.zooms.search.y]);
  }

  return (
    <StudioCanvas bg={stageBg}>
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
      <RoutePill label={isZoom ? 'Live search & filtering' : brand.domain} f={f} len={len} />
    </StudioCanvas>
  );
};

/** Beats 6, 7, 8: Whip-pan 3D transitions across explored internal pages */
const RouteWhipScene = ({
  pageIndex,
  label,
  dir,
  f,
  len,
}: {
  pageIndex: 1 | 2 | 3;
  label: string;
  dir: 1 | -1;
  f: number;
  len: number;
}) => {
  const enter = spring({ frame: f, fps: FPS, config: { damping: 14, mass: 0.55, stiffness: 190 } });
  const slideX = interpolate(enter, [0, 1], [dir * 420, 0]);
  const rotY = interpolate(enter, [0, 1], [dir * 16, dir * -2]);
  const rotX = interpolate(f, [0, len], [5, 0], { extrapolateRight: 'clamp' });
  const driftZoom = interpolate(f, [0, len], [1.02, 1.12], { extrapolateRight: 'clamp' });

  return (
    <StudioCanvas bg={stageBg}>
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
          <WindowChrome title={`${brand.domain}`} />
          <Img
            src={mediaFile(brand.pages[pageIndex])}
            style={{ width: '100%', height: 858, objectFit: 'cover', objectPosition: 'top' }}
          />
        </div>
      </div>
      <RoutePill label={label} f={f} len={len} />
    </StudioCanvas>
  );
};

/** Beat 9: 3D cascading fan-out of 4 real pages */
const Cascade3DScene = ({ f }: { f: number }) => {
  return (
    <StudioCanvas bg={stageBg}>
      <div style={{ position: 'absolute', inset: 0, perspective: 1600 }}>
        {brand.pages.map((src, i) => {
          const p = spring({ frame: Math.max(0, f - i * 5), fps: FPS, config: { damping: 14, mass: 0.6, stiffness: 170 } });
          const x = -280 + i * 210;
          const y = -70 + i * 50;
          const rotY = -14 + i * 3;
          return (
            <div
              key={src}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 960,
                height: 600,
                marginLeft: -480,
                marginTop: -300,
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
    </StudioCanvas>
  );
};

/** Beat 10: Desktop + iPhone 3D hardware duo */
const MobileDesktop3DScene = ({ f, len }: { f: number; len: number }) => {
  const enter = spring({ frame: f, fps: FPS, config: { damping: 15, mass: 0.6, stiffness: 170 } });
  const deskX = interpolate(enter, [0, 1], [-180, 0]);
  const phoneX = interpolate(enter, [0, 1], [180, 0]);
  const float = interpolate(f, [0, len], [6, -8]);

  return (
    <StudioCanvas bg={stageBg}>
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
        <Img src={mediaFile(brand.pages[1])} style={{ width: '100%', height: 788, objectFit: 'cover', objectPosition: 'top' }} />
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
    </StudioCanvas>
  );
};

/** Beat 11: High-energy full-bleed accent beat */
const AccentBeatScene = ({ f }: { f: number }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 12, mass: 0.5, stiffness: 210 } });
  return (
    <StudioCanvas bg={t.accent}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          transform: `scale(${interpolate(s, [0, 1], [0.88, 1])})`,
        }}
      >
        <LogoMark size={108} style={{ boxShadow: '0 16px 40px rgba(0,0,0,0.25)' }} />
        <span style={displayStyle(88, t.onAccent)}>{brand.accentLine}</span>
      </div>
    </StudioCanvas>
  );
};

/** Beat 12: Crisp studio end card */
const FinaleScene = ({ f }: { f: number }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 16, stiffness: 160 } });
  return (
    <StudioCanvas>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          padding: '0 200px',
          opacity: interpolate(f, [0, 10], [0, 1], { extrapolateRight: 'clamp' }),
          transform: `scale(${interpolate(s, [0, 1], [0.94, 1])})`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <LogoMark size={112} />
          <span style={displayStyle(104)}>{brand.name}</span>
        </div>
        <div style={{ ...bodyStyle(30, studioMuted, 400), textAlign: 'center', maxWidth: 960 }}>{brand.subheadline}</div>
        <div
          style={{
            marginTop: 8,
            padding: '16px 40px',
            borderRadius: 999,
            background: t.accent,
            ...bodyStyle(26, t.onAccent, 600),
          }}
        >
          {brand.cta}
        </div>
      </div>
    </StudioCanvas>
  );
};

export const LaunchFilm = () => {
  loadBrandFonts();
  const frame = useCurrentFrame();

  const renderScene = (id: SceneId, f: number, len: number) => {
    switch (id) {
      case 'slam':
        return <SlamScene f={f} />;
      case 'kineticHeadline':
        return <KineticHeadlineScene f={f} />;
      case 'rapidFlash':
        return <RapidFlashScene f={f} len={len} />;
      case 'hero3D':
        return <LiveDemo3D frame={frame} isZoom={false} f={f} len={len} />;
      case 'snapZoomSearch':
        return <LiveDemo3D frame={frame} isZoom={true} f={f} len={len} />;
      case 'routeWhip1':
        return <RouteWhipScene pageIndex={1} label={brand.routeLabels[0]} dir={1} f={f} len={len} />;
      case 'routeWhip2':
        return <RouteWhipScene pageIndex={2} label={brand.routeLabels[1]} dir={-1} f={f} len={len} />;
      case 'routeWhip3':
        return <RouteWhipScene pageIndex={3} label={brand.routeLabels[2]} dir={1} f={f} len={len} />;
      case 'cascade3D':
        return <Cascade3DScene f={f} />;
      case 'mobileDesktop3D':
        return <MobileDesktop3DScene f={f} len={len} />;
      case 'accentBeat':
        return <AccentBeatScene f={f} />;
      case 'finale':
        return <FinaleScene f={f} />;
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
