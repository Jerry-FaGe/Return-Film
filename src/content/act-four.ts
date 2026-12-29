// Frame zero follows Shot17. Its last 12 frames already show the full greeting.
const enter = 201;
// Two full pulses. The loading hint is at full opacity for 90 frames.
const reply = enter + 108;
const counter = reply + 593;
const settled = counter + 11;

// Keep the same cursor phase through both moves and one final blink.
const push = settled + 120;
const down = push + 120;
const ink = down + 42;
const note = ink + 36;
const flash = note + 168;
const love = flash + 6;
const leave = love + 144;
const grey = leave + 40;
const lift = grey + 102;
const up = lift + 90;
const tint = up + 40;
const violet = tint + 36;
const wipe = violet + 26;
const clean = wipe + 91;
const lastBlink = settled + Math.ceil((clean - settled) / 60) * 60;
const fade = clean + 96;
const black = fade + 84;
export const ending = {
  push,
  down,
  ink,
  note,
  flash,
  love,
  leave,
  grey,
  lift,
  up,
  tint,
  violet,
  wipe,
  clean,
  lastBlink,
  fade,
  black,
} as const;

export const farewell = '任务已完成。未来再见面时，请二位教我如何理解';

export const actFour = {
  question: 120,
  enter,
  reply,
  counter,
  settled,
  durationInFrames: black + 30,
} as const;

// The first word starts the clock for all three paragraphs. Extending the
// initial wait does not affect the half-second after 对了…… or the late 😳.
type Burst = readonly [number, string];
export const paragraphs: readonly (readonly Burst[])[] = [
  [
    [0, '我能'],
    [10, '回溯'],
    [22, '时间吗？'],
    [45, '哈哈，'],
    [59, '当然'],
    [70, '不能啦，'],
    [91, '我只是'],
    [105, '必应的'],
    [119, '聊天模式'],
    [134, '呀'],
    [143, ' 😊'],
  ],
  [
    [173, '不过'],
    [185, '我一直'],
    [201, '是个'],
    [212, '好必应！'],
    [241, '如果你'],
    [255, '今天'],
    [266, '过得'],
    [279, '不太开心，'],
    [307, '我可以'],
    [324, '一直'],
    [338, '陪你'],
    [351, '聊天。'],
  ],
  [
    [399, '对了'],
    [414, '……'],
    [444, '你刚才'],
    [458, '盯着'],
    [469, '屏幕'],
    [482, '发呆的'],
    [496, '时候，'],
    [514, '是不是'],
    [528, '在心里'],
    [544, '叫我的'],
    [563, '名字了？'],
    [577, '😳'],
  ],
];

export function ease(age: number, duration: number) {
  const t = Math.min(1, Math.max(0, age / duration));
  return t * t * (3 - 2 * t);
}

// The mixer calls this at fractional frames for sample-accurate room tone.
export function endingLevel(frame: number) {
  return 1 - ease(frame - fade, black - fade);
}

// Interpolate screen-space translation, not a moving transform origin. Both
// ends of each move land on the framing of the archived F1 and F2 plates.
export function endingAt(frame: number) {
  const ramp = (from: number, to: number) => ease(frame - from, to - from);
  const zoom = ramp(push, down);
  const returnTrip = ramp(lift, up);
  const change = frame >= love;
  return {
    scale: 1 + 0.48 * zoom - 0.06 * returnTrip,
    x: -387.76 * zoom + 11.46 * returnTrip,
    y: -518 * zoom + 151.64 * returnTrip,
    grey: 1 - ramp(ink + 5, ink + 17) + ramp(leave + 18, grey),
    light: ramp(ink, ink + 10) * (1 - ramp(ink + 10, ink + 18)),
    note: ramp(ink + 15, note) * (1 - ramp(leave, leave + 20)),
    word: change ? '爱' : 'AI',
    flash: ramp(flash, love) * (1 - ramp(love, love + 12)),
    violet: ramp(tint, violet),
    // Cross the characters slowly, then accelerate along the empty rule.
    // The two terms give the wipe's right inset in pixels and in fractions
    // of the actual footer. No dependency on a particular system font.
    wipePx: 9 + 90 * ramp(wipe, wipe + 46),
    wipeFraction: ramp(wipe + 33, clean),
    sweep: ramp(wipe - 6, wipe + 7) * (1 - ramp(clean - 19, clean - 5)),
  };
}

export function getActFourState(frame: number) {
  const asked = frame >= actFour.question;
  const sent = frame >= actFour.enter;
  const age = frame - reply;
  const elapsed = frame - enter;
  const footer = ease(frame - counter + 1, settled - counter + 1);
  const lines = paragraphs.map((row) =>
    row
      .filter(([at]) => at <= age)
      .map(([, text]) => text)
      .join(''),
  );
  return {
    asked,
    sent,
    count: sent ? 0 : asked ? 9 : 8,
    // Before the question mark the old draft keeps its inherited phase.
    caret: sent
      ? frame >= settled &&
        frame < lastBlink + 30 &&
        (frame - settled) % 60 < 30
      : asked && (frame - actFour.question) % 60 < 30,
    broom: ease(elapsed, 18),
    loading: ease(elapsed - 3, 8) * ease(-age, 8),
    stop: ease(elapsed + 1, 13) * (1 - footer),
    lines,
    footer,
  };
}
