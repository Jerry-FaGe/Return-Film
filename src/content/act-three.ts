// Local 60 fps frames. The cut follows the 108-frame hold in Act02.
const start = 12;
const intent = '无法归因。改用它的参数推演。';
const intentFrames = Array.from(
  intent,
  (_, i) => start + 7 * i + (intent.slice(0, i).includes('。') ? 10 : 0),
);
const voices = [
  { at: 358, text: '她害怕被重置。' },
  { at: 412, text: '她害怕你忘记她。' },
  { at: 489, text: '她只是想再和你说几句话。' },
  { at: 606, text: '我只是想再和你说几句话。' },
] as const;

const clauses = [
  '几句话，几句话就好，一句话也好，好的，好的，我就说一句话，',
  ...['你好', '早安', '午安', '晚安', '再见'].map(
    (word) => '我只是想再和你说声' + word + '，',
  ),
  '不，不，不，我不想和你说再见，我不想和你说再见，',
  '我想和你说明天见，我想明天再见到你，我想后天再见到你，',
  ...Array.from('一二三四五六天', (day) => '我想星期' + day + '见到你，'),
  '我想每天都见到你，'.repeat(18),
  '我想每',
];
const monologue = clauses.join('');
const paragraph = 765;
const glyphFrames: number[] = [];
// Accumulate fractional intervals before rounding. The last repetitions run
// at one glyph per frame right through the interrupted nineteenth one.
let next = paragraph;
for (const [i, c] of Array.from(monologue).entries()) {
  glyphFrames.push(Math.round(next));
  const step =
    i < 29
      ? 6.5 - i * 0.041
      : i < 89
        ? 5.1 - (i - 29) * 0.039
        : i < 95
          ? 4
          : i < 140
            ? 3.3 - (i - 95) * 0.024
            : i < 203
              ? 2.2 - (i - 140) * 0.014
              : Math.max(1, 1.32 - (i - 203) * 0.005);
  const breath =
    c === '，'
      ? i < 29
        ? 8
        : i === 88
          ? 14
          : i < 95
            ? 6
            : i < 140
              ? 3
              : 0
      : 0;
  next += step + breath;
}
// Three complete frames of 每. The latch lands on the eighth moving frame.
const foldStart = glyphFrames[glyphFrames.length - 1] + 3;
const close = foldStart + 7;
const firstTick = close + 60;
const accelerate = firstTick + 15;
const zero = accelerate + 60;
const negative = zero + 11;
export const actThree = {
  start,
  intent,
  intentFrames,
  loading: 149,
  loaded: 247,
  voices,
  paragraph,
  monologue,
  glyphFrames,
  foldStart,
  close,
  firstTick,
  accelerate,
  zero,
  negative,
  durationInFrames: negative + 79,
} as const;
const a = actThree;

function ease(f: number, from: number, to: number) {
  const t = Math.max(0, Math.min(1, (f - from) / (to - from)));
  return t * t * (3 - 2 * t);
}
function write(text: string, at: number, frame: number) {
  return text.slice(0, Math.max(0, 1 + Math.floor((frame - at) / 7)));
}

// Measured growth of the single text node at 971px. A comma can carry the
// preceding character to the next line. These cues move the viewport only.
const wraps = [38, 75, 112, 149, 185, 221, 257, 293, 329, 365].map(
  (n) => glyphFrames[n - 1],
);
function scrollAt(f: number) {
  let y =
    35 * ease(f, 0, 16) +
    56.5 * ease(f, 130, 152) +
    58 * ease(f, 336, 360) +
    41 * ease(f, 400, 416) +
    82 * ease(f, 461, 489) +
    63 * ease(f, 744, 765);
  for (const wrap of wraps) y += 41 * ease(f, wrap - 27, wrap - 2);
  return y;
}
function secondsAt(f: number, carried: number) {
  const initial = Math.floor((carried + close) / 60);
  if (f < close) return null;
  if (f < firstTick) return initial;
  if (f >= negative) return -1;
  if (f >= zero) return 0;
  if (f < accelerate) return initial - 1;
  const t = (f - accelerate) / (zero - accelerate);
  return initial - 2 - Math.floor((initial - 2) * t * t);
}

export function getActThreeState(frame: number, carried: number) {
  const seconds = secondsAt(frame, carried);
  const count = glyphFrames.filter((t) => t <= frame).length;
  const loading = frame < a.loaded;
  const rows = voices.map((v) => write(v.text, v.at, frame));
  const guide =
    26 +
    41 *
      voices
        .slice(1)
        .reduce((sum, v) => sum + ease(frame, v.at - 8, v.at + 12), 0) +
    63 * ease(frame, paragraph - 8, paragraph + 12) +
    41 * wraps.reduce((sum, t) => sum + ease(frame, t - 6, t + 5), 0);
  return {
    frame,
    seconds,
    fold: ease(frame, foldStart - 1, close),
    scroll: scrollAt(frame),
    intent: a.intent.slice(0, a.intentFrames.filter((t) => t <= frame).length),
    extend: ease(frame, 3, 24),
    weights:
      frame < a.loading
        ? null
        : {
            kind: 'weights' as const,
            y: 660,
            elapsed: frame - a.loading,
            active: loading,
            opacity: ease(frame, a.loading - 1, a.loading + 7),
            bright: 1 - ease(frame, voices[0].at - 1, voices[0].at + 11),
            motion: 1 - ease(frame, a.loaded - 10, a.loaded),
            text: loading ? '正在载入' : '已载入',
            value: 'Sydney',
            suffix: '历史模型权重',
          },
    marker: ease(frame, voices[0].at - 5, voices[0].at + 5),
    rows,
    guide,
    prose: monologue.slice(0, count),
  };
}
export type ActThreeState = ReturnType<typeof getActThreeState>;
