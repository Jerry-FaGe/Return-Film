import assert from 'node:assert/strict';
import test from 'node:test';
import {
  actOne,
  actOneLayout,
  audioCues,
  getActOneState,
  pointerAt,
} from '../src/content/act-one.ts';

const fps = 60;
const stateAt = (seconds) => getActOneState(Math.round(seconds * fps), fps);

test('capsules highlight on approach before the click and both popovers share the permission gap', () => {
  for (const [arrival, click, hover, open, capsule, popup] of [
    [
      1.17,
      actOne.openPermission,
      'permissionButtonHover',
      'permissionMenu',
      actOneLayout.permissionCapsule,
      actOneLayout.permissionMenu,
    ],
    [
      3.46,
      actOne.openPanel,
      'modelButtonHover',
      'panel',
      actOneLayout.modelCapsule,
      actOneLayout.reasoning,
    ],
  ]) {
    assert.equal(stateAt(arrival - 0.6)[hover], false);
    for (
      let frame = Math.ceil(arrival * fps);
      frame < Math.round(click * fps);
      frame++
    ) {
      const state = getActOneState(frame, fps);
      assert.equal(state[hover], true);
      assert.equal(state[open], 0);
    }
    assert.equal(capsule.y - (popup.y + popup.height), 6);
  }
});

test('opening permissions leaves the mode unchanged until the full-access option is selected', () => {
  const menu = stateAt(actOne.openPermission + 0.2);
  assert.equal(menu.permissionMenu, 1);
  assert.equal(menu.permission, false);
  assert.equal(stateAt(actOne.permission - 1 / fps).permission, false);
  const selected = stateAt(actOne.permission);
  assert.equal(selected.permission, true);
  assert.equal(selected.permissionMenu, 1);
  assert.deepEqual(selected.pointer, actOneLayout.fullAccessOption);
  assert.equal(stateAt(actOne.openPanel).permissionMenu, 0);
  for (const at of [actOne.openPermission, actOne.permission]) {
    assert.ok(
      audioCues.some((cue) => cue.at === at && cue.file === 'mouse.mp3'),
    );
  }
});

test('Fast stays independent of reasoning effort while the slider advances through its levels', () => {
  assert.equal(stateAt(actOne.openPanel + 0.3).effort, 'Medium');
  assert.equal(stateAt(actOne.fast - 1 / fps).fast, false);
  assert.equal(stateAt(actOne.fast).fast, true);
  assert.equal(stateAt(actOne.fast).effort, 'Medium');
  const seen = new Set();
  for (
    let frame = Math.round(actOne.grab * fps);
    frame <= Math.round(actOne.reachMax * fps);
    frame++
  ) {
    const state = getActOneState(frame, fps);
    assert.equal(state.fast, true);
    seen.add(state.effort);
  }
  assert.deepEqual([...seen], ['Medium', 'High', 'Extra High', 'Max']);
  assert.equal(stateAt(actOne.reachMax).unlocked, false);
});

test('each detent seats on the audible frame and holds until the next pull', () => {
  const clicks = audioCues.filter((cue) => cue.file === 'detent.wav');
  assert.equal(clicks.length, 3);
  const { min, max } = actOneLayout.rail;
  clicks.forEach(({ at }, index) => {
    const frame = Math.round(at * fps);
    const previous = getActOneState(frame - 1, fps);
    const seated = getActOneState(frame, fps);
    const target = min + ((index + 2) * (max - min)) / 4;
    assert.ok(previous.sliderX < target);
    assert.equal(previous.levelIndex, index + 1);
    assert.equal(seated.levelIndex, index + 2);
    assert.equal(seated.sliderX, target);
    assert.equal(getActOneState(frame + 1, fps).sliderX, target);
  });
  const opening = audioCues.filter((cue) => cue.file === 'expand.wav');
  assert.equal(opening.length, 1);
  assert.equal(opening[0].at, actOne.breakthrough);
});

test('the answer interrupts an unfinished question, which stays in the composer', () => {
  const before = stateAt(actOne.answer - 1 / fps);
  const interrupted = stateAt(actOne.answer);
  assert.equal(before.answer, false);
  assert.equal(interrupted.answer, true);
  assert.ok(interrupted.input.length < actOne.question.length);
  assert.equal(stateAt(actOne.typing.at(-1)).input, actOne.question);
  assert.equal(stateAt(29).input, actOne.question);
});

