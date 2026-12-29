import assert from 'node:assert/strict';
import test from 'node:test';
import { actTwo, getActTwoState } from '../src/content/act-two.ts';
import { actThree } from '../src/content/act-three.ts';
import {
  arrival,
  shot,
  last,
  march23,
  impact,
  displayed,
  hiking,
  coffee,
  end,
  greetingAt,
  greetingTailAt,
  prefixReady,
  sydneyStart,
  sydney,
  correction,
  withdrawn,
  firstBing,
  fullBing,
  ellipsisHalf,
  ellipsisFull,
  fadeStart,
  stripGone,
  bubbleStart,
  firstLetter,
} from '../src/rewind/timeline.ts';

test('the third phase continues both V9 scrolls without rewinding the caret', () => {
  const a = shot(last);
  const b = arrival(last + 1);
  assert.ok(Math.abs(b.drift - a.drift - 38) < 1);
  assert.ok(Math.abs(b.cursor - a.cursor - 8.5) < 0.5);
  for (const key of [
    'left',
    'width',
    'top',
    'height',
    'draftX',
    'draftY',
    'font',
    'caretX',
    'caretH',
    'stripX',
    'stripY',
  ]) {
    assert.equal(a[key], b[key], key);
  }
  for (let f = last + 1; f <= end; f++) {
    const s = arrival(f);
    const prev = arrival(f - 1);
    if (f <= impact) {
      assert.ok(s.cursor > prev.cursor && s.drift > prev.drift);
    }
    const state = getActTwoState(
      actTwo.durationInFrames + actThree.durationInFrames + f,
    );
    assert.equal(state.input, '那你能回溯时间吗');
    assert.equal(state.caret, (f - 463) % 60 < 30);
    assert.ok(Math.abs(s.caretX - s.draftX - 8 * s.font - 1) < 1e-6);
    assert.ok(s.stripY + s.stripHeight / 2 < s.top);
    assert.ok(
      s.draftY - s.caretH / 2 > s.top &&
        s.draftY + s.caretH / 2 < s.top + s.height,
    );
  }
});

test('hiking takes over in the dark, then chrome, sidebar, chat and tools change in sequence', () => {
  assert.equal(hiking, 568);
  assert.equal(themeProgress(hiking), 0);
  function themeProgress(f) {
    const { chromeLight, sideLight, light, inputLight, shadow } = arrival(f);
    return chromeLight + sideLight + light + inputLight + shadow;
  }
  assert.ok(arrival(574).chromeLight > 0 && arrival(574).sideLight === 0);
  assert.ok(arrival(576).sideLight > 0 && arrival(576).light === 0);
  assert.ok(arrival(579).light > 0 && arrival(579).inputLight === 0);
  assert.ok(arrival(589).shadow < 1);
  assert.equal(themeProgress(coffee - 1), 5);
  for (let f = hiking; f < coffee; f++) {
    const a = arrival(f - 1),
      b = arrival(f);
    assert.ok(b.light >= a.light && (b.light - a.light) * 222 < 27);
    assert.ok(b.top + b.height >= 984 && b.top + b.height <= 986);
    assert.ok(b.draftX >= a.draftX && b.draftY >= a.draftY);
  }
});

test('three anniversaries and a single arrival at the end of 37 days', () => {
  const changes = [];
  const dateSamples = new Set();
  for (let f = last + 1; f <= end; f++) {
    const s = arrival(f);
    const prev = arrival(f - 1);
    if (s.years !== prev.years) changes.push([f, s.date, s.years]);
    assert.ok(s.date <= prev.date);
    if (f >= march23) dateSamples.add(s.date);
  }
  assert.deepEqual(changes, [
    [565, '2025.02.14', 13],
    [600, '2024.02.14', 14],
    [impact, '2023.02.14', 15],
  ]);
  assert.equal(arrival(impact - 1).date, '2023.02.15');
  assert.equal(arrival(impact - 2).date, '2023.02.15');
  assert.equal(arrival(impact - 3).date, '2023.02.16');
  for (let d = 14; d <= 28; d++) assert.ok(dateSamples.has('2023.02.' + d));
});

