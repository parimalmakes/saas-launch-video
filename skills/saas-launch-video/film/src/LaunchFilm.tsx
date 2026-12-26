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
import { brand, fontStack, loadBrandFonts, mediaFile } from './brand';
import { FPS, TOTAL_FRAMES, cuts, type SceneId } from './timeline';

const W = 1920;
const H = 1080;
const isLight = brand.mode === 'light';
const t = brand.theme;

// High-contrast, gradient-free studio surfaces:
// Light Mode UI (#fff) sits on deep obsidian (#16161a) for maximum pop.
// Dark Mode UI (#141417) sits on elevated slate-charcoal (#2c2c35) with crisp rim + deep shadow.
const canvasBg = isLight ? '#ffffff' : '#09090b';
const stageBg = isLight ? '#16161a' : '#2c2c35';
const stageInk = '#f4f4f6';
const canvasInk = isLight ? '#111113' : '#f4f4f6';
const canvasMuted = isLight ? '#52525b' : '#a1a1aa';
const chromeBg = isLight ? '#f2f2f5' : '#1b1b20';
const frameBorder = isLight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.34)';
const shadow3D = isLight
  ? '0 44px 100px rgba(0,0,0,0.65), 0 14px 32px rgba(0,0,0,0.4)'
  : '0 48px 110px rgba(0,0,0,0.92), 0 16px 36px rgba(0,0,0,0.75)';

const displayStyle = (size: number, color = canvasInk): CSSProperties => ({
  fontFamily: fontStack(brand.fonts.display),
  fontWeight: brand.fonts.weight,
  fontSize: size,
  lineHeight: 1.06,
  letterSpacing: '-0.038em',
  color,
});