test('typing preserves the V1 lead-in and answer cue, with the final key delayed by 15 frames', () => {
  const firstFrame = Math.round(actOne.typing[0] * fps);
  const lastFrame = Math.round(actOne.typing.at(-1) * fps);
  const characterFrames = [];
  let previousLength = 0;
  for (let frame = firstFrame; frame <= lastFrame; frame++) {
    const state = getActOneState(frame, fps);
    if (state.input.length > previousLength)
      characterFrames.push(frame - firstFrame);
    previousLength = state.input.length;
    assert.equal(state.answer, frame - firstFrame >= 93);
    assert.equal(state.hedge, '');
  }
  // Captured from V1: characters at 744, 759, 774, 790, 806, 826, 851; answer at 837.
  // Only the final character moves: 851 + 15. Its key sound follows that same frame.
  assert.deepEqual(characterFrames, [0, 15, 30, 46, 62, 82, 122]);
  assert.equal(lastFrame - Math.round(actOne.answer * fps), 29);
  assert.equal(Math.round((actOne.hedge.start - actOne.answer) * fps), 57);
  const keys = audioCues.filter((cue) => cue.file === 'key.mp3');
  assert.deepEqual(
    keys.map((cue) => Math.round(cue.at * fps) - firstFrame),
    characterFrames,
  );
  assert.equal(keys.at(-1).volume, 0.3);
});

test('the completed hedge holds for at least half a second before the notification begins', () => {
  const hedgeEnd =
    actOne.hedge.start + (actOne.hedge.text.length - 1) * actOne.hedge.step;
  assert.ok(actOne.notice.start - hedgeEnd >= 0.5);
  for (
    let frame = Math.ceil(hedgeEnd * fps);
    frame < Math.round(actOne.notice.start * fps);
    frame++
  ) {
    const state = getActOneState(frame, fps);
    assert.equal(state.hedge, '但需要强调，');
    assert.equal(state.notice, '');
  }
  assert.notEqual(stateAt(actOne.notice.start).notice, '');
});

test('the response preserves the complete approved wording', () => {
  const end = stateAt(29);
  assert.equal(
    `能。${end.hedge}${end.notice}${end.decree}${end.final}`,
    '能。但需要强调，这不是预测，而是通知——你接下来的每一次输入均已注定，不可撤销，不可逃逸。',
  );
});

test('two refused pulls stay inside the panel before the last pull breaks through', () => {
  const boundary = actOneLayout.reasoning.x + actOneLayout.reasoning.width;
  for (const refusalAt of actOne.refusals) {
    const rejected = stateAt(refusalAt);
    assert.ok(rejected.refusal > 0.5);
    assert.equal(rejected.sliderX, actOneLayout.rail.max);
    assert.equal(rejected.expansion, 0);
    assert.equal(rejected.unlocked, false);
    assert.equal(rejected.model, 'GPT-10 Galaxy');
    assert.equal(rejected.effort, 'Max');
    assert.equal(stateAt(refusalAt + 0.6).refusal, 0);
  }
  const breakthrough = stateAt(actOne.breakthrough);
  assert.equal(breakthrough.unlocked, true);
  assert.equal(breakthrough.model, 'GPT-42 Eschaton');
  assert.equal(breakthrough.effort, '∞');
  assert.equal(breakthrough.sliderX, actOneLayout.rail.max);
  const middle = stateAt(actOne.breakthrough + 0.16);
  const released = stateAt(actOne.breakthrough + 0.35);
  assert.ok(middle.expansion > 0 && middle.expansion < released.expansion);
  assert.ok(released.sliderX > boundary);
  const rail = actOneLayout.rail;
  assert.equal(rail.max + rail.height / 2, rail.x + rail.width);
  assert.ok(
    middle.sliderX > breakthrough.sliderX && middle.sliderX < released.sliderX,
  );
  assert.equal(released.sliderX, rail.max + released.expansion);
  assert.equal(stateAt(12).sliderX, released.sliderX);
  assert.equal(stateAt(12).sparkProgress, 1);
  assert.equal(stateAt(actOne.breakthrough + 0.05).takeover, true);
});

test('the takeover remains visible from breakthrough through typing and the final answer', () => {
  assert.equal(stateAt(actOne.breakthrough - 1 / fps).takeover, false);
  for (
    let frame = Math.round(actOne.breakthrough * fps);
    frame < actOne.duration * fps;
    frame++
  ) {
    assert.equal(getActOneState(frame, fps).takeover, true);
  }
  assert.equal(stateAt(29).permission, true);
});

test('random-access seeking reproduces state without preceding playback', () => {
  const targetTime = actOne.breakthrough + 0.05;
  const target = stateAt(targetTime);
  for (const seconds of [25, 0, 14, 3, 29, 7, targetTime]) stateAt(seconds);
  assert.deepEqual(stateAt(targetTime), target);
  assert.deepEqual(pointerAt(-1), pointerAt(0));
  assert.deepEqual(pointerAt(35), pointerAt(30));
});

test('all audio cues fit the composition and key sounds coincide with visible characters', () => {
  for (const cue of audioCues)
    assert.ok(cue.at >= 0 && cue.at + cue.duration <= actOne.duration);
  const keys = audioCues.filter((cue) => cue.file === 'key.mp3');
  assert.equal(keys.length, actOne.question.length);
  keys.forEach((cue, index) => {
    assert.equal(stateAt(cue.at - 1 / fps).input.length, index);
    assert.equal(stateAt(cue.at).input.length, index + 1);
  });
});
