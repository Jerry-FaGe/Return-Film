import assert from 'node:assert/strict';
import test from 'node:test';
import { credits, creditsAt } from '../src/content/credits.ts';
import { cues } from '../src/content/score.ts';

test('the first black frame starts the 15-second credits in both cuts', () => {
  assert.equal(cues.black, 8849);
  assert.equal(cues.end, cues.black + credits.durationInFrames);
  assert.equal(cues.end - cues.black, 15 * cues.fps);
  const black = { cast: 0, book: 0, title: 0 };
  for (let f = 0; f < credits.durationInFrames; f++) {
    if (f < 72 || (f >= 515 && f <= 541) || f >= 870)
      assert.deepEqual(creditsAt(f), black);
  }
});

test('the trio fades in together and holds for five and a half seconds', () => {
  assert.equal(creditsAt(101).cast, 0.5);
  assert.equal(creditsAt(488).cast, 0.5);
  for (let f = 131; f <= 131 + 5.5 * cues.fps; f++)
    assert.deepEqual(creditsAt(f), { cast: 1, book: 0, title: 0 });
});

test('the brackets and composer fade away without dimming 明天见', () => {
  for (let f = 542; f <= 697; f++) {
    const { cast, book, title } = creditsAt(f);
    assert.equal(cast, 0);
    assert.equal(book, title);
    if (f >= 582) assert.equal(title, 1);
  }
  for (let f = 698; f <= 735; f++) {
    assert.ok(creditsAt(f).book < creditsAt(f - 1).book);
    assert.equal(creditsAt(f).title, 1);
  }
  for (let f = 735; f < 735 + 1.3 * cues.fps; f++)
    assert.deepEqual(creditsAt(f), { cast: 0, book: 0, title: 1 });
  assert.equal(creditsAt(841).title, 0.5);
});
