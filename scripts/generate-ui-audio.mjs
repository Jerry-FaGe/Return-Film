// Render the audition mix against the same 60 fps clock as the cursor.
// Run with Node 24. Every frame starts on an exact 800-sample boundary.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { ffmpeg } from './ffmpeg-path.mjs';
import { filmAudio } from './film-audio.mjs';
import {
  actOne as a,
  performanceFps as fps,
  presses,
  resistance,
} from '../src/content/act-one.ts';
import { actTwo as b } from '../src/content/act-two.ts';
import { actThree as c } from '../src/content/act-three.ts';
import { actFour as d, ending, endingLevel } from '../src/content/act-four.ts';
import {
  end,
  hiking,
  impact,
  march23,
  night,
  readFrom,
  readThrough,
} from '../src/rewind/timeline.ts';

const directory = fileURLToPath(
  new URL('../public/audio/act-one/', import.meta.url),
);
const sr = 48000;
const cut = sr * a.duration;
const secondLength = b.durationInFrames / fps;
const thirdCut = cut + Math.round(sr * secondLength);
const samples = thirdCut + Math.round((sr * c.durationInFrames) / fps);
const left = new Float32Array(samples),
  right = new Float32Array(samples);
const sampleAt = (frame) => Math.round((frame * sr) / fps);
const tau = 2 * Math.PI;
const sin = (hz, t) => Math.sin(tau * hz * t);
const envelope = (t, d, inTime, outTime) =>
  Math.max(0, Math.min(1, t / inTime, (d - t) / outTime));
// Start at the original refusal noise, independently of the three detents.
let seed = 3499531763;
const noise = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2147483648 - 1;
function decode(name) {
  const bytes = execFileSync(
    ffmpeg,
    [
      '-loglevel',
      'error',
      '-i',
      join(directory, name),
      '-ac',
      '1',
      '-ar',
      String(sr),
      '-c:a',
      'pcm_s16le',
      '-f',
      'wav',
      '-',
    ],
    { windowsHide: true, maxBuffer: 10 * 1024 * 1024 },
  );
  const start = bytes.indexOf('data') + 8;
  return Float32Array.from(
    new Int16Array(
      bytes.buffer,
      bytes.byteOffset + start,
      (bytes.length - start) / 2,
    ),
    (s) => s / 32768,
  );
}
function lay(frame, duration, signal, pan = 0) {
  const start = sampleAt(frame),
    count = Math.round(duration * sr);
  if (start < 0 || start + count > samples)
    throw new RangeError('Cue exceeds cut: ' + frame);
  for (let i = 0; i < count; i++) {
    const sample = signal(i / sr, i);
    left[start + i] += sample * (1 - pan);
    right[start + i] += sample * (1 + pan);
  }
}
// Interpolate from a hand-checked sync point. Filtering happens before gain
// matching, so the softer final stroke retains its muffled release.
function clip(
  frame,
  source,
  offset,
  duration,
  gain,
  rate = 1,
  lowpass = 19000,
  pan = 0,
) {
  let y = 0,
    peak = 0;
  const alpha = 1 - Math.exp((-tau * lowpass) / sr);
  const data = Float32Array.from(
    { length: Math.round(duration * sr) },
    (_, i) => {
      const p = offset * sr + i * rate,
        j = Math.floor(p);
      if (j + 1 >= source.length)
        throw new RangeError('Clip past source: ' + frame);
      y += (source[j] + (source[j + 1] - source[j]) * (p - j) - y) * alpha;
      const sample =
        y *
        envelope(i / sr, duration, 0.0007, Math.min(0.018, duration * 0.21));
      peak = Math.max(peak, Math.abs(sample));
      return sample;
    },
  );
  lay(frame, duration, (_, i) => (data[i] * gain) / peak, pan);
}
const mouse = decode('mouse.mp3'),
  key = decode('key.mp3');
const handle = decode('handle.mp3'),
  latch = decode('latch.mp3');
const air = decode('expand.wav'),
  room = decode('room.mp3');

presses.forEach(([down, up], i) => {
  const gain = [0.3, 0.32, 0.29, 0.28, 0.23, 0.2, 0.22, 0.27, 0.22][i];
  clip(down, mouse, 0.026, 0.093, gain, 1 + ((i % 3) - 1) * 0.028, 12400, 0.08);
  clip(up, mouse, 0.157, 0.105, gain * 0.55, 0.98, 9300, 0.08);
});
a.typing.forEach((frame, i) => {
  const last = i === 6;
  clip(
    frame,
    key,
    0.098,
    0.175,
    last ? 0.105 : [0.38, 0.43, 0.41, 0.37, 0.43, 0.36][i],
    last ? 0.91 : 0.95 + (i % 4) * 0.035,
    last ? 1450 : 17500,
    -0.075 + i * 0.02,
  );
});

