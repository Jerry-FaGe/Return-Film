import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  actOne as a,
  actOneLayout as layout,
  getActOneState as at,
  performanceFps as fps,
  pointerAt,
  presses,
} from '../src/content/act-one.ts';

const last = a.duration * fps - 1;
const { rail } = layout;

test('permission keeps its hover feedback and both popovers keep a 12 px gap', () => {
  assert.equal(at(a.openPermission - 55).permissionButtonHover, false);
  assert.equal(at(a.openPermission - 5).permissionButtonHover, true);
  assert.equal(at(a.openPermission - 1).permissionMenu, 0);
  assert.equal(at(a.openPermission + 12).permissionMenu, 1);
  assert.equal(at(a.openPermission + 40).permissionButtonHover, true);
  for (const [capsule, popup] of [
    [layout.permissionCapsule, layout.permissionMenu],
    [layout.modelCapsule, layout.reasoning],
  ]) {
    assert.equal(capsule.y - (popup.y + popup.height), 12);
  }
});

test('the model background appears on the click and clears with the panel', () => {
  const waiting = at(a.openPanel - 1);
  assert.deepEqual(waiting.pointer, layout.reasoningButton);
  assert.equal(waiting.panel, 0);
  assert.equal(waiting.modelButtonActive, false);
  const click = at(a.openPanel);
  assert.ok(click.pressed && click.modelButtonActive);
  assert.equal(at(a.openPanel + 12).panel, 1);
  for (let f = a.openPanel + 1; f <= a.release; f++) {
    assert.ok(at(f).modelButtonActive);
  }
  assert.ok(at(a.release + 5).modelButtonActive);
  assert.equal(at(a.release + 10).panel, 0);
  assert.equal(at(a.release + 10).modelButtonActive, false);
  assert.equal(at(a.focusInput).modelButtonActive, false);
});

test('the last line rests for 27 frames, then the actions and ring settle before the pointer returns', () => {
  for (let f = 0; f < a.replyEnd; f++) {
    const state = at(f);
    assert.equal(state.contextPercent, 0);
    assert.equal(state.replyControls, 0);
  }
  const fadeStart = a.replyEnd + 27;
  const fadeEnd = fadeStart + 14;
  assert.equal(fadeStart, 1489);
  const still = at(a.replyEnd);
  for (let f = a.replyEnd; f <= fadeStart; f++) {
    const s = at(f);
    assert.equal(s.answer, a.response);
    assert.equal(s.lineLift, 0);
    assert.equal(s.contextPercent, 1);
    assert.equal(s.replyControls, 0);
    assert.deepEqual(s.camera, still.camera);
  }
  for (let f = fadeStart + 1; f <= fadeEnd; f++) {
    assert.ok(at(f).replyControls > at(f - 1).replyControls);
  }
  assert.equal(at(fadeStart + 7).replyControls, 0.5);
  assert.equal(fadeEnd, 1503);
  for (let f = a.replyEnd; f <= 1518; f++) {
    assert.deepEqual(at(f).pointer, still.pointer);
    if (f >= fadeEnd) assert.equal(at(f).replyControls, 1);
  }
  assert.notDeepEqual(at(1519).pointer, still.pointer);
  assert.equal(at(last).contextPercent, 1);
  assert.equal(at(last).replyControls, 1);
});

test('the pointer goes straight to full access without hovering either upper row', () => {
  let previous = layout.permissionButton;
  assert.deepEqual(at(a.openPermission).pointer, previous);
  for (let f = a.openPermission; f < a.permission; f++) {
    const s = at(f);
    assert.equal(s.permission, false);
    assert.ok(s.option === -1 || s.option === 2);
    assert.ok(s.pointer.x >= previous.x && s.pointer.y <= previous.y);
    previous = s.pointer;
  }
  assert.deepEqual(at(a.openPermission + 10).pointer, layout.permissionButton);
  assert.deepEqual(at(a.permission - 30).pointer, layout.fullAccessOption);
  const chosen = at(a.permission);
  assert.deepEqual(chosen.pointer, layout.fullAccessOption);
  assert.equal(chosen.permissionMenu, 1);
  assert.equal(chosen.option, 2);
  assert.equal(chosen.permission, true);
  assert.equal(at(a.openPanel).permissionMenu, 0);
});

test('Fast toggles independently, and each named stop is seated for the click', () => {
  assert.equal(at(a.fast - 1).fast, false);
  assert.equal(at(a.fast).fast, true);
  assert.equal(at(a.fast).effort, 'Medium');
  assert.deepEqual(at(a.fast).pointer, layout.fastButton);
  assert.equal(at(a.grab).sliderX, rail.min + rail.step);
  a.detents.forEach((frame, i) => {
    const target = rail.min + (i + 2) * rail.step;
    assert.ok(at(frame - 1).sliderX < target);
    assert.equal(at(frame - 1).levelIndex, i + 1);
    for (const f of [frame, frame + 1]) {
      assert.equal(at(f).effort, ['High', 'Extra High', 'Max'][i]);
      assert.equal(at(f).fast, true);
      assert.equal(at(f).sliderX, target);
    }
  });
});

