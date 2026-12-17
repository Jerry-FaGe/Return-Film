// Pre-render the welcome artwork once, so Studio can scrub it at film speed.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';
import { ffmpeg } from './ffmpeg-path.mjs';
import {
  getActOneState,
  performanceFps as fps,
} from '../src/content/act-one.ts';
import {
  createFilamentRenderer,
  loopWidth as width,
  loopHeight as height,
} from '../src/components/welcome-filaments.ts';

const root = new URL('../', import.meta.url);
const output = new URL('out/welcome-loop.tmp.mp4', root);
const asset = new URL('public/video/welcome-loop.mp4', root);
mkdirSync(new URL('.', output), { recursive: true });
mkdirSync(new URL('.', asset), { recursive: true });

// The bundled FFmpeg reads PNGs from image2pipe, but has no rawvideo demuxer.
// Send uncompressed scanlines directly through the pipe without writing stills.
function uint32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(name, data) {
  const tag = Buffer.from(name);
  return [uint32(data.length), tag, data, uint32(crc32(data, crc32(tag)))];
}
const header = Buffer.concat([
  Buffer.from('89504e470d0a1a0a', 'hex'),
  ...chunk(
    'IHDR',
    Buffer.concat([
      uint32(width),
      uint32(height),
      Buffer.from([8, 6, 0, 0, 0]),
    ]),
  ),
]);
const end = Buffer.concat(chunk('IEND', Buffer.alloc(0)));
const rgba = new Uint8ClampedArray(width * height * 4);
const stride = width * 4;
const rows = Buffer.alloc((stride + 1) * height);
const draw = createFilamentRenderer();
function png(frame) {
  draw(frame / fps, rgba);
  for (let y = 0; y < height; y++) {
    rows.set(rgba.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  return Buffer.concat([
    header,
    ...chunk('IDAT', deflateSync(rows, { level: 0 })),
    end,
  ]);
}

const encoder = spawn(
  ffmpeg,
  [
    '-loglevel',
    'error',
    '-y',
    '-f',
    'image2pipe',
    '-framerate',
    String(fps),
    '-c:v',
    'png',
    '-i',
    'pipe:0',
    '-an',
    '-vf',
    'scale=720:600:flags=lanczos',
    '-c:v',
    'libx264',
    '-threads',
    '4',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '12',
    '-g',
    String(fps),
    '-movflags',
    '+faststart',
    fileURLToPath(output),
  ],
  { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true },
);
const closed = once(encoder, 'close');
let frame = 0;
while (getActOneState(frame).welcome > 0) {
  if (!encoder.stdin.write(png(frame))) await once(encoder.stdin, 'drain');
  frame++;
  if (frame % 180 === 0) console.log(frame + ' frames');
}
encoder.stdin.end();
const [code] = await closed;
if (code !== 0) throw new Error('FFmpeg exit code ' + code);
renameSync(output, asset);
console.log('welcome-loop.mp4 · ' + frame + ' frames · ' + fps + ' fps');
