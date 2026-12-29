// Render the same compositions as Studio. Encode the original PCM only once.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ffmpeg } from './ffmpeg-path.mjs';
import { filmAudio, leadFrames, shotStart } from './film-audio.mjs';
import { end } from '../src/rewind/timeline.ts';

const cut = process.argv[2];
const audio = filmAudio(cut);
const compositions = {
  'shot-17': 'Shot17',
  'shot-17-join': 'Film01To17',
  'film-01-17': 'Film01To17',
  'act-04-v4-review': 'Act04',
  'act-04-v4-join': 'Act04Join',
  'film-01-24': 'Film01To24Dry',
  'film-01-24-score': 'Film01To24',
};
const cli = fileURLToPath(import.meta.resolve('@remotion/cli/package.json'));
const bin = JSON.parse(readFileSync(cli, 'utf8')).bin.remotion;
const picture = `out/.${cut}-${process.pid}-picture.mp4`;
const output = `out/.${cut}-${process.pid}-mux.mp4`;
mkdirSync('out', { recursive: true });
execFileSync(
  process.execPath,
  [
    join(dirname(cli), bin),
    'render',
    'src/index.ts',
    compositions[cut],
    picture,
    '--muted',
    '--crf=14',
    ...(cut === 'shot-17-join'
      ? [`--frames=${shotStart - leadFrames}-${shotStart + end}`]
      : []),
  ],
  { stdio: 'inherit', windowsHide: true },
);
execFileSync(
  ffmpeg,
  [
    '-v',
    'error',
    '-nostdin',
    '-copyts',
    '-i',
    picture,
    '-i',
    'pipe:0',
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-c:v',
    'copy',
    '-c:a',
    'aac',
    '-b:a',
    '256k',
    '-movie_timescale',
    '48000',
    '-movflags',
    '+faststart',
    '-avoid_negative_ts',
    'disabled',
    output,
  ],
  { input: audio, stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true },
);
renameSync(output, `out/${cut}.mp4`);
unlinkSync(picture);
console.log(`out/${cut}.mp4`);