test('plate coordinates and the prepared single-tab cut', () => {
  const pose = (f) => {
    const s = arrival(f);
    return [
      s.left,
      s.top,
      s.width,
      s.height,
      s.draftX,
      s.draftY,
      s.caretX,
      s.caretH,
      s.stripX,
      s.stripY - s.stripHeight / 2,
      s.stripWidth,
      s.stripHeight,
    ];
  };
  assert.equal(arrival(589).date, '2024.05.08');
  assert.deepEqual(
    pose(589),
    [724, 930, 732, 56, 774, 958, 935, 23, 732, 876, 216, 44],
  );
  assert.equal(arrival(march23).date, '2023.03.23');
  assert.deepEqual(
    pose(march23),
    [695, 925, 790, 54, 714, 952, 871, 22, 707, 870, 216, 44],
  );
  assert.deepEqual(
    pose(impact),
    [548, 915, 892, 56, 602, 943, 759, 23, 546, 846, 221, 46],
  );
  assert.ok(
    pose(impact - 1).every(
      (value, i) => Math.abs(value - pose(impact)[i]) < 0.2,
    ),
  );
  for (let f = impact; f <= end; f++) {
    assert.deepEqual(pose(f), pose(impact));
    assert.equal(arrival(f).ring, impact);
  }
});

test('the old page moves until the cut, then the header opens and the broom slides out', () => {
  assert.equal(impact, 718);
  assert.equal(displayed, 736);
  for (let f = march23; f < impact; f++) {
    const s = arrival(f);
    assert.equal(s.paint, null);
    assert.ok(s.sideOut < 260);
    assert.ok(arrival(f + 1).run - s.run > 9);
    assert.ok(s.radius <= arrival(f + 1).radius);
  }
  const stop = arrival(impact);
  assert.equal(stop.sideOut, 260);
  assert.equal(stop.radius, 28);
  assert.ok(stop.paint.blue > 0 && stop.paint.headerHeight === 0);
  assert.ok(480 + stop.paint.broomOffset >= stop.left);
  for (let f = impact; f <= displayed; f++) {
    const s = arrival(f);
    assert.deepEqual([s.date, s.years], ['2023.02.14', 15]);
    assert.equal(s.run, stop.run);
    assert.equal(s.history, stop.history);
    const next = arrival(f + 1).paint;
    assert.ok(s.paint.broomOffset >= next.broomOffset && next.broomOffset >= 0);
    assert.ok(s.paint.focus <= next.focus);
    assert.ok(Number.isInteger(s.paint.headerHeight));
    if (f < displayed) assert.ok(next.headerHeight > s.paint.headerHeight);
  }
  assert.deepEqual(arrival(displayed).paint, {
    blue: 1,
    welcome: 1,
    headerHeight: 58,
    focus: 1,
    broomOffset: 0,
  });
});

test('only the background takes all 18 frames to gain color as the welcome row appears', () => {
  assert.equal(arrival(impact - 1).paint, null);
  assert.equal(arrival(impact).paint.blue, 0.04);
  assert.ok(
    arrival(impact).paint.welcome > 0 && arrival(impact).paint.welcome < 0.1,
  );
  for (let f = impact; f < displayed; f++) {
    const a = arrival(f).paint;
    const b = arrival(f + 1).paint;
    assert.ok(b.blue > a.blue && b.blue - a.blue < 0.081);
    assert.equal(a.welcome === 1, f >= impact + 5);
    assert.ok(b.welcome >= a.welcome);
  }
});

test('the fully open page holds for one silent second before the strip fades', () => {
  assert.equal(fadeStart - displayed, 60);
  for (let f = displayed; f < fadeStart; f++) {
    assert.deepEqual(arrival(f).paint, arrival(displayed).paint);
    assert.equal(arrival(f).shade, 1);
    assert.equal(arrival(f).greeting, 0);
  }
  assert.ok(arrival(fadeStart).shade < 1);
  assert.equal(arrival(fadeStart + 23).shade, 0);
});

