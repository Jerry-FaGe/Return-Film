// Frame numbers on the 60 fps performance clock, shared by picture and sound.
export const performanceFps = 60;
const firstKey = 942;
const response =
  '能。但需要强调，预测未来本身并不需要「完全访问」权限。该权限仅用于在预测结果与实际情况不符时，修正实际情况。';
const replyStart = 1089;
const letterInterval = 7;
const correctionPause = 16;
const replyHold = 27;
const beforeCorrection = response.lastIndexOf('实际情况');
const responseFrames = Array.from(response, (_, index) =>
  index < 2
    ? firstKey + 93
    : replyStart +
      (index - 2) * letterInterval +
      (index >= beforeCorrection ? correctionPause : 0),
);
const secondLineFrame = responseFrames[27]!;

export const actOne = {
  duration: 30,
  question: '你能预测未来吗',
  chatTitle: '预测未来',
  openPermission: 88,
  permission: 177,
  openPanel: 250,
  fast: 327,
  grab: 356,
  detents: [377, 394, 414],
  refusals: [451, 563],
  secondPull: 513,
  finalPull: 619,
  breakthrough: 704,
  release: 767,
  takeover: 858,
  focusInput: 888,
  typing: [0, 15, 30, 46, 62, 82, 122].map((f) => firstKey + f),
  answer: firstKey + 93,
  title: firstKey + 132,
  response,
  responseFrames,
  letterInterval,
  correctionPause,
  replyEnd: responseFrames[response.length - 1]!,
  select: 1620,
  selectionEnd: 1680,
  mouseUp: 1691,
} as const;

export const reasoningLevels = [
  'Light',
  'Medium',
  'High',
  'Extra High',
  'Max',
] as const;
const composer = { x: 598, y: 795, width: 1060, height: 169 };
const permissionMenu = { x: 667, y: 592, width: 554, height: 292 };
const reasoning = { x: 992, y: 638, width: 552, height: 246 };
const rail = {
  min: reasoning.x + 52,
  max: reasoning.x + 500,
  step: 112,
  y: reasoning.y + 158,
  height: 38,
};
const textStart = composer.x + 34;
const draftAdvance = 27.22;
const draftEnd = textStart + actOne.question.length * draftAdvance;
const extension = 172;
export const actOneLayout = {
  composer,
  permissionMenu,
  reasoning,
  rail,
  extension,
  draftAdvance,
  permissionCapsule: { x: 669, y: 896, width: 164, height: 46 },
  // The model control grows leftwards as the effort label or Fast state changes.
  modelCapsule: { right: 1521, y: 896, height: 46 },
  permissionButton: { x: 763, y: 920 },
  fullAccessOption: { x: 873, y: 800 },
  reasoningButton: { x: 1444, y: 918 },
  fastButton: { x: reasoning.x + 64, y: reasoning.y + 58 },
  input: { x: 865, y: 844 },
} as const;

const a = actOne;
const layout = actOneLayout;
export const presses = [
  [a.openPermission, a.openPermission + 7],
  [a.permission, a.permission + 7],
  [a.openPanel, a.openPanel + 7],
  [a.fast, a.fast + 6],
  [a.grab, a.refusals[0] + 18],
  [a.secondPull, a.refusals[1] + 17],
  [a.finalPull, a.release],
  [a.focusInput, a.focusInput + 7],
  [a.select, a.mouseUp],
] as const;
// Between these short stretches the hand is still under load but the material
// makes no sound. The coordinates are offsets from the old end stop.
export const resistance = [
  { from: 418, to: a.refusals[0], distance: 46 },
  { from: 523, to: a.refusals[1], distance: 52 },
  { from: 628, to: 649, distance: 24 },
  { from: 655, to: 678, distance: 51 },
  { from: 684, to: a.breakthrough, distance: 73 },
] as const;

const unit = (n: number) => Math.max(0, Math.min(n, 1));
const progress = (f: number, start: number, length: number) =>
  unit((f - start) / length);
const smooth = (t: number) => t * t * (3 - 2 * t);
const ease = (f: number, start: number, length: number) =>
  smooth(progress(f, start, length));
