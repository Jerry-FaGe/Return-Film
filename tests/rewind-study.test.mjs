import assert from 'node:assert/strict';
import test from 'node:test';
import { actTwo, getActTwoState } from '../src/content/act-two.ts';
import { actThree } from '../src/content/act-three.ts';
import {
  conversationTop,
  edge,
  first,
  last,
  night,
  readFrom,
  readThrough,
  rebuild,
  shot,
  timeAt,
  trainCut,
  viewportBottom,
} from '../src/rewind-study/timeline.ts';

const caret = (f) =>
  getActTwoState(actTwo.durationInFrames + actThree.durationInFrames + f).caret;

test('V9 keeps the V4 handoff and rewinds the calendar through the exit', () => {
  assert.equal(first, 309);
  assert.equal(last + 1, 555);
  assert.equal(timeAt(66).date, '2038.01.19');
  assert.equal(timeAt(first - 1).date, '2028.01.17');
  const date = (f) => (f < first ? timeAt(f) : shot(f)).date;
  for (let f = 50; f <= last; f++) {
    assert.ok(date(f) <= date(f - 1), 'Date advanced at ' + f);
  }
  assert.equal(date(343), '2026.12.20');
  assert.equal(shot(343).years, 11);
  assert.ok(caret(343));
  assert.equal(date(night - 1), '2026.02.14');
  assert.equal(shot(night - 1).years, 12);
  assert.equal(date(last), '2025.08.19');
});

test('the draft follows one continuous composer from Codex into Edge', () => {
  assert.equal(shot(rebuild).width, 1112);
  assert.equal(shot(rebuild).draftX, 602);
  for (let f = rebuild + 1; f <= edge; f++) {
    const a = shot(f - 1);
    const b = shot(f);
    assert.ok(b.width < a.width && a.width - b.width < 22);
    assert.ok(b.draftX > a.draftX && b.draftX - a.draftX < 9);
  }
  for (let f = edge; f <= last; f++) {
    const { width, draftX, caretX } = shot(f);
    assert.deepEqual([width, draftX, caretX], [772, 731, 904]);
  }
});

test('the train table carries the photo table down 45 px across the cut', () => {
  assert.equal(trainCut, 387);
  // One more question, answer and two margins precede the train timetable.
  const row = (f) =>
    conversationTop(f) + (f >= trainCut ? 57 + 67 + 2 * 34 : 0);
  for (let f = edge + 1; f < night; f++) {
    const step = row(f) - row(f - 1);
    assert.ok(step >= 35 - 1e-8 && step <= 45 + 1e-8);
  }
  assert.equal(row(387) - row(386), 45);
  assert.ok(Math.abs(conversationTop(408) + 35 - viewportBottom) < 1e-8);
});

test('the farewell enters from above, holds for 84 frames and accelerates away', () => {
  assert.deepEqual([night, readFrom, readThrough], [409, 447, 530]);
  assert.equal(shot(night).drift + 740, 134);
  assert.ok(shot(411).drift + 690 > 134);
  let speed = 35;
  for (let f = night + 1; f <= readFrom; f++) {
    const step = shot(f).drift - shot(f - 1).drift;
    assert.ok(step > 0 && step < speed);
    speed = step;
  }
  for (let f = readFrom; f <= readThrough; f++) {
    assert.equal(shot(f).date, '2026.02.13');
    assert.equal(shot(f).drift, 0);
    assert.equal(shot(f).cursor, shot(readFrom).cursor);
  }
  assert.equal(caret(462), false);
  assert.equal(caret(463), true);
  assert.ok(shot(531).cursor > shot(530).cursor);
  assert.equal(shot(532).drift, 0);
  assert.equal(shot(last).drift, 314);
  assert.ok(shot(last).drift - shot(last - 1).drift > 36);
});
