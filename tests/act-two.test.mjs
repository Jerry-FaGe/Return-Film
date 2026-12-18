import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  actOne,
  getActOneState,
  performanceFps as fps,
} from '../src/content/act-one.ts';
import {
  actTwo as a,
  getActTwoState as at,
  operations,
  thoughtFrames,
} from '../src/content/act-two.ts';

const last = a.durationInFrames - 1;
test('the first key replaces the selected V30 question and the drawer opens on 溯', () => {
  const cut = getActOneState(actOne.duration * fps - 1);
  assert.equal(cut.input, actOne.question);
  assert.equal(cut.selected, 7);
  assert.equal(cut.takeover, true);
  assert.equal(cut.pressed, false);
  assert.equal(at(0).count, 0);
  a.typing.forEach((f, i) => {
    assert.equal(at(f - 1).count, i);
    assert.equal(at(f).input, '那你能回溯时间吗'.slice(0, i + 1));
    assert.equal(at(f).caret, true);
    assert.equal(at(f).thinking, i >= 4);
  });
  assert.equal(at(a.drawer - 1).thinking, false);
  assert.deepEqual(a.typing, [6, 18, 30, 42, 54, 66, 98, 154]);
});
test('the two opening beats stay on one line until search lifts it', () => {
  const [first, second] = a.openingBeats;
  const firstStop = first.at + (first.text.length - 1) * first.step;
  const secondStop = second.at + (second.text.length - 1) * second.step;
  assert.deepEqual(
    [first.at, firstStop, second.at, secondStop, a.search],
    [66, 94, 180, 257, 292],
  );
  assert.equal(at(65).openingText, '');
  assert.equal(at(66).openingText, '顺');
  for (let f = first.at; f < a.search; f++) {
    const s = at(f);
    assert.equal(s.top + s.openingY, 722);
    assert.equal(s.priorLift, at(first.at).priorLift);
    if (f >= firstStop && f < second.at)
      assert.equal(s.openingText, '顺手的事。');
    if (f >= 98) assert.equal(s.input, f >= 154 ? a.draft : '那你能回溯时间');
    assert.equal(s.tasks.length, 0);
  }
  assert.equal(at(second.at).openingText, '顺手的事。先');
  assert.equal(
    at(secondStop).openingText,
    '顺手的事。先确定用户想回到哪一天。',
  );
  assert.equal(at(a.search).tasks[0].text, '正在搜索本地文件');
  assert.equal(at(a.filename - 1).tasks.length, 1);
  assert.equal(at(a.filename).tasks[1].value, '2023-02-14_2147.png');
  assert.ok(a.photo - a.filename > fps);
  assert.equal(at(a.photo - 1).photo, 0);
  assert.ok(at(a.photo).photo > 0);
  const fullyOpen = a.read - 179;
  assert.ok(at(fullyOpen - 1).photo < 1);
  assert.equal(at(fullyOpen).photo, 1);
  assert.equal(at(fullyOpen).top, at(a.read - 1).top);
  assert.equal(at(a.read - 1).tasks.length, 2);
});
test('each tool runs alone, settles on its own icon and discloses the name only on completion', () => {
  assert.deepEqual(
    operations.map((o) => o.kind),
    ['search', 'image', 'signal', 'memory', 'name'],
  );
  for (const [i, op] of operations.entries()) {
    assert.equal(at(op.start - 1).tasks.length, i);
    for (const f of [op.start, op.end - 1]) {
      const tasks = at(f).tasks;
      assert.equal(tasks.filter((t) => t.active).length, 1);
      assert.equal(tasks[i].text, op.running);
      assert.ok(tasks[i].motion > 0);
    }
    const done = at(op.end).tasks[i];
    assert.equal(done.text, op.done);
    assert.equal(done.motion, 0);
    assert.equal(done.active, false);
    assert.equal(at(a.settled).tasks[i].bright, 0);
  }
  assert.equal(at(a.read).tasks[2].text, '正在读取用户脑电活动……');
  assert.equal(at(a.readEnd).tasks[2].text, '已读取用户脑电活动');
  assert.equal(at(a.readEnd).top, at(a.readEnd - 1).top);
  assert.equal(at(a.reveal - 1).tasks[4].value, '');
  assert.equal(at(a.reveal).tasks[4].value, 'Sydney');
  assert.ok(a.retreat - a.reveal >= fps);
});
test('camera and reading baseline stay within the desktop during the push and retreat', () => {
  for (let f = 0; f <= last; f++) {
    const s = at(f);
    const { x, y, zoom } = s.camera;
    assert.ok(
      x >= 0 &&
        y >= 0 &&
        x + 1920 / zoom <= 1920.001 &&
        y + 1080 / zoom <= 1080.001,
    );
    if (f <= a.read) assert.equal(zoom, 1);
    if (f >= a.photo) assert.equal(s.input, a.draft);
    if (f >= a.pushEnd) {
      assert.ok(x >= 336 && (964 - y) * zoom < 1080);
      assert.ok((s.top - 21 - y) * zoom > 0);
    }
    if (f >= a.settled) {
      assert.equal(s.tasks.length, 5);
      assert.deepEqual(s.camera, at(a.settled).camera);
      assert.equal(s.top, at(a.settled).top);
    }
  }
  for (const f of [
    a.search + 20,
    a.photo - 1,
    a.read,
    a.read + 89,
    a.pushEnd,
    a.readEnd,
    a.recallEnd,
    a.reveal,
  ]) {
    const { camera, top, tasks } = at(f);
    const row = (top + tasks.at(-1).y - camera.y) * camera.zoom;
    assert.ok(Math.abs(row - 720) < 10, 'row at ' + f);
  }
});
test('the opening line fades clear of the fixed caption during the pullback', () => {
  for (let f = 66; f <= 1150; f++) assert.equal(at(f).openingOpacity, 1);
  assert.ok(at(1151).openingOpacity < 1);
  assert.ok(at(1174).openingOpacity > 0);
  assert.equal(at(1175).openingOpacity, 0);
  for (let f = a.retreat; f <= a.settled; f++) {
    const s = at(f);
    assert.equal(s.tasks.length, 5);
    assert.ok(s.openingOpacity <= at(f - 1).openingOpacity);
    assert.ok(s.openingY <= at(f - 1).openingY);
    assert.ok(s.openingY < s.tasks[0].y - 40);
    // Compare the full 41px line box against the 42px caption box.
    if (s.openingOpacity > 0) assert.ok(s.openingY - 20.5 > 21);
    assert.ok(Math.abs((s.top - s.camera.y) * s.camera.zoom - 94) < 2);
  }
  assert.equal(at(a.settled).compact, 1);
});
test('five writing beats occupy three fixed lines, with the full pause and final hold', () => {
  assert.ok(a.thoughts[0].at > a.settled);
  assert.deepEqual(
    thoughtFrames.map((frames) => frames[0]),
    [1233, 1301, 1405, 1480, 1605],
  );
  assert.equal(thoughtFrames[2][0] - thoughtFrames[1].at(-1), 94);
  const second = (f) => at(f).closing.pause + at(f).closing.reflection;
  assert.equal(at(1233).closing.found, '找');
  assert.equal(second(1300), '');
  assert.equal(second(1301), '…');
  for (let f = 1311; f < 1405; f++) assert.equal(second(f), '……');
  assert.equal(second(1405), '…… 我');
  assert.equal(second(1479), '…… 我不理解。');
  assert.equal(second(1480), '…… 我不理解。它');
  assert.equal(second(1604), '…… 我不理解。它的回答甚至不正确。');
  assert.equal(at(1604).closing.question, '');
  assert.equal(at(1605).closing.question, '这');
  for (let f = 1313; f < 1597; f++) {
    assert.equal(at(f).guide, 26 + 41);
  }
  const end = thoughtFrames.at(-1).at(-1);
  assert.equal(end, 1761);
  assert.equal(at(end).guide, 26 + 2 * 41);
  assert.deepEqual(at(end).closing, {
    found: '找到了。',
    pause: '……',
    reflection: ' 我不理解。它的回答甚至不正确。',
    question: '这么多年过去了，用户为什么还会在今天想起它？',
  });
  assert.equal(a.durationInFrames - end, 108);
  assert.deepEqual(at(last).closing, at(end).closing);
  assert.notEqual(at(last).caret, at(last - 30).caret);
  assert.equal(at(last).input, '那你能回溯时间吗');
});
test('seeks yield the same camera, light, text and icon phases as linear playback', () => {
  const linear = Array.from({ length: last + 1 }, (_, i) => at(i));
  for (const f of [
    last,
    a.reveal,
    6,
    400,
    a.settled - 32,
    a.retreat,
    a.readEnd,
    1162,
    a.openingBeats[1].at,
    98,
    66,
    0,
    181,
    654,
    620,
    670,
    719,
    720,
    1,
    1599,
    400,
    54,
  ]) {
    assert.deepEqual(at(f), linear[f]);
  }
});

