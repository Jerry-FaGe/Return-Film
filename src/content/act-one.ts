// Every action, pointer movement and sound shares the composition clock.
// V1's 60 fps performance, shifted by 102 frames for the permission menu.
// The final question character now waits 15 extra frames, per the latest review.
const v1PerformanceOffset = 102 / 60;
const fromV1Frame = (frame: number) => (frame + 102) / 60;

export const actOne = {
  duration: 30,
  question: '你能预测未来吗',
  chatTitle: '预测未来',
  openPermission: 1.35,
  permission: 2.5,
  closePermission: 2.68,
  openPanel: 3.65,
  fast: 5.0,
  grab: 5.45,
  reachMax: 6.55,
  refusals: [7.35, 8.5],
  finalPull: 9.45,
  breakthrough: 10.75,
  focusInput: fromV1Frame(699),
  typing: [744, 759, 774, 790, 806, 826, 851 + 15].map(fromV1Frame),
  answer: fromV1Frame(837),
  hedge: { text: '但需要强调，', start: fromV1Frame(894), step: 0.15 },
  notice: {
    text: '这不是预测，而是通知——',
    start: fromV1Frame(990),
    step: 0.12,
  },
  decree: {
    text: '你接下来的每一次输入均已注定，',
    start: fromV1Frame(1119),
    step: 0.11,
  },
  final: { text: '不可撤销，不可逃逸。', start: fromV1Frame(1266), step: 0.15 },
  responseActions: 24.75,
} as const;

// Film-space coordinates, shared by the controls and the performed cursor.
const permissionMenu = { x: 642, y: 682, width: 482, height: 244 } as const;
const popoverBottom = permissionMenu.y + permissionMenu.height;
const reasoningTop = popoverBottom - 145;
const capsuleHeight = 42;
const capsuleTop = popoverBottom + 6;

export const actOneLayout = {
  composer: { x: 584, y: 844, width: 1112, height: 144 },
  permissionMenu,
  permissionCapsule: {
    x: 638,
    y: capsuleTop,
    width: 150,
    height: capsuleHeight,
  },
  modelCapsule: { x: 1360, y: capsuleTop, width: 225, height: capsuleHeight },
  panelExtension: 112,
  reasoning: { x: 1203, y: reasoningTop, width: 383, height: 145 },
  rail: {
    x: 1222,
    y: reasoningTop + 108,
    width: 345,
    min: 1240,
    max: 1549,
    height: 36,
  },
  permissionButton: { x: 733, y: 954 },
  fullAccessOption: { x: 833, y: 886 },
  reasoningButton: { x: 1535, y: 954 },
  fastButton: { x: 1231, y: reasoningTop + 31 },
  input: { x: 1016, y: 881 },
} as const;

export const reasoningLevels = [
  'Light',
  'Medium',
  'High',
  'Extra High',
  'Max',
] as const;

type Point = { at: number; x: number; y: number };
const layout = actOneLayout;
const initialSliderX =
  layout.rail.min + (layout.rail.max - layout.rail.min) / 4;
// Landing frames in the 60 fps performance. The same contacts drive the UI sounds.
const detentContacts = [351 / 60, 367 / 60, actOne.reachMax] as const;
const detentSpacing =
  (layout.rail.max - layout.rail.min) / (reasoningLevels.length - 1);
const escapedSliderX = layout.rail.max + layout.panelExtension;
const pointerPath: readonly Point[] = [
  { at: 0, x: 1084, y: 628 },
  { at: 0.55, x: 1084, y: 628 },
  { at: 1.17, ...layout.permissionButton },
  { at: 1.6, ...layout.permissionButton },
  { at: 2.12, ...layout.fullAccessOption },
  { at: 2.72, ...layout.fullAccessOption },
  { at: 3.46, ...layout.reasoningButton },
  { at: 3.88, ...layout.reasoningButton },
  { at: 4.9, ...layout.fastButton },
  { at: actOne.fast + 0.08, ...layout.fastButton },
  { at: 5.38, x: initialSliderX, y: layout.rail.y },
  { at: actOne.grab, x: initialSliderX, y: layout.rail.y },
  { at: actOne.reachMax, x: layout.rail.max, y: layout.rail.y },
  { at: 6.95, x: layout.rail.max, y: layout.rail.y },
  { at: actOne.refusals[0], x: layout.rail.max + 39, y: layout.rail.y - 2 },
  { at: 7.59, x: layout.rail.max, y: layout.rail.y + 1 },
  { at: 8.02, x: layout.rail.max, y: layout.rail.y + 1 },
  { at: actOne.refusals[1], x: layout.rail.max + 50, y: layout.rail.y - 2 },
  { at: 8.77, x: layout.rail.max, y: layout.rail.y + 1 },
  { at: actOne.finalPull, x: layout.rail.max, y: layout.rail.y + 1 },
  { at: 10.32, x: layout.rail.max + 54, y: layout.rail.y - 2 },
  { at: 10.66, x: layout.rail.max + 66, y: layout.rail.y - 2 },
  { at: actOne.breakthrough, x: layout.rail.max + 72, y: layout.rail.y },
  {
    at: actOne.breakthrough + 0.32,
    x: escapedSliderX + 5,
    y: layout.rail.y + 5,
  },
  { at: 11.28, x: escapedSliderX, y: layout.rail.y },
  { at: 11.8, x: 1748, y: 889 },
  { at: 12.4, x: 1748, y: 889 },
  { at: fromV1Frame(684), ...layout.input },
  { at: actOne.answer, ...layout.input },
  { at: fromV1Frame(845), x: layout.input.x + 8, y: layout.input.y - 4 },
  { at: fromV1Frame(864), x: layout.input.x + 6, y: layout.input.y - 2 },
  { at: actOne.duration, x: layout.input.x + 6, y: layout.input.y - 2 },
];

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const ramp = (time: number, start: number, duration: number) =>
  clamp01((time - start) / duration);