const bodyStyle = (size: number, color = canvasMuted, weight = 500): CSSProperties => ({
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

const Stage = ({ solid, useStage, children }: { solid?: string; useStage?: boolean; children?: ReactNode }) => (
  <AbsoluteFill style={{ background: solid ?? (useStage ? stageBg : canvasBg), overflow: 'hidden' }}>
    {children}
  </AbsoluteFill>
);

const WindowChrome = ({ title }: { title: string }) => (
  <div
    style={{
      height: 40,
      background: chromeBg,
      borderBottom: `1px solid ${isLight ? 'rgba(12,12,14,0.1)' : 'rgba(255,255,255,0.14)'}`,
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
    <div style={bodyStyle(14, isLight ? '#52525b' : '#a1a1aa', 500)}>{title}</div>
    <div style={{ width: 52 }} />
  </div>
);

/** Animated value-driven kinetic typography (no pill, no badge, no dot). */
const ValueCallout = ({ text, f }: { text: string; f: number }) => {
  const words = text.split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        top: 34,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '0 12px',
        padding: '0 120px',
      }}
    >
      {words.map((w, i) => {
        const p = spring({ frame: Math.max(0, f - i * 2), fps: FPS, config: { damping: 14, mass: 0.45, stiffness: 220 } });
        const highlight = i >= words.length - 2;
        return (
          <span
            key={`${w}-${i}`}
            style={{
              ...displayStyle(38, highlight ? t.accent : stageInk),
              opacity: p,
              transform: `translateY(${(1 - p) * 16}px)`,
              display: 'inline-block',
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Beat 1: Snappy logo + name slam */
const SlamScene = ({ f }: { f: number }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 11, mass: 0.5, stiffness: 230 } });
  return (
    <Stage>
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
const KineticHeadlineScene = ({ f }: { f: number }) => {
  const words = brand.headline.split(' ');
  return (
    <Stage>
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
                ...displayStyle(82, isHighlight ? t.accent : canvasInk),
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
const RapidMontageScene = ({ f, len }: { f: number; len: number }) => {
  const count = Math.min(6, brand.pages.length);
  const idx = Math.min(count - 1, Math.floor((f / len) * count));
  const src = brand.pages[idx] || brand.pages[0];
  return (
    <Stage useStage>
      <div
        style={{
          position: 'absolute',
          inset: 52,
          borderRadius: 20,
          overflow: 'hidden',
          border: `2px solid ${frameBorder}`,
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
}: {
  frame: number;
  beat: 'hero3D' | 'snapZoom1' | 'snapZoom2';
  f: number;
}) => {
  const videoStart = cuts.find((c) => c.id === 'hero3D')!.at;
  const videoOffset = Math.max(0, frame - videoStart);

  let scale = 1;
  let rotX = 0;
  let rotY = 0;
  let tx = 0;
  let ty = 0;
  let benefit = brand.demoBenefits.hero;

  if (beat === 'hero3D') {
    const enter = spring({ frame: f, fps: FPS, config: { damping: 13, mass: 0.6, stiffness: 175 } });
    scale = interpolate(enter, [0, 1], [0.84, 1.0]);
    rotX = interpolate(enter, [0, 1], [14, 2]);
    rotY = interpolate(enter, [0, 1], [-12, -2]);
  } else if (beat === 'snapZoom1') {
    const zoom = spring({ frame: f, fps: FPS, config: { damping: 13, mass: 0.55, stiffness: 170 } });
    scale = interpolate(zoom, [0, 1], [1.0, brand.zooms.search.scale]);
    rotX = interpolate(zoom, [0, 1], [2, 0]);
    rotY = interpolate(zoom, [0, 1], [-2, 4]);
    tx = interpolate(zoom, [0, 1], [0, brand.zooms.search.x]);
    ty = interpolate(zoom, [0, 1], [0, brand.zooms.search.y]);
    benefit = brand.demoBenefits.search;
  } else {
    const pan = spring({ frame: f, fps: FPS, config: { damping: 14, mass: 0.6, stiffness: 165 } });
    scale = interpolate(pan, [0, 1], [brand.zooms.search.scale, brand.zooms.grid.scale]);
    rotY = interpolate(pan, [0, 1], [4, -3]);
    tx = interpolate(pan, [0, 1], [brand.zooms.search.x, brand.zooms.grid.x]);
    ty = interpolate(pan, [0, 1], [brand.zooms.search.y, brand.zooms.grid.y]);
    benefit = brand.demoBenefits.grid;
  }

  return (
    <Stage useStage>
      <ValueCallout text={benefit} f={f} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 102, bottom: 32, perspective: 1400, display: 'grid', placeItems: 'center' }}>
        <div
          style={{
            width: 1520,
            height: 880,
            borderRadius: 20,
            background: t.card,
            border: `2px solid ${frameBorder}`,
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
            style={{ width: '100%', height: 840, objectFit: 'cover', objectPosition: 'top' }}
          />
        </div>
      </div>
    </Stage>
  );
};

/** Beats 7–12: Fast whip-pan 3D transitions across 6 explored internal pages */
const RouteWhipScene = ({
  pageIndex,
  dir,
  f,
  len,
}: {
  pageIndex: number;
  dir: 1 | -1;
  f: number;
  len: number;
}) => {
  const enter = spring({ frame: f, fps: FPS, config: { damping: 13, mass: 0.5, stiffness: 210 } });
  const slideX = interpolate(enter, [0, 1], [dir * 460, 0]);
  const rotY = interpolate(enter, [0, 1], [dir * 16, dir * -2]);
  const rotX = interpolate(f, [0, len], [5, 0], { extrapolateRight: 'clamp' });
  const driftZoom = interpolate(f, [0, len], [1.0, 1.08], { extrapolateRight: 'clamp' });
  const src = brand.pages[pageIndex] || brand.pages[pageIndex % brand.pages.length];
  const benefit = brand.pageBenefits[pageIndex - 1] || brand.headline;

  return (
    <Stage useStage>
      <ValueCallout text={benefit} f={f} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 102, bottom: 32, perspective: 1400, display: 'grid', placeItems: 'center' }}>
        <div
          style={{
            width: 1520,
            height: 880,
            borderRadius: 20,
            background: t.card,
            border: `2px solid ${frameBorder}`,
            boxShadow: shadow3D,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            transform: `translateX(${slideX}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${driftZoom})`,
          }}
        >
          <WindowChrome title={brand.domain} />
          <Img src={mediaFile(src)} style={{ width: '100%', height: 840, objectFit: 'cover', objectPosition: 'top' }} />
        </div>
      </div>
    </Stage>
  );
};

/** Beat 13: 3D cascading fan-out of 6 real pages */
const Cascade3DScene = ({ f }: { f: number }) => {
  const slice = brand.pages.slice(0, 6);
  return (
    <Stage useStage>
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
                border: `2px solid ${frameBorder}`,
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
const Filmstrip3DScene = ({ f, len }: { f: number; len: number }) => {
  const shift1 = interpolate(f, [0, len], [40, -340]);
  const shift2 = interpolate(f, [0, len], [-340, 40]);
  const strip = [...brand.pages, ...brand.pages];

  return (
    <Stage useStage>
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
                border: `2px solid ${frameBorder}`,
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
                border: `2px solid ${frameBorder}`,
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
const MobileDesktop3DScene = ({ f, len }: { f: number; len: number }) => {
  const enter = spring({ frame: f, fps: FPS, config: { damping: 14, mass: 0.55, stiffness: 185 } });
  const deskX = interpolate(enter, [0, 1], [-180, 0]);
  const phoneX = interpolate(enter, [0, 1], [180, 0]);
  const float = interpolate(f, [0, len], [6, -8]);

  return (
    <Stage useStage>
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 120,
          width: 1280,
          height: 830,
          borderRadius: 20,
          background: t.card,
          border: `2px solid ${frameBorder}`,
          boxShadow: shadow3D,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          transform: `translate(${deskX}px, ${float}px)`,
        }}
      >
        <WindowChrome title={brand.domain} />
        <Img src={mediaFile(brand.pages[1] || brand.pages[0])} style={{ width: '100%', height: 790, objectFit: 'cover', objectPosition: 'top' }} />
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
          border: `2px solid ${frameBorder}`,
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

/** Beat 16 (End Sequence Part 1, viral-hook-launch style): Rapid card-wall grid with centered LogoMark */
const EndCardsScene = ({ f }: { f: number }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 14, stiffness: 200 } });
  const cards = [...brand.pages, ...brand.pages].slice(0, 8);
  return (
    <Stage useStage>
      <div
        style={{
          position: 'absolute',
          inset: 40,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 20,
          opacity: 0.42,
          transform: `scale(${interpolate(s, [0, 1], [1.08, 1])})`,
        }}
      >
        {cards.map((src, i) => (
          <Img
            key={`ec-${i}`}
            src={mediaFile(src)}
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 16, border: `1px solid ${frameBorder}` }}
          />
        ))}
      </div>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
        <LogoMark size={160} style={{ boxShadow: shadow3D, transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})` }} />
      </div>
    </Stage>
  );
};

/** Beat 17 (End Sequence Part 2): Full-bleed solid accent beat */
const AccentBeatScene = ({ f }: { f: number }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 12, mass: 0.5, stiffness: 220 } });
  return (
    <Stage solid={t.accent}>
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
        <LogoMark size={120} />
        <span style={displayStyle(92, t.onAccent)}>{brand.accentLine}</span>
      </div>
    </Stage>
  );
};

/** Beat 18 (End Sequence Part 3): Bold, highly animated viral-hook-launch finale — NO horizontal line, NO dot */
const FinaleScene = ({ f }: { f: number }) => {
  const logoSpring = spring({ frame: f, fps: FPS, config: { damping: 11, mass: 0.5, stiffness: 230 } });
  const nameSpring = spring({ frame: Math.max(0, f - 4), fps: FPS, config: { damping: 12, mass: 0.55, stiffness: 210 } });
  const urlSpring = spring({ frame: Math.max(0, f - 9), fps: FPS, config: { damping: 14, mass: 0.5, stiffness: 190 } });

  return (
    <Stage>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          padding: '0 180px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 32,
          }}
        >
          <LogoMark
            size={136}
            style={{
              transform: `scale(${interpolate(logoSpring, [0, 1], [0.6, 1])}) rotate(${interpolate(logoSpring, [0, 1], [-12, 0])}deg)`,
              opacity: logoSpring,
            }}
          />
          <span
            style={{
              ...displayStyle(128, canvasInk),
              transform: `translateX(${(1 - nameSpring) * 60}px)`,
              opacity: nameSpring,
            }}
          >
            {brand.name}
          </span>
        </div>

        <div
          style={{
            ...displayStyle(46, t.accent),
            letterSpacing: '-0.025em',
            transform: `translateY(${(1 - urlSpring) * 28}px) scale(${interpolate(urlSpring, [0, 1], [0.92, 1])})`,
            opacity: urlSpring,
          }}
        >
          {brand.domain}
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
        return <SlamScene f={f} />;
      case 'kineticHeadline':
        return <KineticHeadlineScene f={f} />;
      case 'rapidMontage':
        return <RapidMontageScene f={f} len={len} />;
      case 'hero3D':
      case 'snapZoom1':
      case 'snapZoom2':
        return <LiveDemo3D frame={frame} beat={id} f={f} />;
      case 'whip1':
        return <RouteWhipScene pageIndex={1} dir={1} f={f} len={len} />;
      case 'whip2':
        return <RouteWhipScene pageIndex={2} dir={-1} f={f} len={len} />;
      case 'whip3':
        return <RouteWhipScene pageIndex={3} dir={1} f={f} len={len} />;
      case 'whip4':
        return <RouteWhipScene pageIndex={4} dir={-1} f={f} len={len} />;
      case 'whip5':
        return <RouteWhipScene pageIndex={5} dir={1} f={f} len={len} />;
      case 'whip6':
        return <RouteWhipScene pageIndex={6} dir={-1} f={f} len={len} />;
      case 'cascade3D':
        return <Cascade3DScene f={f} />;
      case 'filmstrip3D':
        return <Filmstrip3DScene f={f} len={len} />;
      case 'mobileDesktop3D':
        return <MobileDesktop3DScene f={f} len={len} />;
      case 'endCards':
        return <EndCardsScene f={f} />;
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
