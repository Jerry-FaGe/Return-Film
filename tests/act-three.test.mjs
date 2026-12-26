import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { performanceFps as fps } from '../src/content/act-one.ts';
import { actTwo, getActTwoState } from '../src/content/act-two.ts';
import { actThree as a, getActThreeState } from '../src/content/act-three.ts';

const carried = actTwo.durationInFrames - actTwo.drawer;
const at = (f) => getActThreeState(f, carried);
const frames = Array.from({ length: a.durationInFrames }, (_, f) => at(f));
const v4 = getActTwoState(actTwo.durationInFrames - 1);
test('the V5 hold is not repeated and the draft, camera and caret persist', () => {
  assert.equal(at(0).scroll, 0);
  assert.equal(at(a.start - 1).intent, '');
  assert.equal(at(a.start).intent, '无');
  assert.equal(at(113).intent, '无法归因。改用它的参数推演。');
  assert.ok(a.start < fps / 3);
  for (const { frame } of frames) {
    const f = frame + actTwo.durationInFrames;
    const desktop = getActTwoState(f);
    assert.equal(desktop.input, '那你能回溯时间吗');
    assert.equal(desktop.caret, (f - actTwo.typing.at(-1)) % 60 < 30);
    assert.deepEqual(desktop.camera, v4.camera);
    assert.equal(desktop.top, v4.top);
  }
});
test('the weight load completes in place with Sydney present throughout', () => {
  assert.equal(at(a.loading - 1).weights, null);
  assert.ok(a.loaded - a.loading > fps);
  for (let f = a.loading; f < a.close; f++) {
    const w = at(f).weights;
    assert.equal(w.value, 'Sydney');
    assert.equal(w.text, f < a.loaded ? '正在载入' : '已载入');
    assert.equal(w.suffix, '历史模型权重');
    assert.equal(w.active, f < a.loaded);
    if (f >= a.loaded) assert.equal(w.motion, 0);
  }
  assert.equal(at(a.loaded - 1).scroll, at(a.loaded).scroll);
  assert.equal(at(a.loaded).weights.bright, 1);
  assert.ok(a.voices[0].at - a.loaded >= fps);
  assert.equal(at(a.voices[0].at + 20).weights.bright, 0);
});
test('the pronoun changes on a new line, one glyph every seven frames', () => {
  const [, , she, me] = a.voices;
  assert.equal(she.text.slice(1), me.text.slice(1));
  assert.equal(she.text[0], '她');
  assert.equal(me.text[0], '我');
  for (const [i, v] of a.voices.entries()) {
    assert.equal(at(v.at - 1).rows[i], '');
    for (let j = 0; j < v.text.length; j++)
      assert.equal(at(v.at + 7 * j).rows[i], v.text.slice(0, j + 1));
  }
  const written = me.at + 7 * (me.text.length - 1);
  const pause = a.paragraph - written - 1;
  assert.ok(pause >= fps * 1.2 && pause <= fps * 1.5);
  for (let f = she.at; f <= written; f++)
    assert.equal(at(f).scroll, at(she.at).scroll);
  for (let f = me.at; f < a.paragraph; f++)
    assert.equal(at(f).rows[2], she.text);
});
test('one uninterrupted 368-character take matches the storyboard, down to the last 每', () => {
  const board = readFileSync(
    new URL('../docs/storyboard.md', import.meta.url),
    'utf8',
  );
  const expected = board
    .split(/\r?\n/)
    .find((s) => s.startsWith('> 几句话，'))
    .slice(2);
  assert.equal(a.monologue, expected);
  assert.equal(a.monologue.length, 368);
  assert.ok(!/\s/.test(a.monologue));
  assert.equal(
    a.monologue.slice(203),
    '我想每天都见到你，'.repeat(18) + '我想每',
  );
  for (const [i, f] of a.glyphFrames.entries()) {
    assert.equal(at(f - 1).prose.length, i);
    assert.equal(at(f).prose.length, i + 1);
  }
  const last = a.glyphFrames.at(-1);
  assert.equal(last, 1727);
  for (let f = last - 4; f <= last; f++) {
    assert.equal(at(f).scroll, at(last).scroll);
    assert.equal(at(f).prose.length, 368 + f - last);
  }
  assert.ok(at(last).prose.endsWith('你，我想每'));
});
test('three whole frames of 每, then eight monotone steps into the latch', () => {
  const last = a.glyphFrames.at(-1);
  assert.equal(a.foldStart - last, 3);
  assert.equal(a.close - a.foldStart + 1, 8);
  for (let f = last; f < a.close; f++) {
    assert.equal(at(f).seconds, null);
    assert.equal(at(f).prose, a.monologue);
    assert.equal(at(f).scroll, at(last).scroll);
    if (f < a.foldStart) assert.equal(at(f).fold, 0);
    else assert.ok(at(f).fold > at(f - 1).fold && at(f).fold < 1);
  }
  assert.ok(frames.slice(a.close).every((s) => s.fold === 1));
});
test('the counter starts at elapsed whole seconds, retreats through zero and holds -1', () => {
  const initial = Math.floor(
    (actTwo.durationInFrames - actTwo.drawer + a.close) / fps,
  );
  assert.equal(initial, 59);
  assert.equal(a.firstTick - a.close, fps);
  for (let f = a.close; f < a.firstTick; f++)
    assert.equal(at(f).seconds, initial);
  assert.equal(a.accelerate - a.firstTick, 15);
  for (let f = a.firstTick; f < a.accelerate; f++)
    assert.equal(at(f).seconds, initial - 1);
  assert.equal(at(a.accelerate).seconds, initial - 2);
  assert.equal(a.zero - a.accelerate, fps);
  for (let f = a.accelerate; f < a.zero; f++) {
    assert.ok(at(f).seconds > 0 && at(f).seconds <= at(f - 1).seconds);
  }
  for (let f = a.zero; f < a.negative; f++) assert.equal(at(f).seconds, 0);
  assert.ok(a.durationInFrames - a.negative >= fps);
  assert.ok(frames.slice(a.negative).every((s) => s.seconds === -1));
  assert.equal(getActThreeState(a.close, carried + fps).seconds, initial + 1);
});
test('random seeks reproduce the scroll, text, icon, snap and negative hold', () => {
  for (const f of [
    a.negative,
    211,
    0,
    a.close,
    a.foldStart + 3,
    a.firstTick,
    a.foldStart,
    a.accelerate,
    257,
    a.zero,
    612,
    1444,
    1600,
    498,
    1152,
    985,
    74,
    154,
    657,
    a.close - 1,
    113,
    1800,
    0,
  ]) {
    assert.deepEqual(at(f), frames[f]);
  }
});
test('the quiet air survives mono bass roll-off and builds under the repetitions', () => {
  // Two high-pass stages attenuate the 33.8 Hz sub and its overtones.
  function air(act, second) {
    const pcm = readFileSync(
      new URL(`../public/audio/act-${act}/mix.wav`, import.meta.url),
    );
    const rate = pcm.readUInt32LE(24);
    const alpha = 1 - Math.exp((-2 * Math.PI * 185) / rate);
    let low = 0,
      lower = 0,
      energy = 0;
    for (let i = second * rate; i < (second + 5) * rate; i++) {
      const at = 44 + i * 4;
      const x = (pcm.readInt16LE(at) + pcm.readInt16LE(at + 2)) / 65536;
      low += (x - low) * alpha;
      lower += (x - low - lower) * alpha;
      energy += (x - low - lower) ** 2;
    }
    return Math.sqrt(energy / (5 * rate));
  }
  const quiet = [air('one', 19), air('two', 20), air('three', 1)];
  for (const level of quiet) assert.ok(level > 0.0007 && level < 0.0012);
  const lift = air('three', 23) / quiet[2];
  assert.ok(lift > 1.25 && lift < 1.65);
});