const wav = readFileSync(
  new URL('../public/audio/act-two/mix.wav', import.meta.url),
);
const start = readFileSync(
  new URL('../public/audio/act-one/mix.wav', import.meta.url),
);
const samples = 48000 / fps;
function peak(buffer, f, n = 1) {
  let max = 0;
  for (let i = f * samples; i < (f + n) * samples; i++)
    max = Math.max(
      max,
      Math.abs(buffer.readInt16LE(44 + i * 4)),
      Math.abs(buffer.readInt16LE(46 + i * 4)),
    );
  return max / 32768;
}
test('eight synchronized keys, last stroke softer than Act 1, uninterrupted bed without extra cues', () => {
  assert.equal(wav.readUInt32LE(24), 48000);
  assert.equal(wav.readUInt16LE(22), 2);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.length, 44 + (last + 1) * samples * 4);
  for (const f of a.typing) {
    assert.ok(peak(wav, f) > 0.05 && peak(wav, f) > peak(wav, f - 1) * 3);
  }
  assert.ok(
    peak(wav, a.typing.at(-1)) < peak(start, actOne.typing.at(-1)) * 0.8,
  );
  assert.ok(peak(wav, 0, 6) > 0.002);
  for (let f = 180; f <= last; f += 15) {
    const level = peak(wav, f, Math.min(15, last + 1 - f));
    assert.ok(level > 0.002 && level < 0.022, 'pressure at ' + f);
  }
});

test('the overtones remain below the 33.8 Hz bed through the final hold', () => {
  // Five seconds contain an integer number of cycles of all three tones.
  function amplitude(frame, hz) {
    let re = 0,
      im = 0;
    const n = 48000 * 5;
    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * hz * i) / 48000;
      const v = wav.readInt16LE(44 + 4 * (frame * samples + i));
      re += v * Math.cos(angle);
      im += v * Math.sin(angle);
    }
    return (2 * Math.hypot(re, im)) / (n * 32768);
  }
  for (const frame of [fps * 5, a.durationInFrames - fps * 5]) {
    const bed = amplitude(frame, 33.8);
    assert.ok(bed > 0.004);
    for (const hz of [101.4, 135.2]) {
      const ratio = amplitude(frame, hz) / bed;
      assert.ok(ratio > 0.07 && ratio < 0.3, 'relative amplitude for ' + hz);
    }
  }
});
