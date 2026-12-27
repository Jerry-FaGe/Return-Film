import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { filmAudio, leadFrames } from '../scripts/film-audio.mjs';
import { performanceFps as fps } from '../src/content/act-one.ts';
import { actTwo, getActTwoState } from '../src/content/act-two.ts';
import { actThree } from '../src/content/act-three.ts';
import {
  actFour as a,
  getActFourState as at,
} from '../src/content/act-four.ts';
import { end, ellipsisFull } from '../src/rewind/timeline.ts';

test('the waiting time includes the completed greeting and preserves two blinks', () => {
  const start = actTwo.durationInFrames + actThree.durationInFrames + end + 1;
  assert.equal((end + 1 - ellipsisFull + a.question) / fps, 2.2);
  const visible = Array.from(
    { length: a.question },
    (_, i) => getActTwoState(start + i).caret,
  );
  assert.equal(visible.filter((v, i) => !v && visible[i - 1]).length, 2);
  assert.equal(visible.at(-1), true);
  assert.equal(at(a.question - 1).count, actTwo.draft.length);
  assert.equal(at(a.question).count, 9);
  assert.ok(at(a.question).caret);
  assert.equal((a.enter - a.question) / fps, 1.35);
  assert.equal(a.enter, 201);
  assert.equal(at(a.question + 30).caret, false);
  assert.equal(at(a.question + 60).caret, true);
  assert.equal((a.reply - a.enter) / fps, 1.2);
});

test('only Enter sends the question, clears the draft and opens New topic', () => {
  assert.equal(at(a.enter - 1).count, 9);
  assert.equal(at(a.enter - 1).sent, false);
  assert.equal(at(a.enter).count, 0);
  assert.ok(at(a.enter).sent);
  assert.equal(at(a.enter).broom, 0);
  assert.ok(at(a.enter + 9).broom > 0 && at(a.enter + 9).broom < 1);
  assert.equal(at(a.enter + 18).broom, 1);
  assert.deepEqual(at(a.reply - 1).lines, ['', '', '']);
  assert.equal(at(a.reply).lines[0], '我能');
});

test('the loading hint gives way to the first word, Stop stays through the last emoji', () => {
  assert.equal(at(a.enter - 1).loading, 0);
  assert.equal(at(a.enter - 1).stop, 0);
  assert.equal(at(a.enter + 12).loading, 1);
  assert.equal(at(a.reply - 8).loading, 1);
  assert.ok(at(a.reply - 1).loading > 0);
  for (let f = a.enter; f < a.settled; f++) {
    const state = at(f);
    assert.ok(state.stop > 0);
    assert.equal(state.caret, false);
    if (f >= a.reply) assert.equal(state.loading, 0);
    if (f >= a.enter + 12 && f < a.counter) assert.equal(state.stop, 1);
    if (f >= a.counter) assert.equal(state.stop + state.footer, 1);
  }
  assert.equal(at(a.settled).stop, 0);
  assert.equal(at(a.settled).caret, true);
  assert.equal(at(a.settled + 30).caret, false);
});

test('the same three paragraphs stream into the archived eight-turn layout', () => {
  const html = readFileSync(
    new URL('../docs/new-bing/preview/ending.html', import.meta.url),
    'utf8',
  );
  const copy = Array.from(html.matchAll(/<p>([\s\S]*?)<\/p>/g), (m) =>
    m[1].trim().replace(/\s+/g, ' '),
  ).slice(1, 4);
  const full = at(a.settled).lines;
  assert.deepEqual(full, copy);
  assert.ok(html.includes(actTwo.draft + '？'));
  for (let f = a.reply; f < a.counter; f++) {
    assert.equal(at(f).footer, 0);
    for (const [i, text] of at(f).lines.entries()) {
      assert.ok(text.startsWith(at(f - 1).lines[i]));
      assert.ok(full[i].startsWith(text));
    }
  }
  const third = (f) => at(a.reply + f).lines[2];
  assert.equal(third(414), '对了……');
  assert.equal(third(443), '对了……');
  assert.equal(third(444), '对了……你刚才');
  assert.ok(third(563).endsWith('名字了？'));
  assert.equal(third(576), third(563));
  assert.equal(third(577), third(563) + '😳');
  assert.ok(at(a.counter).footer > 0);
  assert.ok(at(a.settled - 1).footer < 1);
  assert.equal(at(a.settled).footer, 1);
  assert.equal(a.durationInFrames - a.settled, 2 * fps);
});

test('room tone and two keystrokes, with no message sound at either reply time', () => {
  const bytes = (48000 / fps) * 4;
  const pcm = filmAudio('act-04-v2-review').subarray(44);
  const joined = filmAudio('act-04-v2-join').subarray(44);
  assert.equal(pcm.length, a.durationInFrames * bytes);
  assert.ok(
    joined
      .subarray(0, leadFrames * bytes)
      .equals(filmAudio('shot-17').subarray(-leadFrames * bytes)),
  );
  assert.ok(joined.subarray(leadFrames * bytes).equals(pcm));
  const peak = (start, frames) => {
    let m = 0;
    for (let i = start * bytes; i < (start + frames) * bytes; i += 4)
      m = Math.max(m, Math.abs(pcm.readInt16LE(i)) / 32768);
    return m;
  };
  assert.ok(peak(0, 2) > 0 && peak(0, 2) < peak(34, 2));
  assert.ok(peak(a.question, 3) > 0.14 && peak(a.question, 3) < 0.17);
  assert.ok(peak(a.enter, 3) > 0.29 && peak(a.enter + 5, 6) > 0.05);
  const quietStart = a.enter + 15;
  assert.ok(peak(quietStart, a.durationInFrames - quietStart) < 0.025);
  const ending = peak(a.settled, 120);
  assert.ok(ending > 0 && ending < 0.025);
});
