// Super fast-paced 21.2-second timeline (60 fps) with 18 kinetic & 3D product beats.
export const FPS = 60;

const cutsSec = [
  { id: 'slam', at: 0.0 },
  { id: 'kineticHeadline', at: 0.4 },
  { id: 'rapidMontage', at: 1.25 },
  { id: 'hero3D', at: 2.15 },
  { id: 'snapZoom1', at: 3.75 },
  { id: 'snapZoom2', at: 5.25 },
  { id: 'whip1', at: 6.65 },
  { id: 'whip2', at: 7.8 },
  { id: 'whip3', at: 8.95 },
  { id: 'whip4', at: 10.1 },
  { id: 'whip5', at: 11.25 },
  { id: 'whip6', at: 12.4 },
  { id: 'cascade3D', at: 13.55 },
  { id: 'filmstrip3D', at: 15.25 },
  { id: 'mobileDesktop3D', at: 16.95 },
  { id: 'endCards', at: 18.55 },
  { id: 'accentBeat', at: 19.35 },
  { id: 'finale', at: 20.05 },
] as const;

export const DURATION_SEC = 21.3;
export const TOTAL_FRAMES = Math.round(DURATION_SEC * FPS);

export type SceneId = (typeof cutsSec)[number]['id'];

export const cuts = cutsSec.map((c, i) => ({
  id: c.id,
  at: Math.round(c.at * FPS),
  end: i + 1 < cutsSec.length ? Math.round(cutsSec[i + 1].at * FPS) : TOTAL_FRAMES,
}));
