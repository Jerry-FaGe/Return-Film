import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { cues } from '../../src/content/score.ts';
import { filmAudio } from '../film-audio.mjs';

const output = new URL('../../out/score/', import.meta.url);
mkdirSync(output, { recursive: true });
writeFileSync(
  new URL('cues.json', output),
  JSON.stringify(cues, null, 2) + '\n',
);
// Only re-perform the score when given an explicit local Knight sample folder.
if (process.argv[2]) {
  execFileSync(
    process.env.PYTHON || 'python',
    [
      fileURLToPath(new URL('performance.py', import.meta.url)),
      resolve(process.argv[2]),
    ],
    { stdio: 'inherit', windowsHide: true },
  );
}
for (const [name, cut] of [
  ['piano', 'piano'],
  ['mix', 'film-01-24-score'],
]) {
  writeFileSync(new URL(name + '.wav', output), filmAudio(cut));
}
console.log('out/score/{cues.json, piano.wav, mix.wav}');