test('two recoils leave the thumb at Max, then the rail extends underneath the pointer', () => {
  for (const hit of a.refusals) {
    assert.ok(at(hit).pointer.x > rail.max);
    assert.ok(at(hit).shake < 0);
    assert.equal(at(hit + 20).shake, 0);
  }
  for (let f = a.detents[2]; f < a.breakthrough; f++) {
    const s = at(f);
    assert.equal(s.sliderX, rail.max);
    assert.equal(s.expansion, 0);
    assert.equal(s.effort, 'Max');
    assert.equal(s.model, 'GPT-10 Galaxy');
  }
  const start = at(a.breakthrough);
  assert.equal(start.shake, 0);
  assert.equal(start.sliderX, rail.max);
  assert.equal(start.sparkProgress, 0);
  const end = at(a.release);
  assert.equal(end.sliderX, rail.max + layout.extension);
  assert.equal(end.pointer.x, end.sliderX);
  assert.equal(end.sparkProgress, 1);
  assert.equal(end.colorMix, 1);
  assert.ok(at(a.breakthrough + 8).sliderX > rail.max);
  assert.ok(at(a.breakthrough + 8).sliderX < end.sliderX);
  for (let f = a.breakthrough; f <= a.release; f++) {
    const s = at(f);
    assert.equal(s.model, 'GPT-42 Eschaton');
    assert.equal(s.effort, '∞');
    assert.equal(s.sliderX, rail.max + s.expansion);
    assert.ok(
      (layout.reasoning.x + layout.reasoning.width + s.expansion - s.camera.x) *
        s.camera.zoom <
        1920,
    );
  }
});

test('permission changes only after release, panel dismissal and the pan back to the draft', () => {
  assert.equal(at(a.release).panel, 1);
  assert.equal(at(a.release).pressed, false);
  for (let f = a.breakthrough; f < a.takeover; f++) {
    assert.equal(at(f).permission, true);
    assert.equal(at(f).takeover, false);
    assert.equal(at(f).glitchShift, 0);
  }
  const change = at(a.takeover);
  assert.equal(change.panel, 0);
  assert.equal(change.textPointer, true);
  assert.deepEqual(change.pointer, layout.input);
  assert.ok(change.camera.x < at(a.release).camera.x);
  assert.equal(a.focusInput - a.takeover, fps / 2);
  assert.notEqual(change.glitchShift, 0);
  assert.notEqual(at(a.takeover + 21).glitchShift, 0);
  for (let f = a.takeover; f <= last; f++) {
    assert.ok(at(f).takeover);
    if (f >= a.takeover + 22) assert.equal(at(f).glitchShift, 0);
  }
});

test('the answer arrives 29 frames early without moving any other part of the shot', () => {
  const first = a.typing[0];
  const strokes = [];
  const camera = at(a.takeover).camera;
  assert.ok(camera.zoom >= 1.15 && camera.zoom <= 1.5);
  for (let f = first; f <= a.typing.at(-1); f++) {
    const s = at(f);
    if (s.input !== at(f - 1).input) strokes.push(f - first);
    assert.deepEqual(s.camera, camera);
    assert.equal(s.title, 0);
    assert.equal(s.answer, f - first >= 93 ? '能。' : '');
    assert.equal(s.complete, false);
    if (f >= a.answer && f < a.typing.at(-1)) {
      assert.equal(s.input, '你能预测未来');
      assert.equal(s.caret, true);
      assert.deepEqual(s.pointer, at(a.answer).pointer);
    }
  }
  assert.deepEqual(strokes, [0, 15, 30, 46, 62, 82, 122]);
  assert.equal(a.typing.at(-1) - a.answer, 29);
  assert.equal(at(a.typing.at(-1)).input, '你能预测未来吗');
  assert.equal(at(a.typing[1]).welcome, 0);
  assert.equal(at(a.replyEnd).title, 1);
  assert.equal(at(a.replyEnd).camera.zoom, 1);
});

test('the pullback starts between 吗 and 但 and eases to a stop before the second line', () => {
  const near = at(a.typing.at(-1)).camera;
  const wide = { x: 0, y: 0, zoom: 1 };
  assert.deepEqual(at(1068).camera, near);
  assert.ok(at(1069).camera.zoom < near.zoom);
  assert.equal(at(1088).answer, '能。');
  assert.equal(at(1089).answer, '能。但');
  assert.ok(at(1089).camera.zoom > near.zoom - 0.015);
  const screenX = ({ x, zoom }) => (layout.composer.x + 34 - x) * zoom;
  let previous = near;
  for (let f = 1069; f <= 1256; f++) {
    const camera = at(f).camera;
    assert.ok(camera.zoom < previous.zoom);
    assert.ok(previous.zoom - camera.zoom < 0.00245);
    assert.ok(Math.abs(screenX(camera) - screenX(previous)) < 2);
    previous = camera;
  }
  assert.ok(at(1264).answer.endsWith('权限。该'));
  for (let f = 1256; f <= last; f++) assert.deepEqual(at(f).camera, wide);
});