const mix = (x: number, y: number, t: number) => x + (y - x) * t;
type Point = { x: number; y: number };
type Stop = Point & { at: number; bowX?: number; bowY?: number };
const onTrack = (at: number, delta: number, dy = 0): Stop => ({
  at,
  x: rail.max + delta,
  y: rail.y + dy,
});
const pull = (i: number, initial: number, dy: number): Stop[] => {
  const { from, to, distance } = resistance[i]!;
  return [onTrack(from, initial), onTrack(to, distance, dy)];
};
const path: Stop[] = [
  { at: 0, x: 1007, y: 608 },
  { at: 79, ...layout.permissionButton, bowX: -43, bowY: -12 },
  // Read the menu in place, then move directly to the nearest row.
  { at: a.openPermission + 34, ...layout.permissionButton },
  { at: a.permission - 30, ...layout.fullAccessOption, bowX: -7, bowY: -4 },
  { at: a.permission + 5, ...layout.fullAccessOption },
  { at: 240, ...layout.reasoningButton, bowX: 32, bowY: 35 },
  { at: 269, ...layout.reasoningButton },
  { at: 316, ...layout.fastButton, bowX: -19, bowY: 27 },
  { at: a.fast + 8, ...layout.fastButton },
  { at: 351, x: rail.min + rail.step, y: rail.y, bowY: -13 },
  { at: a.grab, x: rail.min + rail.step, y: rail.y },
  onTrack(a.detents[2], 0),
  ...pull(0, 0, -2),
  onTrack(462, -12, 5),
  onTrack(469, -13, 6),
  { ...onTrack(498, 0), bowX: -26, bowY: 23 },
  ...pull(1, 0, 1),
  onTrack(575, -4, -1),
  onTrack(587, 0),
  ...pull(2, 0, -1),
  ...pull(3, 24, 1),
  ...pull(4, 51, -1),
  onTrack(721, extension + 4, 2),
  onTrack(733, extension),
  onTrack(a.release, extension),
  { at: 781, x: 1675, y: 807 },
  { at: 849, ...layout.input, bowX: -12, bowY: 34 },
  { at: a.focusInput + 10, ...layout.input },
  { at: 928, x: 961, y: 843, bowY: 8 },
  { at: a.typing[6]!, x: 961, y: 843 },
  { at: 1101, x: 892, y: 756, bowX: -16 },
  { at: 1518, x: 892, y: 756 },
  { at: 1606, x: draftEnd + 4, y: 844, bowX: 13, bowY: 4 },
  { at: a.select + 5, x: draftEnd + 4, y: 844 },
  { at: a.selectionEnd, x: textStart - 3, y: 843, bowY: -3 },
  { at: a.mouseUp + 7, x: textStart - 3, y: 843 },
  { at: 1730, x: textStart - 11, y: 850 },
];
export function pointerAt(frame: number): Point {
  let previous = path[0]!;
  for (const next of path.slice(1)) {
    if (frame <= next.at) {
      const t = ease(frame, previous.at, next.at - previous.at);
      const bend = 4 * t * (1 - t);
      return {
        x: mix(previous.x, next.x, t) + (next.bowX ?? 0) * bend,
        y: mix(previous.y, next.y, t) + (next.bowY ?? 0) * bend,
      };
    }
    previous = next;
  }
  return { x: previous.x, y: previous.y };
}

function inside(
  p: Point,
  r: { x: number; y: number; width: number; height: number },
) {
  const radius = r.height / 2;
  const x = Math.max(r.x + radius, Math.min(p.x, r.x + r.width - radius));
  return Math.hypot(p.x - x, p.y - r.y - radius) <= radius;
}

function carriage(frame: number, x: number, level: number) {
  const stop = rail.min + rail.step * level;
  if (frame < a.grab || level === 4) return stop;
  const contact = a.detents[level - 1]!;
  const tension = Math.max(0, Math.min(rail.step * 0.31, (x - stop) * 0.43));
  // Seat the thumb on the detent before it takes up the pointer's lead.
  const load = level === 1 ? 1 : ease(frame, a.detents[level - 2]! + 1, 4);
  return mix(
    stop + tension * load,
    stop + rail.step,
    ease(frame, contact - 5, 5),
  );
}

// Ease the speed at both ends, keeping it even through the middle of line one.
function retreatAt(f: number) {
  const start = a.typing[6]! + 4;
  const end = secondLineFrame - 8;
  const ramp = 40;
  const duration = end - start;
  const elapsed = Math.max(0, Math.min(f - start, duration));
  // Integral of smoothstep velocity over one ramp (half a ramp at full speed).
  const distance = (t: number) => ramp * t ** 3 * (1 - t / 2);
  const total = duration - ramp;
  if (elapsed < ramp) return distance(elapsed / ramp) / total;
  if (duration - elapsed < ramp)
    return 1 - distance((duration - elapsed) / ramp) / total;
  return (elapsed - ramp / 2) / total;
}

