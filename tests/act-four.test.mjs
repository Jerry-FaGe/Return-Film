import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { filmAudio, leadFrames } from '../scripts/film-audio.mjs';
import { performanceFps as fps } from '../src/content/act-one.ts';
import { actTwo, getActTwoState } from '../src/content/act-two.ts';
import { actThree } from '../src/content/act-three.ts';
import { credits } from '../src/content/credits.ts';
import {
  actFour as a,
  ending as e,
  endingAt,
  endingLevel,
  farewell,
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
  assert.equal((a.reply - a.enter) / fps, 1.8);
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
  const readable = Array.from({ length: a.reply - a.enter }, (_, i) =>
    at(a.enter + i),
  ).filter((state) => state.loading === 1);
  assert.equal(readable.length, 1.5 * fps);
  assert.ok(readable.every((state) => state.lines[0] === ''));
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
  assert.equal(e.push - a.settled, 2 * fps);
});

test('the two camera moves cover the desktop and hold for each reading', () => {
  const camera = (f) => {
    const { x, y, scale } = endingAt(f);
    return [x, y, scale];
  };
  assert.deepEqual(camera(e.push), [0, 0, 1]);
  for (let f = e.push + 1; f < e.black; f++) {
    const [x, y, scale] = camera(f);
    assert.ok(x <= 0 && y <= 0);
    assert.ok(x + scale * 1920 >= 1920 && y + scale * 1080 >= 1080);
    if (f <= e.down) assert.ok(scale > camera(f - 1)[2]);
    else if (f <= e.lift) assert.deepEqual(camera(f), camera(e.down));
    else if (f <= e.up) assert.ok(scale < camera(f - 1)[2]);
    else assert.deepEqual(camera(f), camera(e.up));
  }
  assert.deepEqual(camera(e.down), [-387.76, -518, 1.48]);
  assert.deepEqual(
    camera(e.up).map((n) => Number(n.toFixed(2))),
    [-376.3, -366.36, 1.42],
  );
  assert.equal(e.ink - e.down, 0.7 * fps);
  assert.equal(e.lift - e.grey, 1.7 * fps);
});

test('the last word changes in place, then the original disclaimer returns', () => {
  const story = readFileSync(
    new URL('../docs/storyboard.md', import.meta.url),
    'utf8',
  );
  assert.ok(story.includes(farewell + '「AI」。'));
  assert.equal(endingAt(e.ink).grey, 1);
  assert.equal(endingAt(e.note).grey, 0);
  assert.equal(e.flash - e.note, 2.8 * fps);
  assert.equal(e.leave - e.love, 2.4 * fps);
  for (let f = e.note; f <= e.leave; f++) {
    const beat = endingAt(f);
    assert.equal(beat.note, 1);
    assert.equal(beat.word, f < e.love ? 'AI' : '爱');
    assert.equal(beat.flash === 1, f === e.love);
  }
  assert.equal(endingAt(e.grey).grey, 1);
  assert.equal(endingAt(e.grey).note, 0);
});

test('the dot turns first, then one pass erases 8, 共, 1 and the entire line', () => {
  assert.ok(e.tint > e.up && e.wipe > e.violet);
  assert.equal(endingAt(e.tint).violet, 0);
  assert.equal(endingAt(e.violet).violet, 1);
  assert.equal(endingAt(e.violet).sweep, 0);
  // Distance in CSS pixels from the right edge of the archived reply.
  const width = 689;
  const edge = (f) => endingAt(f).wipeFraction * width + endingAt(f).wipePx;
  assert.ok(edge(e.wipe) < 18);
  const frames = Array.from(
    { length: e.clean - e.wipe + 1 },
    (_, i) => i + e.wipe,
  );
  const crosses = [24.5, 43, 63, 82, width].map((x) =>
    frames.find((f) => edge(f) >= x),
  );
  assert.ok(crosses.every((f, i) => f < e.clean && (!i || f > crosses[i - 1])));
  for (const f of frames) {
    assert.ok(edge(f) >= edge(f - 1));
    assert.equal(endingAt(f).violet, 1);
  }
  assert.ok(edge(e.clean) > width + 11);
  assert.equal(endingAt(e.clean).sweep, 0);
});

test('one complete cursor blink follows the erasure before black', () => {
  assert.ok(e.lastBlink > e.clean);
  assert.ok(e.lastBlink + fps <= e.fade);
  for (let f = e.clean; f < a.durationInFrames; f++) {
    assert.equal(at(f).caret, f >= e.lastBlink && f < e.lastBlink + fps / 2);
    assert.deepEqual(at(f).lines, at(a.settled).lines);
  }
});

test('the cleared page holds at full brightness, fades evenly and rests in black', () => {
  assert.equal(e.fade - e.clean, 1.6 * fps);
  assert.equal(e.black - e.fade, 1.4 * fps);
  assert.equal(a.durationInFrames - e.black, fps / 2);
  assert.equal(endingLevel(e.clean), 1);
  assert.equal(endingLevel(e.fade), 1);
  assert.equal(endingLevel((e.fade + e.black) / 2), 0.5);
  for (let f = e.fade; f < e.black; f++) {
    assert.ok(endingLevel(f) > endingLevel(f + 0.5));
    assert.ok(endingLevel(f + 0.5) > endingLevel(f + 1));
  }
  assert.equal(endingLevel(e.black), 0);
  assert.equal(endingLevel(a.durationInFrames - 1), 0);
});

test('room tone and two keystrokes, with no message sound at either reply time', () => {
  const bytes = (48000 / fps) * 4;
  const pcm = filmAudio('act-04-v4-review').subarray(44);
  const joined = filmAudio('act-04-v4-join').subarray(44);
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
  const early = peak(e.fade, 12);
  const late = peak(e.black - 12, 12);
  assert.ok(early > 0.002 && late > 0 && late < early * 0.15);
  assert.ok(pcm.subarray(e.black * bytes).every((byte) => byte === 0));
});

test('the full film uses each original mix once, including the handoff to 2023', () => {
  const first = filmAudio('film-01-17').subarray(44);
  const last = filmAudio('act-04-v4-review').subarray(44);
  const full = filmAudio('film-01-24');
  const bytes = (48000 / fps) * 4;
  const black = first.length + e.black * bytes;
  const pcm = full.subarray(44);
  assert.equal(full.readUInt32LE(40), pcm.length);
  assert.equal(pcm.length, black + credits.durationInFrames * bytes);
  assert.ok(pcm.subarray(0, first.length).equals(first));
  assert.ok(
    pcm.subarray(first.length, first.length + last.length).equals(last),
  );
  assert.ok(pcm.subarray(black).every((v) => v === 0));
});