test('the explanation advances every seven frames with 23 frames from 正 to 实', () => {
  const reply =
    '能。但需要强调，预测未来本身并不需要「完全访问」权限。该权限仅用于在预测结果与实际情况不符时，修正实际情况。';
  assert.equal(at(last).answer, reply);
  assert.ok(at(1411).answer.endsWith('修正'));
  assert.equal(at(1433).answer, at(1411).answer);
  assert.ok(at(1434).answer.endsWith('修正实'));
  assert.equal(a.replyEnd, 1462);
  let previous;
  for (let f = a.typing.at(-1); f <= a.replyEnd; f++) {
    const s = at(f);
    assert.ok(reply.startsWith(s.answer));
    assert.equal(s.input, a.question);
    assert.equal(s.complete, f === a.replyEnd);
    if (s.answer === at(f - 1).answer) continue;
    if (previous !== undefined)
      assert.equal(f - previous, at(previous).answer.endsWith('修正') ? 23 : 7);
    previous = f;
  }
  assert.equal(previous, a.replyEnd);
});

test('the pointer selects from 吗 to 你 and leaves all seven characters highlighted', () => {
  assert.ok(a.select > a.replyEnd);
  const seen = new Set();
  for (let f = a.select; f < a.mouseUp; f++) {
    const s = at(f);
    assert.ok(s.pressed && s.textPointer);
    assert.equal(s.caret, false);
    assert.ok(s.pointer.x <= at(f - 1).pointer.x);
    assert.ok(s.selected >= at(f - 1).selected);
    seen.add(s.selected);
  }
  assert.deepEqual([...seen], [0, 1, 2, 3, 4, 5, 6, 7]);
  for (let f = a.mouseUp; f <= last; f++) {
    assert.equal(at(f).pressed, false);
    assert.equal(at(f).selected, 7);
    assert.equal(at(f).input, a.question);
    assert.equal(at(f).answer, a.response);
  }
  assert.ok(last - a.mouseUp >= fps);
});

test('out-of-order seeks reproduce motion, text and camera without playback history', () => {
  const frames = [
    a.refusals[1] + 1,
    a.breakthrough - 2,
    a.breakthrough + 7,
    a.takeover + 5,
    a.answer,
    a.select + 36,
    last,
  ];
  const original = frames.map((f) => at(f));
  for (const f of [0, last, 1250, 40, 667, 0]) at(f);
  for (const i of [6, 1, 3, 5, 2, 4, 0])
    assert.deepEqual(at(frames[i]), original[i]);
  assert.deepEqual(pointerAt(-1), pointerAt(0));
  assert.deepEqual(pointerAt(last + 10), pointerAt(last));
});

// Check the actual PCM used by Studio as well as the frame data.
const wav = readFileSync(
  new URL('../public/audio/act-one/mix.wav', import.meta.url),
);
const samplesPerFrame = 48000 / fps;
function peak(f, frames = 1) {
  let value = 0;
  for (let i = f * samplesPerFrame; i < (f + frames) * samplesPerFrame; i++) {
    value = Math.max(
      value,
      Math.abs(wav.readInt16LE(44 + 4 * i)),
      Math.abs(wav.readInt16LE(46 + 4 * i)),
    );
  }
  return value / 32768;
}
test('the stereo mix keeps each click and key on its frame, with a softer final stroke', () => {
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.readUInt16LE(22), 2);
  assert.equal(wav.readUInt32LE(24), 48000);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.length, 44 + 4 * 48000 * a.duration);
  for (const f of [
    ...presses.flat(),
    ...a.detents,
    ...a.refusals,
    a.breakthrough,
    ...a.typing,
  ]) {
    assert.ok(
      peak(f) > 0.065 && peak(f) > peak(f - 1) * 2,
      'transient at frame ' + f,
    );
  }
  const soft = peak(a.typing.at(-1));
  for (const f of a.typing.slice(0, -1)) assert.ok(peak(f) > 3 * soft);
  assert.ok(peak(a.answer, 29) < soft * 0.2);
});
test('the three 65 ms slider contacts grow slightly in force and stay below the old pips', () => {
  let previous = 0;
  const count = Math.round(48000 * 0.065);
  for (const f of a.detents) {
    const start = 44 + 4 * f * samplesPerFrame;
    let energy = 0;
    for (let i = 0; i < 2 * count; i++)
      energy += (wav.readInt16LE(start + i * 2) / 32768) ** 2;
    const rms = Math.sqrt(energy / (2 * count));
    assert.ok(rms > 0.015 && rms < 0.025 && rms > previous);
    previous = rms;
  }
});
test('room tone and the pressure bed continue through the quiet reading and final selection', () => {
  for (let f = 0; f <= last; f += fps / 4)
    assert.ok(peak(f, fps / 4) > 0.001, 'room or pressure at frame ' + f);
  assert.ok(peak(a.replyEnd, 60) < 0.025);
});