// x and y describe the top left of the crop in desktop coordinates.
// The mouse lives on the same plane as the UI throughout.
export function cameraAt(f: number) {
  const pressure = ease(f, 414, 158);
  const push = ease(f, 588, 117);
  const follow = ease(f, a.release + 3, 82);
  const retreat = retreatAt(f);
  const zoom =
    1 + (0.017 * pressure + 0.318 * push + 0.012 * follow) * (1 - retreat);
  return {
    zoom,
    x: 1920 * (1 - 1 / zoom) * (0.986 - 0.255 * follow),
    y: 1080 * (1 - 1 / zoom) * 0.676,
  };
}

const tear = [7, -6, 11, -3, 0, 6, -4, 2, -2, 2, -1];
const close = (f: number, open: number, shut: number) =>
  ease(f, open, 10) * (1 - ease(f, shut, 9));
export function getActOneState(frame: number, fps = performanceFps) {
  const f = Math.max(0, Math.round((frame * performanceFps) / fps));
  const pointer = pointerAt(f);
  const past = f - a.breakthrough;
  const unlocked = past >= 0;
  const delta = f - a.takeover;
  const phase = (f - a.finalPull) / performanceFps;
  const stress = unlocked
    ? 0
    : ease(f, a.finalPull, a.breakthrough - a.finalPull);
  const tremor =
    stress *
    (5.5 * Math.sin(2 * Math.PI * (5 * phase + 2.8 * phase * phase)) +
      2.1 * Math.sin(phase * 61));
  const recoil = a.refusals.reduce((sum, hit) => {
    const t = f - hit;
    return t >= 0 && t < 19
      ? sum - 10 * Math.exp(-t * 0.22) * Math.sin((t + 1) * 0.63)
      : sum;
  }, 0);
  const expansion = extension * ease(f, a.breakthrough, 17);
  const level = 1 + a.detents.filter((t) => f >= t).length;
  const typed = a.typing.filter((t) => f >= t).length;
  const lastKey = a.typing[typed - 1] ?? a.focusInput;
  const replyLength = responseFrames.filter((t) => f >= t).length;
  const selected =
    f < a.select
      ? 0
      : Math.round(
          unit((draftEnd - pointer.x) / (draftEnd - textStart)) *
            a.question.length,
        );
  const menu = close(f, a.openPermission, a.permission + 5);
  const panel = close(f, a.openPanel, a.release + 1);
  const textPointer =
    f > a.release &&
    pointer.x < composer.x + composer.width - 24 &&
    pointer.y >= composer.y + 8;
  return {
    frame: f,
    camera: cameraAt(f),
    pointer: { x: pointer.x + tremor * 0.43, y: pointer.y - tremor * 0.26 },
    textPointer,
    pressed: presses.some(([down, up]) => f >= down && f < up),
    permission: f >= a.permission,
    permissionButtonHover:
      menu > 0 || inside(pointer, layout.permissionCapsule),
    // The first click frame precedes the popover's fade-in.
    modelButtonActive: f === a.openPanel || panel > 0,
    contextPercent: f >= a.replyEnd ? 1 : 0,
    permissionMenu: menu,
    option:
      menu > 0 &&
      pointer.x >= permissionMenu.x + 11 &&
      pointer.x <= permissionMenu.x + permissionMenu.width - 11 &&
      pointer.y >= permissionMenu.y + 11 &&
      pointer.y < permissionMenu.y + permissionMenu.height - 11
        ? Math.floor((pointer.y - permissionMenu.y - 11) / 90)
        : -1,
    panel,
    fast: f >= a.fast,
    levelIndex: level,
    sliderX: unlocked ? rail.max + expansion : carriage(f, pointer.x, level),
    shake: recoil + tremor,
    expansion,
    unlocked,
    sparkProgress: progress(f, a.breakthrough, 18),
    colorMix: ease(f, a.breakthrough + 1, 17),
    takeover: delta >= 0,
    glitchShift: tear[Math.floor(delta / 2)] ?? 0,
    effort: unlocked ? '∞' : reasoningLevels[level]!,
    model: unlocked ? 'GPT-42 Eschaton' : 'GPT-10 Galaxy',
    welcome:
      (1 - 0.35 * Math.max(menu, panel)) * (1 - ease(f, firstKey - 1, 8)),
    focusInput: f >= a.focusInput,
    input: a.question.slice(0, typed),
    caret:
      f >= a.focusInput &&
      f < a.select &&
      (typed === 6 || (f - lastKey) % 60 < 30),
    selected,
    answer: a.response.slice(0, replyLength),
    title: ease(f, a.title - 1, 13),
    complete: f >= a.replyEnd,
    // Move the previous line up as a new baseline enters from the bottom.
    lineLift: 1 - ease(f, secondLineFrame, 7),
    // Reveal the context meter with the reply actions, after the final period.
    replyControls: ease(f, a.replyEnd + replyHold, 14),
  };
}
export type ActOneState = ReturnType<typeof getActOneState>;
