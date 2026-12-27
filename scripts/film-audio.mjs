import { readFileSync } from 'node:fs';
import { actOne, performanceFps } from '../src/content/act-one.ts';
import { actTwo } from '../src/content/act-two.ts';
import { actThree } from '../src/content/act-three.ts';
import { actFour } from '../src/content/act-four.ts';
import { end } from '../src/rewind/timeline.ts';

// All masters are generated here as stereo 16-bit PCM with a 44-byte RIFF header.
const bytesPerFrame = (48000 / performanceFps) * 4;
export const leadFrames = 4 * performanceFps;
export const shotStart =
  actOne.duration * performanceFps +
  actTwo.durationInFrames +
  actThree.durationInFrames;

function readMix(name, frames) {
  const file = new URL(`../public/audio/${name}.wav`, import.meta.url);
  const wav = readFileSync(file);
  if (
    wav.toString('ascii', 0, 4) !== 'RIFF' ||
    wav.toString('ascii', 8, 12) !== 'WAVE' ||
    wav.toString('ascii', 36, 40) !== 'data' ||
    wav.readUInt32LE(40) !== wav.length - 44 ||
    wav.readUInt16LE(20) !== 1 ||
    wav.readUInt16LE(22) !== 2 ||
    wav.readUInt32LE(24) !== 48000 ||
    wav.readUInt16LE(34) !== 16 ||
    wav.length !== 44 + frames * bytesPerFrame
  ) {
    throw new Error(`Unexpected format or length in ${name}.wav`);
  }
  return wav;
}

// Join before AAC encoding. No padding between acts, and no AAC-to-AAC edits.
export function filmAudio(cut) {
  if (cut === 'act-04-v4-review')
    return readMix('act-four/mix', actFour.durationInFrames);
  if (cut === 'film-01-24')
    return assemble(
      filmAudio('film-01-17').subarray(44),
      filmAudio('act-04-v4-review'),
    );
  const shot = readMix('shot-17/mix', end + 1);
  if (cut === 'shot-17') return shot;
  if (cut === 'act-04-v4-join') {
    return assemble(
      shot.subarray(-leadFrames * bytesPerFrame),
      readMix('act-four/mix', actFour.durationInFrames),
    );
  }

  const third = readMix('act-three/mix', actThree.durationInFrames);
  const parts = [];
  if (cut === 'shot-17-join') {
    parts.push(third.subarray(-leadFrames * bytesPerFrame));
  } else if (cut === 'film-01-17') {
    const first = readMix('act-one/mix', actOne.duration * performanceFps);
    parts.push(
      first.subarray(44, -bytesPerFrame),
      readMix('act-one/cut', 1).subarray(44),
      readMix('act-two/mix', actTwo.durationInFrames).subarray(44),
      third.subarray(44),
    );
  } else {
    throw new Error('Unknown cut: ' + cut);
  }
  return assemble(Buffer.concat(parts), shot);
}

function assemble(lead, mix) {
  const wav = Buffer.concat([mix.subarray(0, 44), lead, mix.subarray(44)]);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.writeUInt32LE(wav.length - 44, 40);
  return wav;
}