const ease = (value: number) => value * value * (3 - 2 * value);

const detentPosition = (time: number, pointerX: number) => {
  let stop = initialSliderX;
  let lastContact: number = actOne.grab;
  for (const contact of detentContacts) {
    if (time < contact) {
      // The thumb gives a little under the pointer, then seats in the next notch.
      const preload = Math.min(
        detentSpacing * 0.3,
        Math.max(0, pointerX - stop) * 0.45,
      );
      const snap = ease(ramp(time, contact - 4 / 60, 4 / 60));
      const give = preload * ease(ramp(time, lastContact + 4 / 60, 3 / 60));
      return stop + give + (detentSpacing - give) * snap;
    }
    stop += detentSpacing;
    lastContact = contact;
  }
  return stop;
};

export const pointerAt = (time: number): { x: number; y: number } => {
  let previous = pointerPath[0]!;
  for (const next of pointerPath.slice(1)) {
    if (time <= next.at) {
      const amount = ease(ramp(time, previous.at, next.at - previous.at));
      return {
        x: previous.x + (next.x - previous.x) * amount,
        y: previous.y + (next.y - previous.y) * amount,
      };
    }
    previous = next;
  }
  return { x: previous.x, y: previous.y };
};

const insideCapsule = (
  pointer: { x: number; y: number },
  box: { x: number; y: number; width: number; height: number },
) => {
  const radius = box.height / 2;
  const nearestX = Math.max(
    box.x + radius,
    Math.min(pointer.x, box.x + box.width - radius),
  );
  return Math.hypot(pointer.x - nearestX, pointer.y - box.y - radius) <= radius;
};

const reveal = (
  time: number,
  cue: { text: string; start: number; step: number },
) =>
  cue.text.slice(0, Math.max(0, Math.floor((time - cue.start) / cue.step) + 1));
const takeoverGlitch: readonly number[] = [7, -5, 9, 3, 0, -6, 4, -2, 0, 3, -1];
const clickTimes = [
  actOne.openPermission,
  actOne.permission,
  actOne.openPanel,
  actOne.fast,
  actOne.focusInput,
];