a.refusals.forEach((frame, i) => {
  clip(
    frame,
    handle,
    0.559,
    0.124,
    0.25 + i * 0.024,
    0.78 - 0.06 * i,
    1740,
    0.09,
  );
  lay(
    frame,
    0.138,
    (t) =>
      envelope(t, 0.138, 0.001, 0.028) *
      (0.21 * sin(108 - 5 * i, t) * Math.exp(-34 * t) +
        0.09 * sin(247, t) * Math.exp(-69 * t) +
        0.04 * noise() * Math.exp(-160 * t)),
    0.085,
  );
});
const finalPullGain = 10 ** (-2.5 / 20);
resistance.forEach(({ from, to }, i) => {
  const frames = to - from;
  const gain =
    [0.023, 0.032, 0.043, 0.054, 0.066][i] *
    (from >= a.finalPull ? finalPullGain : 1);
  // Vary the spacing between slipping contacts instead of looping a motor.
  const grains = [3, 5, 4, 6, 8][i];
  for (let n = 0; n < grains; n++) {
    const u = (n + 0.5 + noise() * 0.26) / grains;
    const at = from + u * (frames - 3);
    const length = 0.015 + 0.008 * noise();
    let edge = 0,
      body = 0;
    lay(
      at,
      length,
      (t) => {
        edge += (noise() - edge) * 0.33;
        body += (edge - body) * 0.085;
        return (
          (edge - body) *
          gain *
          Math.sin(Math.PI * u) *
          envelope(t, length, 0.002, 0.009)
        );
      },
      0.09,
    );
  }
  clip(
    from + frames * 0.37,
    handle,
    0.38 + 0.004 * i,
    0.112,
    gain,
    0.68 + i * 0.027,
    1350,
    0.075,
  );
});

const hit = a.breakthrough;
clip(hit, latch, 0.151, 0.33, 0.54, 0.89, 10600, 0.065);
clip(hit, handle, 0.557, 0.34, 0.26, 0.65, 1400, 0.02);
clip(hit, air, 0, 0.32, 0.12, 1, 3700, 0.06);
let dust = 0;
lay(hit, 2.9, (t) => {
  dust += 0.023 * (noise() - dust);
  const inertia =
    0.28 *
    Math.sin(tau * (43 * t + 5.4 * (1 - Math.exp(-11 * t)))) *
    Math.exp(-3.8 * t);
  return (
    envelope(t, 2.9, 0.006, 0.42) *
    (inertia +
      0.103 * sin(65, t) * Math.exp(-2.3 * t) +
      dust * 0.21 * Math.exp(-1.63 * t))
  );
});

// A small apartment before the break. After it, the air collapses into a
// continuous low pressure bed, including beneath the unanswered keystrokes.
const roomLength = hit / fps + 0.36;
lay(
  0,
  roomLength,
  (t, i) => room[15 * sr + i] * 0.45 * envelope(t, roomLength, 0.045, 0.38),
);
let rumble = 0;
const tail = a.duration + secondLength + c.foldStart / fps - hit / fps;
lay(hit, tail, (t) => {
  rumble += 0.004 * (noise() - rumble);
  const drift = 0.94 + 0.07 * sin(0.18, t) + 0.03 * sin(0.53, t);
  const level = 0.009 + 0.061 * Math.exp(-t * 1.16);
  const pressure =
    0.62 * sin(33.8, t) +
    0.44 * sin(17.1, t) +
    0.19 * sin(53.9, t) +
    rumble * 2.3;
  // Fade in only after the cut. Keep both overtones phase-related to the
  // same 33.8 Hz oscillator, with a slow variation in their balance.
  const u = Math.min(1, Math.max(0, (t - (a.duration - hit / fps)) / 3.6));
  const harmonics =
    u *
    u *
    (3 - 2 * u) *
    ((0.136 + 0.018 * sin(0.31, t)) * sin(101.4, t) +
      (0.077 - 0.01 * sin(0.23, t)) * sin(135.2, t));
  return Math.min(1, t / 0.09) * level * drift * (pressure + harmonics);
});

// Same keyboard. The hand slows, then barely depresses the last key.
b.typing.forEach((frame, i) => {
  const last = i === b.typing.length - 1;
  clip(
    a.duration * fps + frame,
    key,
    0.098,
    0.175,
    [0.39, 0.36, 0.4, 0.34, 0.38, 0.32, 0.215, 0.073][i],
    [1.015, 0.976, 1.05, 1, 0.956, 1.021, 0.94, 0.9][i],
    last ? 1100 : i === 6 ? 6700 : 16100,
    -0.075 + i * 0.018,
  );
});

// The pressure stops at the first movement. Only the last frame strikes.
const snap = a.duration * fps + b.durationInFrames + c.close;
// Pin the V1 latch grain independently of the number of rumble samples.
seed = 3069161385;
clip(snap, latch, 0.151, 0.118, 0.39, 1.08, 8400);
clip(snap, handle, 0.557, 0.088, 0.16, 1.1, 1850);
lay(
  snap,
  0.073,
  (t) =>
    envelope(t, 0.073, 0.00035, 0.011) *
    Math.exp(-79 * t) *
    (0.21 * sin(197, t) + 0.066 * sin(510, t) + 0.045 * noise()),
);

