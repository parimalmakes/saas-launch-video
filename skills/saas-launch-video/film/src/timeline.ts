// Fast-paced 14.8-second timeline (60 fps) with 12 snappy editorial & 3D product beats.
export const FPS = 60;

const cutsSec = [
  { id: 'slam', at: 0.0 },
  { id: 'kineticHeadline', at: 0.45 },
  { id: 'rapidFlash', at: 1.35 },
  { id: 'hero3D', at: 1.85 },
  { id: 'snapZoomSearch', at: 3.45 },
  { id: 'routeWhip1', at: 5.05 },
  { id: 'routeWhip2', at: 6.45 },
  { id: 'routeWhip3', at: 7.85 },
  { id: 'cascade3D', at: 9.25 },
  { id: 'mobileDesktop3D', at: 11.15 },
  { id: 'accentBeat', at: 12.85 },
  { id: 'finale', at: 13.65 },
] as const;

export const DURATION_SEC = 14.8;
export const TOTAL_FRAMES = Math.round(DURATION_SEC * FPS);

export type SceneId = (typeof cutsSec)[number]['id'];

export const cuts = cutsSec.map((c, i) => ({
  id: c.id,
  at: Math.round(c.at * FPS),
  end: i + 1 < cutsSec.length ? Math.round(cutsSec[i + 1].at * FPS) : TOTAL_FRAMES,
}));