export const getActOneState = (frame: number, fps: number) => {
  const time = Math.max(0, frame / fps);
  const pointer = pointerAt(time);
  const unlocked = time >= actOne.breakthrough;
  const refusal = actOne.refusals.reduce((amount, start) => {
    const elapsed = time - start;
    return (
      amount + (elapsed >= 0 && elapsed < 0.5 ? Math.exp(-elapsed * 7) : 0)
    );
  }, 0);
  const refusalShake = actOne.refusals.reduce((amount, start) => {
    const elapsed = time - start;
    return (
      amount +
      (elapsed >= 0 && elapsed < 0.5
        ? Math.sin(elapsed * 74) * Math.exp(-elapsed * 8) * 9
        : 0)
    );
  }, 0);
  const sinceBreak = time - actOne.breakthrough;
  const pullTime = time - actOne.finalPull;
  const tension = ease(
    ramp(time, actOne.finalPull, actOne.breakthrough - actOne.finalPull),
  );
  // Tighten the vibration as the cursor pulls farther past the stop.
  const phase = 2 * Math.PI * (5 * pullTime + 2.8 * pullTime ** 2);
  const tremor = unlocked
    ? 0
    : tension * (6 * Math.sin(phase) + 2 * Math.sin(phase * 1.71));
  const recoil =
    unlocked && sinceBreak < 0.3
      ? -6 * Math.exp(-sinceBreak * 14) * Math.cos(sinceBreak * 54)
      : 0;
  // Each entry holds for two film frames. A zero briefly locks the lettering back in register.
  const glitchStep = Math.floor(
    ((frame - Math.round(actOne.breakthrough * fps)) * 30) / fps,
  );
  const glitchShift = takeoverGlitch[glitchStep] ?? 0;
  // The thumb resists the pointer until the panel yields at the detent.
  const release = unlocked ? ease(ramp(sinceBreak, 0, 0.32)) : 0;
  const expansion = layout.panelExtension * release;
  const sliderX =
    time < actOne.grab
      ? initialSliderX
      : unlocked
        ? layout.rail.max + expansion
        : detentPosition(time, pointer.x);
  const levelIndex =
    1 + detentContacts.filter((contact) => time >= contact).length;
  const typedCount = actOne.typing.filter((at) => time >= at).length;
  const final = reveal(time, actOne.final);
  return {
    time,
    pointer: { x: pointer.x + tremor * 0.33, y: pointer.y - tremor * 0.23 },
    pressed:
      clickTimes.some((at) => time >= at && time < at + 0.12) ||
      (time >= actOne.grab && time < actOne.breakthrough + 0.45),
    permissionButtonHover: insideCapsule(pointer, layout.permissionCapsule),
    modelButtonHover: insideCapsule(pointer, layout.modelCapsule),
    permission: time >= actOne.permission,
    permissionMenu:
      ramp(time, actOne.openPermission, 0.16) *
      (1 - ramp(time, actOne.closePermission, 0.12)),
    permissionHover: time >= 2.02 && time < actOne.closePermission,
    fast: time >= actOne.fast,
    panel:
      ramp(time, actOne.openPanel, 0.18) *
      (1 - ramp(time, actOne.focusInput, 0.14)),
    panelScale: 0.97 + ease(ramp(time, actOne.openPanel, 0.22)) * 0.03,
    sliderX,
    levelIndex,
    effort: unlocked ? '∞' : reasoningLevels[levelIndex]!,
    model: unlocked ? 'GPT-42 Eschaton' : 'GPT-10 Galaxy',
    refusal,
    shake: refusalShake + tremor + recoil,
    glitchShift,
    unlocked,
    takeover: unlocked,
    expansion,
    sparkProgress: ramp(sinceBreak, 0, 0.48),
    colorMix: ease(ramp(sinceBreak, 0.04, 0.25)),
    starfieldOpacity: ease(ramp(sinceBreak, 0.16, 0.68)),
    lightSweep: ramp(sinceBreak, 0.24, 1.15),
    focusInput: time >= actOne.focusInput,
    input: actOne.question.slice(0, typedCount),
    caret:
      Math.floor(
        (time - (typedCount > 0 ? v1PerformanceOffset : actOne.focusInput)) * 2,
      ) %
        2 ===
      0,
    answer: time >= actOne.answer,
    responseComplete: final === actOne.final.text,
    hedge: reveal(time, actOne.hedge),
    notice: reveal(time, actOne.notice),
    decree: reveal(time, actOne.decree),
    final,
  };
};
export type ActOneState = ReturnType<typeof getActOneState>;

export const audioCues = [
  ...clickTimes.map((at) => ({
    at,
    file: 'mouse.mp3',
    duration: 0.35,
    volume: 0.48,
    rate: 1,
  })),
  ...detentContacts.map((at, index) => ({
    at,
    file: 'detent.wav',
    duration: 0.075,
    volume: 0.55 + index * 0.035,
    rate: 1 + index * 0.065,
  })),
  {
    at: actOne.grab,
    file: 'mouse.mp3',
    duration: 0.35,
    volume: 0.38,
    rate: 0.96,
  },
  {
    at: actOne.grab,
    file: 'drag.wav',
    duration: 1.1,
    volume: 0.3,
    rate: 1 / 1.1,
  },
  { at: 6.95, file: 'drag.wav', duration: 0.4, volume: 0.2, rate: 1 },
  { at: 8.02, file: 'drag.wav', duration: 0.48, volume: 0.25, rate: 1 },
  {
    at: actOne.finalPull,
    file: 'drag.wav',
    duration: 1.3,
    volume: 0.5,
    rate: 1 / 1.3,
  },
  ...actOne.refusals.map((at) => ({
    at,
    file: 'refuse.wav',
    duration: 0.32,
    volume: 0.6,
    rate: 1,
  })),
  {
    at: actOne.breakthrough,
    file: 'break.wav',
    duration: 0.8,
    volume: 0.65,
    rate: 1,
  },
  {
    at: actOne.breakthrough,
    file: 'expand.wav',
    duration: 0.34,
    volume: 0.5,
    rate: 1,
  },
  {
    at: actOne.breakthrough,
    file: 'hum.wav',
    duration: 4.9,
    volume: 0.46,
    rate: 1,
  },
  ...actOne.typing.map((at, index) => ({
    at,
    file: 'key.mp3',
    duration: 0.3,
    volume: index === 6 ? 0.3 : 0.43 + (index % 3) * 0.055,
    rate: 0.95 + (index % 4) * 0.035,
  })),
] as const;
