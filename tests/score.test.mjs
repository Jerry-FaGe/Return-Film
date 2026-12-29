import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { filmAudio } from '../scripts/film-audio.mjs';
import { cues, scoreParts } from '../src/content/score.ts';
import { getActFourState, endingAt } from '../src/content/act-four.ts';
import { getActThreeState } from '../src/content/act-three.ts';

test('the two performances keep their sync points across the rewind and the wait', () => {
  const [memory, home] = scoreParts;
  assert.equal(cues.I - memory.from, 2025);
  assert.equal(memory.until - cues.I, 1124);
  assert.deepEqual(
    [cues.last + 3, cues.latch - 7],
    [memory.until, memory.until],
  );
  assert.equal(getActThreeState(cues.I - cues.third, 0).rows[3], '我');
  assert.equal(getActFourState(home.from - cues.fourth - 1).lines[1], '');
  assert.equal(getActFourState(home.from - cues.fourth).lines[1], '不过');
  assert.equal(cues.good - home.from, 39);
  assert.ok(
    getActFourState(cues.good - cues.fourth).lines[1].endsWith('好必应！'),
  );
  assert.equal(cues.love - home.from, 923);
  assert.equal(endingAt(cues.love - cues.fourth).word, '爱');
  assert.equal(home.until - cues.love, 184);
  assert.equal(endingAt(home.until - cues.fourth).grey, 1);
});

test('the theatrical mix adds the exact piano PCM once and leaves every other sample intact', () => {
  const dry = filmAudio('film-01-24').subarray(44);
  const scored = filmAudio('film-01-24-score');
  const piano = filmAudio('piano').subarray(44);
  const frame = (6 * 48000) / cues.fps;
  assert.equal(scored.readUInt16LE(34), 24);
  assert.equal(scored.readUInt32LE(40), frame * cues.end);
  assert.equal(scored.length, 44 + piano.length);
  assert.ok(scored.subarray(44 + cues.black * frame).every((v) => v === 0));
  assert.equal(dry.length * 3, piano.length * 2);
  let last = 0;
  for (const { from, until, file } of scoreParts) {
    const part = readFileSync(
      new URL('../public/audio/' + file + '.wav', import.meta.url),
    ).subarray(44);
    assert.ok(piano.subarray(last * frame, from * frame).every((v) => v === 0));
    assert.ok(piano.subarray(from * frame, until * frame).equals(part));
    assert.ok(part.some((v) => v !== 0));
    last = until;
  }
  assert.ok(piano.subarray(last * frame).every((v) => v === 0));
  for (let i = 0, j = 0; i < piano.length; i += 3, j += 2) {
    if (
      scored.readIntLE(i + 44, 3) !==
      dry.readInt16LE(j) * 256 + piano.readIntLE(i, 3)
    )
      assert.fail('mix differs at frame ' + Math.floor(i / frame));
  }
});