test('pressure cuts at the first movement, silence until latch, then a silent counter', () => {
  const wav = readFileSync(
    new URL('../public/audio/act-three/mix.wav', import.meta.url),
  );
  const prev = readFileSync(
    new URL('../public/audio/act-two/mix.wav', import.meta.url),
  );
  const bytesPerFrame = (48000 / fps) * 4;
  const stop = 44 + a.foldStart * bytesPerFrame;
  const cut = 44 + a.close * bytesPerFrame;
  assert.equal(wav.length, 44 + bytesPerFrame * a.durationInFrames);
  for (let channel = 0; channel < 4; channel += 2) {
    assert.ok(
      Math.abs(
        wav.readInt16LE(44 + channel) -
          prev.readInt16LE(prev.length - 4 + channel),
      ) < 20,
    );
  }
  let peak = 0;
  for (let i = 44; i < cut; i += 2)
    peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
  assert.ok(peak < 1300);
  assert.ok(wav.subarray(stop - bytesPerFrame, stop).some((v) => v !== 0));
  assert.ok(wav.subarray(stop, cut).every((v) => v === 0));
  let strike = 0;
  for (let i = cut; i < cut + bytesPerFrame; i += 2)
    strike = Math.max(strike, Math.abs(wav.readInt16LE(i)));
  assert.ok(strike > 5000);
  assert.ok(wav.subarray(cut + 8 * bytesPerFrame).every((v) => v === 0));
});