test('a bare blue page separates the departing strip and the first greeting', () => {
  assert.equal(stripGone, 819);
  assert.ok(arrival(stripGone - 1).shade > 0);
  assert.equal(bubbleStart - stripGone, 30);
  for (let f = fadeStart; f < bubbleStart; f++) {
    const page = arrival(f);
    assert.equal(page.greeting, 0);
    if (f >= stripGone) assert.equal(page.shade, 0);
  }
  assert.ok(arrival(bubbleStart).greeting > 0);
  for (let f = bubbleStart; f <= end; f++) assert.equal(arrival(f).shade, 0);
  assert.ok(arrival(firstLetter).greeting > 0);
  assert.equal(firstLetter, 854);
  assert.equal(arrival(firstLetter + 12).greeting, 1);
});

test('你好，rests for three quarters of a second before the self-introduction', () => {
  const opening = Array.from({ length: sydneyStart - firstLetter }, (_, i) =>
    greetingAt(firstLetter + i),
  );
  assert.deepEqual(opening, [
    ...Array(14).fill('你'),
    ...Array(10).fill('你好'),
    ...Array(45).fill('你好，'),
    ...Array(13).fill('你好，我'),
    ...Array(11).fill('你好，我是'),
  ]);
});

test('the greeting edge follows each burst and closes back to the prefix on deletion', () => {
  // Count character advances here. The browser measures the actual glyphs.
  const length = (frame) =>
    greetingAt(frame).length +
    greetingTailAt(frame).reduce(
      (sum, { text, fraction }) => sum + text.length * fraction,
      0,
    );
  assert.deepEqual(greetingTailAt(firstLetter + 40), []);
  assert.equal(length(firstLetter + 40), '你好，'.length);
  assert.equal(length(prefixReady), '你好，我是'.length);
  for (let f = sydneyStart - 4; f <= sydney; f++) {
    assert.ok(length(f) > length(f - 1));
  }
  for (let f = sydney; f < correction; f++) {
    assert.deepEqual(greetingTailAt(f), []);
  }
  for (let f = correction; f <= withdrawn + 4; f++) {
    assert.ok(length(f) <= length(f - 1));
    assert.ok(length(f) >= greetingAt(f).length);
  }
  assert.equal(length(withdrawn + 4), length(prefixReady));
  for (let f = firstBing - 5; f <= ellipsisFull; f++) {
    assert.ok(length(f) >= length(f - 1));
  }
  assert.deepEqual(greetingTailAt(end), []);
});

test('Sydney streams naturally, withdraws letter-by-letter with acceleration, then types 必应……', () => {
  assert.deepEqual(
    [
      prefixReady,
      sydneyStart,
      sydney,
      correction,
      withdrawn,
      firstBing,
      fullBing,
      ellipsisHalf,
      ellipsisFull,
      end,
    ],
    [936, 947, 952, 994, 1010, 1024, 1032, 1044, 1052, 1063],
  );
  assert.deepEqual([end + 1, end - 447 + 1], [1064, 617]);
  const lines = Array.from({ length: end + 1 }, (_, f) => greetingAt(f));
  assert.ok(lines.slice(0, firstLetter).every((line) => line === ''));
  assert.deepEqual(lines.slice(sydneyStart), [
    ...Array(5).fill('你好，我是 Syd'),
    ...Array(42).fill('你好，我是 Sydney'),
    ...Array(5).fill('你好，我是 Sydne'),
    ...Array(4).fill('你好，我是 Sydn'),
    ...Array(3).fill('你好，我是 Syd'),
    ...Array(2).fill('你好，我是 Sy'),
    ...Array(2).fill('你好，我是 S'),
    ...Array(14).fill('你好，我是'),
    ...Array(8).fill('你好，我是必'),
    ...Array(12).fill('你好，我是必应'),
    ...Array(8).fill('你好，我是必应…'),
    ...Array(12).fill('你好，我是必应……'),
  ]);
  for (let f = prefixReady; f <= end; f++) {
    assert.equal(arrival(f).greeting, 1);
    assert.deepEqual(arrival(f).paint, arrival(displayed).paint);
  }
  assert.equal(arrival(end).shade, 0);
});
