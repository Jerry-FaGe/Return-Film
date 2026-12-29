import { readFileSync } from 'node:fs';
import { actOne, performanceFps } from '../src/content/act-one.ts';
import { actTwo } from '../src/content/act-two.ts';
import { actThree } from '../src/content/act-three.ts';
import { actFour } from '../src/content/act-four.ts';
import { end } from '../src/rewind/timeline.ts';
import { cues, scoreParts } from '../src/content/score.ts';

// Stereo PCM with a 44-byte RIFF header. Effects are 16-bit, piano is 24-bit.
const bytesPerFrame = (48000 / performanceFps) * 4;
const scoreBytesPerFrame = (48000 / performanceFps) * 6;
export const leadFrames = 4 * performanceFps;
export const shotStart =
  actOne.duration * performanceFps +
  actTwo.durationInFrames +
  actThree.durationInFrames;

function readMix(name, frames, bits = 16) {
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
    wav.readUInt16LE(34) !== bits ||
    wav.length !== 44 + frames * (48000 / performanceFps) * 2 * (bits / 8)
  ) {
    throw new Error(`Unexpected format or length in ${name}.wav`);
  }
  return wav;
}

// Join before AAC encoding. No padding between acts, and no AAC-to-AAC edits.
export function filmAudio(cut) {
  if (cut === 'film-01-24-score' || cut === 'piano')
    return scoreMix(cut === 'piano' ? null : filmAudio('film-01-24'));
  if (cut === 'act-04-v4-review')
    return readMix('act-four/mix', actFour.durationInFrames);
  if (cut === 'film-01-24')
    return assemble(
      filmAudio('film-01-17').subarray(44),
      filmAudio('act-04-v4-review'),
      // The fourth mix already contains the start of the silent credits.
      cues.end - cues.fourth - actFour.durationInFrames,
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

function scoreMix(dry) {
  const mix = Buffer.alloc(44 + cues.end * scoreBytesPerFrame);
  if (dry) {
    if (dry.length !== 44 + cues.end * bytesPerFrame)
      throw new Error('Film and piano timelines disagree');
    // Promote without gain, dither or a second pass through a lossy codec.
    for (let i = 44, j = 44; i < dry.length; i += 2, j += 3)
      mix.writeIntLE(dry.readInt16LE(i) * 256, j, 3);
  }
  for (const { file, from, until } of scoreParts) {
    const piano = readMix(file, until - from, 24);
    piano.copy(mix, 0, 0, 44);
    const start = 44 + from * scoreBytesPerFrame;
    for (let i = 44, j = start; i < piano.length; i += 3, j += 3) {
      // writeIntLE rejects any overflow instead of silently clipping it.
      mix.writeIntLE(mix.readIntLE(j, 3) + piano.readIntLE(i, 3), j, 3);
    }
  }
  mix.writeUInt32LE(mix.length - 8, 4);
  mix.writeUInt32LE(mix.length - 44, 40);
  return mix;
}

function assemble(lead, mix, silentFrames = 0) {
  const wav = Buffer.concat([
    mix.subarray(0, 44),
    lead,
    mix.subarray(44),
    Buffer.alloc(silentFrames * bytesPerFrame),
  ]);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.writeUInt32LE(wav.length - 44, 40);
  return wav;
}
