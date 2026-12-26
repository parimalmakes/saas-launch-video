// Generates out/sheet.png with representative frames from all 17 scenes. Requires ffmpeg.
import { execFileSync } from 'node:child_process';
import { cuts } from '../src/timeline.ts';

const frames = cuts.map((c) => (c.id === 'finale' ? c.end - 2 : Math.floor((c.at + c.end) / 2)));

execFileSync(
  'ffmpeg',
  [
    '-v',
    'error',
    '-y',
    '-i',
    'out/launch.mp4',
    '-vf',
    `select='${frames.map((n) => `eq(n,${n})`).join('+')}',scale=480:-1,tile=6x3:padding=4`,
    '-fps_mode',
    'passthrough',
    '-frames:v',
    '1',
    'out/sheet.png',
  ],
  { stdio: 'inherit' },
);
console.log(`out/sheet.png: ${cuts.map((c) => c.id).join(', ')}`);
