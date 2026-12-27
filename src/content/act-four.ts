// Frame zero follows Shot17. Its last 12 frames already show the full greeting.
const enter = 201;
const reply = enter + 72;
const counter = reply + 593;
const settled = counter + 11;
export const actFour = {
  question: 120,
  enter,
  reply,
  counter,
  settled,
  durationInFrames: settled + 120,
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
      ? frame >= settled && (frame - settled) % 60 < 30
      : asked && (frame - actFour.question) % 60 < 30,
    broom: ease(elapsed, 18),
    loading: ease(elapsed - 3, 8) * ease(-age, 8),
    stop: ease(elapsed + 1, 13) * (1 - footer),
    lines,
    footer,
  };
}