// Apply the approved B pass once, before cutting the continuous master into acts.
// Send planar floats and sample offsets; receive interleaved stereo PCM.
const python =
  process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const master = execFileSync(
  python,
  [
    fileURLToPath(new URL('./mix-pressure.py', import.meta.url)),
    JSON.stringify({
      rate: sr,
      detents: a.detents.map(sampleAt),
      start: sampleAt(hit),
      second: cut,
      third: thirdCut,
      stop: thirdCut + sampleAt(c.foldStart),
    }),
  ],
  {
    input: Buffer.concat([Buffer.from(left.buffer), Buffer.from(right.buffer)]),
    maxBuffer: samples * 4 + 65536,
    windowsHide: true,
  },
);
if (master.length !== samples * 4) throw new Error('Incomplete stereo master');

// Apply an 8 ms de-click only at standalone preview boundaries.
function save(path, from, to, standalone = false, data = master) {
  const count = to - from;
  const pcm = Buffer.alloc(count * 4 + 44);
  pcm.write('RIFF');
  pcm.writeUInt32LE(pcm.length - 8, 4);
  pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(2, 22);
  pcm.writeUInt32LE(sr, 24);
  pcm.writeUInt32LE(sr * 4, 28);
  pcm.writeUInt16LE(4, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36);
  pcm.writeUInt32LE(count * 4, 40);
  data.copy(pcm, 44, from * 4, to * 4);
  if (standalone) {
    const fade = Math.round(sr * 0.008);
    for (let i = 1; i < fade; i++) {
      for (const ch of [0, 2]) {
        const at = pcm.length - i * 4 + ch;
        pcm.writeInt16LE(Math.round((pcm.readInt16LE(at) * i) / fade), at);
      }
    }
  }
  let peak = 0;
  for (let i = 44; i < pcm.length; i += 2)
    peak = Math.max(peak, Math.abs(pcm.readInt16LE(i)) / 32768);
  writeFileSync(path, pcm);
  console.log(
    `${path} · ${count / sr}s · 48 kHz stereo · peak ${(20 * Math.log10(peak)).toFixed(2)} dBFS`,
  );
}
const second = join(directory, '../act-two');
mkdirSync(second, { recursive: true });
save(join(directory, 'mix.wav'), 0, cut, true);
save(join(directory, 'cut.wav'), cut - sampleAt(1), cut);
save(join(second, 'mix.wav'), cut, thirdCut);
const third = join(directory, '../act-three');
mkdirSync(third, { recursive: true });
save(join(third, 'mix.wav'), thirdCut, samples);

// The rewind samples the newly written keyboard, mouse and slider gestures.
const rewindLength = sampleAt(end + 1);
const rewind = execFileSync(
  python,
  [
    fileURLToPath(new URL('./mix-rewind.py', import.meta.url)),
    JSON.stringify({
      rate: sr,
      fps,
      keys: [a.typing, b.typing],
      presses,
      resistance,
      rewind: { night, readFrom, readThrough, hiking, march23, impact, end },
    }),
  ],
  { maxBuffer: rewindLength * 4 + 65536, windowsHide: true },
);
if (rewind.length !== rewindLength * 4) throw new Error('Incomplete rewind');
const shot = join(directory, '../shot-17');
mkdirSync(shot, { recursive: true });
save(join(shot, 'mix.wav'), 0, rewindLength, false, rewind);

// After printing the earlier acts, reuse the two empty mix buses. The old
// room returns on the first sample of shot 18, without the Eschaton bed.
const fourth = join(directory, '../act-four');
const count = sampleAt(d.durationInFrames);
const blackout = sampleAt(ending.black);
if (15 * sr + blackout > room.length)
  throw new RangeError('Room tone too short');
left.fill(0);
right.fill(0);
lay(
  0,
  blackout / sr,
  (t, i) =>
    room[15 * sr + i] *
    0.45 *
    endingLevel((i * fps) / sr) *
    (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, t / 0.55))),
);
// Shift is already going down when the punctuation key lands.
clip(d.question - 2, key, 0.098, 0.128, 0.038, 0.93, 2900);
clip(d.question, key, 0.098, 0.175, 0.155, 1, 6600);
const enter = decode('../act-four/enter.mp3');
clip(d.enter, enter, 0, (enter.length - 2) / sr, 0.31);
const home = Buffer.alloc(count * 4);
for (let i = 0; i < count; i++) {
  home.writeInt16LE(Math.round(left[i] * 32767), i * 4);
  home.writeInt16LE(Math.round(right[i] * 32767), i * 4 + 2);
}
save(join(fourth, 'mix.wav'), 0, count, false, home);
if (process.argv.includes('--join')) {
  const output = fileURLToPath(new URL('../out/', import.meta.url));
  mkdirSync(output, { recursive: true });
  save(join(output, 'act-02-v5-mix-b-join.wav'), cut - 4 * sr, thirdCut);
  save(join(output, 'act-03-v3-mix-b-join.wav'), thirdCut - 4 * sr, samples);
  for (const cut of [
    'shot-17-join',
    'film-01-17',
    'act-04-v4-join',
    'film-01-24',
  ]) {
    writeFileSync(join(output, cut + '.wav'), filmAudio(cut));
  }
}
