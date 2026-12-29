import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { filmAudio, leadFrames, shotStart } from '../scripts/film-audio.mjs';
import { actOne, performanceFps } from '../src/content/act-one.ts';
import { actThree } from '../src/content/act-three.ts';
import { end, impact, readFrom, readThrough } from '../src/rewind/timeline.ts';

const bytes = (48000 / performanceFps) * 4;
const shot = filmAudio('shot-17').subarray(44);
const pcm = (path) =>
  readFileSync(
    new URL('../public/audio/' + path + '.wav', import.meta.url),
  ).subarray(44);

function rms(from, until) {
  let energy = 0;
  for (let i = from * bytes; i < until * bytes; i += 2) {
    energy += (shot.readInt16LE(i) / 32768) ** 2;
  }
  return Math.sqrt(energy / ((until - from) * (bytes / 2)));
}

test('B-v2 keeps moving through the goodnight, then cuts exactly at New Bing', () => {
  assert.equal(shot.length, (end + 1) * bytes);
  assert.equal(impact * (bytes / 4), 574400);
  for (let f = 0; f < impact; f++) {
    assert.ok(rms(f, f + 1) > 0, 'unexpected silence at frame ' + f);
  }
  const quiet = rms(readFrom, readThrough + 1);
  assert.ok(quiet > 0.0045 && quiet < 0.0058);
  assert.ok(rms(215, 308) > 3 * quiet);
  assert.ok(rms(578, 627) > 3 * quiet);
  assert.ok(shot.subarray(impact * bytes).every((v) => v === 0));
});

test('the four-second lead keeps the snap and plays the negative-second hold once', () => {
  const joined = filmAudio('shot-17-join').subarray(44);
  const third = pcm('act-three/mix');
  assert.equal(leadFrames, 240);
  assert.equal(actThree.durationInFrames - actThree.negative, 79);
  assert.ok(
    joined
      .subarray(0, leadFrames * bytes)
      .equals(third.subarray(-leadFrames * bytes)),
  );
  assert.ok(joined.subarray(leadFrames * bytes).equals(shot));
});

test('the continuous export uses the unfaded first cut and no duplicated footage', () => {
  const film = filmAudio('film-01-17');
  const data = film.subarray(44);
  assert.equal(shotStart, 5631);
  assert.equal(data.length, (shotStart + end + 1) * bytes);
  assert.equal(film.readUInt32LE(4), film.length - 8);
  assert.equal(film.readUInt32LE(40), data.length);
  const cut = actOne.duration * performanceFps * bytes;
  const first = pcm('act-one/mix');
  const second = pcm('act-two/mix');
  assert.ok(data.subarray(0, cut - bytes).equals(first.subarray(0, -bytes)));
  assert.ok(data.subarray(cut - bytes, cut).equals(pcm('act-one/cut')));
  assert.ok(!data.subarray(0, cut).equals(first));
  assert.ok(data.subarray(cut, cut + second.length).equals(second));
  assert.ok(
    data
      .subarray(cut + second.length, shotStart * bytes)
      .equals(pcm('act-three/mix')),
  );
  assert.ok(data.subarray(shotStart * bytes).equals(shot));
});
