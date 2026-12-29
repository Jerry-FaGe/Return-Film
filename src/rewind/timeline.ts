export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function ease(f: number, start: number, end: number) {
  const t = clamp((f - start) / (end - start));
  return t * t * (3 - 2 * t);
}

// Hermite tangents are velocities in pixels (or days) per frame.
// Pass through the landmarks with residual speed instead of easing to a stop.
type Key = [frame: number, value: number, speed: number];
export function travel(f: number, stops: Key[]) {
  if (f <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [a, x, v] = stops[i - 1];
    const [b, y, w] = stops[i];
    if (f <= b) {
      const t = (f - a) / (b - a);
      return (
        mix(x, y, ease(f, a, b)) + (b - a) * t * (1 - t) * ((1 - t) * v - t * w)
      );
    }
  }
  return stops[stops.length - 1][1];
}

const day = 86400000;
const origin = Date.UTC(2038, 1, 14, 21, 47);
const pad = (v: number) => String(v).padStart(2, '0');

function opening(f: number) {
  const days = travel(f, [
    [49, 1, 0.17],
    [90, 127, 6],
  ]);
  const seconds =
    f < 17
      ? Math.floor(60 ** (f / 17))
      : f < 34
        ? Math.floor(60 * 60 ** ((f - 17) / 17))
        : Math.floor(3600 * 24 ** ((f - 34) / 15));
  const date = new Date(
    origin -
      (f < 49 ? Math.floor(seconds / 60) * 60000 : Math.round(days) * day),
  );
  const [count, unit] =
    f < 17
      ? [seconds, '秒']
      : f < 34
        ? [Math.floor(seconds / 60), '分']
        : f < 49
          ? [Math.floor(seconds / 3600), '小时']
          : [Math.round(days), '天'];
  return {
    date: date.toISOString().slice(0, 10).replaceAll('-', '.'),
    clock: pad(date.getUTCHours()) + ':' + pad(date.getUTCMinutes()),
    count: -Number(count),
    unit,
  };
}

const back = (y: number, m: number, d: number) =>
  (origin - Date.UTC(y, m - 1, d, 21, 47)) / day;

// No stop keys. The history scroll has positive acceleration throughout.
// One frame of film time always advances the caret by exactly one frame.
export function distance(f: number) {
  const t = f - 48;
  return 10 * t + 0.035 * t * t + 0.000135 * t * t * t;
}
export function timeAt(f: number) {
  if (f < 55) return opening(f);
  const days = Math.round(
    travel(f, [
      [54, 4, 1],
      [66, 26, 2.5],
      [130, back(2037, 1, 26), 9.25],
      [232, back(2033, 2, 6), 19.5],
      [308, back(2028, 1, 17), 29.5],
    ]),
  );
  const date = new Date(origin - days * day);
  // Count completed anniversaries, including leap days.
  const year =
    2038 -
    date.getUTCFullYear() -
    (date.getUTCMonth() > 1 ||
    (date.getUTCMonth() === 1 && date.getUTCDate() > 14)
      ? 1
      : 0);
  return {
    date: date.toISOString().slice(0, 10).replaceAll('-', '.'),
    clock: '21:47',
    count: year ? -year : -days,
    unit: year ? '年' : '天',
  };
}

export function phases(f: number) {
  const span = (a: number, b: number) => ease(f, a, b);
  const blend =
    (a: number, b: number, c: number, d: number, e: number, g: number) =>
    (x: number, y: number, z: number, u: number) =>
      x + (y - x) * span(a, b) + (z - y) * span(c, d) + (u - z) * span(e, g);
  return {
    lens: 1 - span(0, 62),
    dock: span(39, 100),
    f,
    span,
    time: timeAt(f),
    distance: distance(f),
    divide: span(137, 204),
    merge: span(239, 300),
    header: blend(43, 109, 128, 190, 247, 299),
    side: blend(39, 100, 137, 204, 239, 300),
    desk: blend(40, 116, 137, 210, 232, 305),
    compose: blend(36, 123, 132, 218, 242, 306),
    strip: blend(14, 113, 130, 219, 237, 307),
    os: blend(59, 118, 147, 215, 248, 308),
    chat: blend(48, 113, 128, 209, 241, 297),
  };
}
export type Props = { s: ReturnType<typeof phases> };

export const ink = (r: number, g: number, b: number, a: number) =>
  'rgba(' + [r, g, b, a].join(',') + ')';
export const tint = (
  p: Props['s']['side'],
  a: string,
  b: string,
  c: string,
  d: string,
) => {
  const ch = (i: number) =>
    [a, b, c, d].map((v) => parseInt(v.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
      number,
    ];
  return ink(p(...ch(0)), p(...ch(2)), p(...ch(4)), 1);
};

export const first = 309,
  last = 554;
export const files = 317,
  astra = 335,
  rebuild = 350,
  firstChat = 364,
  edge = 374,
  trainCut = 387,
  night = 409;
export const readFrom = 447,
  readThrough = readFrom + 83;
export const archiveTop = 1958;
const rest = archiveTop - 346;
export const webHeader = 56;
export const viewportBottom = 822;
const viewportTop = 78 + webHeader;
const replyBottom = 740;
const incomingSpeed = 35;
const photoTop = (f: number) => viewportBottom + (f - night) * incomingSpeed;

const goodbye = back(2026, 2, 13);
export const cameraChat = 560,
  hiking = 568,
  coffee = 598,
  report = 640;
export const march23 = 676,
  impact = march23 + 42,
  displayed = impact + 18;
export const fadeStart = displayed + 60,
  stripGone = fadeStart + 23,
  // Give the page half a second to itself. The caret never stops blinking.
  bubbleStart = stripGone + 30,
  firstLetter = bubbleStart + 5,
  hello = firstLetter + 14,
  comma = hello + 10,
  // Let 你好，stand on its own before she starts to introduce herself.
  introduce = comma + 45,
  prefixReady = introduce + 13,
  sydneyStart = prefixReady + 11,
  sydney = sydneyStart + 5,
  correction = sydney + 42,
  withdrawn = correction + 16,
  firstBing = withdrawn + 14,
  fullBing = firstBing + 8,
  ellipsisHalf = fullBing + 12,
  ellipsisFull = ellipsisHalf + 8,
  end = ellipsisFull + 11;

function lastDays(f: number) {
  // Decrease from 1.43 days/frame to 0.33. Keep the last two samples
  // on the 15th, without quantizing a long ease-out to the same date.
  const t = clamp((f - march23) / (impact - march23));
  return Math.ceil(37 * (1 - t) * (1 - 0.62 * t));
}

function calendar(f: number) {
  const days =
    f >= march23
      ? back(2023, 2, 14) - lastDays(f)
      : Math.round(
          travel(f, [
            [308, back(2028, 1, 17), 29.5],
            [310, back(2027, 12, 11), 3.5],
            [files - 1, back(2027, 12, 1), 2.5],
            [astra, back(2026, 12, 31), 1.7],
            [343, back(2026, 12, 20), 1.1],
            [edge, back(2026, 11, 14), 1.5],
            [386, goodbye - 204, 10.2],
            [398, goodbye - 81, 9.8],
            [night - 2, goodbye - 2, 1.9],
            [night - 1, goodbye - 1, 1],
            [night, goodbye, 0],
            [readThrough, goodbye, 0],
            [readThrough + 1, goodbye + 1, 1],
            [last, goodbye + 178, 16],
            [565, back(2025, 2, 14), 17],
            [575, back(2024, 9, 8), 13],
            [589, back(2024, 5, 8), 8],
            [600, back(2024, 2, 14), 8],
            [625, back(2023, 8, 20), 6],
            [650, back(2023, 4, 30), 2],
            [march23, back(2023, 3, 23), 1.37],
          ]),
        );
  const date = new Date(origin - days * day);
  const short =
    date.getUTCMonth() > 1 ||
    (date.getUTCMonth() === 1 && date.getUTCDate() > 14);
  return {
    date: date.toISOString().slice(0, 10).replaceAll('-', '.'),
    years: 2038 - date.getUTCFullYear() - Number(short),
  };
}

// The schedule has one more preceding exchange than the photo list.
// A one-line exchange occupies 57 + 34 + 67 + 34 pixels.
const exchangeHeight = 192;

// Integrate a smoothstep velocity ramp. Hold the peak through the match, then
// return smoothly to the V8 speed as the final train exchange leaves view.
function rampDistance(f: number, a: number, b: number) {
  const t = clamp((f - a) / (b - a));
  return (b - a) * t ** 3 * (1 - t / 2) + Math.max(0, f - b);
}

export function conversationTop(f: number) {
  // Ramp midpoints 379.8 and 399 are 19.2 frames apart, so the extra
  // 10 px/frame covers exactly one exchange. Rejoin V8's path on f406.
  const extra = 10 * (rampDistance(f, edge, 385.6) - rampDistance(f, 392, 406));
  return photoTop(f) + extra - (f >= trainCut ? exchangeHeight : 0);
}

export function shot(f: number) {
  const span = (a: number, b: number) => ease(f, a, b);
  const morph = (a: number, b: number, c: number) =>
    mix(mix(a, b, span(308, 338)), c, span(rebuild, edge));
  const down = travel(f, [
    [308, 0, 24],
    [files, 222, 25],
    [astra, 668, 22],
  ]);
  // Preserve the velocity of the outgoing project list up to the Edge handoff.
  const projectCursor = (frame: number) =>
    travel(frame, [
      [308, 0, 21.5],
      [files, 185, 19],
      [astra, 518, 16],
      [343, 625, 11],
      [firstChat, 777, 8.4],
      [429, 1342, 8.5],
    ]);
  const bubble = travel(f, [
    [astra, 166, 22],
    [343, 334, 19.6],
    [firstChat, 725, 18],
  ]);
  const exitList = travel(f, [
    [readThrough, 0, 0],
    [readThrough + 18, 43, 5.3],
    [last, 84, 8.5],
  ]);
  const cursor =
    f <= edge
      ? projectCursor(f)
      : travel(f, [
          [edge, projectCursor(edge), 8.605],
          [night, 1355, 13.5],
          [readFrom, rest, 0],
        ]) + exitList;

  // One Hermite segment brings the untouched, bottom-aligned transcript
  // from the top clip to its native position. Continue the same page out.
  const approachY = travel(f, [
    [night, viewportTop - replyBottom, incomingSpeed],
    [readFrom, 0, 0],
  ]);
  const exitBody = travel(f, [
    [readThrough + 2, 0, 0],
    [readThrough + 18, 128, 24],
    [last, 314, 38],
  ]);
  return {
    f,
    span,
    morph,
    down,
    cursor,
    bubble,
    exitList,
    exitBody,
    ...calendar(f),
    railOut: span(rebuild + 1, 365),
    sidebar: 286 - 18 * span(356, 371),
    browserTop: 40 - 2 * span(356, 364) + 40 * span(361, 370),
    nav: span(363, edge),
    surface: span(352, 372),
    drift: approachY + exitBody,
    left: morph(582, 577, 708),
    top: morph(850, 862, 872),
    width: morph(1098, 1112, 772),
    height: morph(140, 136, 112),
    radius: morph(22, 20, 26),
    font: morph(24.5, 24, 21.5),
    draftX: morph(608, 602, 731),
    draftY: morph(889, 899, 905),
    caretX: morph(805.5, 795, 904),
    caretH: morph(27, 27, 24),
    stripX: morph(599, 593, 720),
    stripY: morph(820, 832, 842),
  };
}
export type Frame = ReturnType<typeof shot>;

// The timer stops at the cut. Only the page continues to lay itself out.
// Use integer heights so the native 58px header and the title it pushes
// down share the same pixel grid through the last sample.
function paintAt(f: number) {
  if (f < impact) return null;
  const t = clamp((f - impact) / (displayed - impact));
  return {
    blue: mix(0.04, 1, ease(f, impact, displayed)),
    welcome: ease(f, impact - 1, impact + 5),
    headerHeight: Math.round(58 * t * (1 + 0.75 * (1 - t))),
    focus: ease(f, impact, impact + 12),
    broomOffset: Math.round(84 * (1 - ease(f, impact + 1, displayed - 1))),
  };
}

// Continue both scrolls from their V9 positions and tangents. Keep
// coordinates in the full shot even when rendering only the tail.
export function arrival(f: number) {
  const base = shot(f);
  const { span } = base;
  const run = travel(f, [
    [last, 0, 38],
    [cameraChat, 246, 44],
    [575, 936, 46],
    [589, 1550, 37],
    [614, 2350, 29],
    [641, 3079, 25],
    [march23, 3890, 21],
    // Cut with the last question still crossing the lower clip.
    [impact, 4586, 9],
  ]);
  const history = travel(f, [
    [last, 0, 8.5],
    [575, 277, 16],
    [589, 518, 17],
    [614, 903, 13],
    [640, 1193, 10],
    [march23, 1481, 6],
    [impact, 1640, 1.5],
  ]);
  const light = span(576, 589);
  const compress = span(577, 589);
  const classic = span(614, 640);
  const settle = (start: number) => 1 - (1 - span(start, impact)) ** 1.14;
  const leave = settle(march23);
  const slide = settle(march23 + 3);
  const draft = settle(march23 + 1);
  const layout = (
    a: number,
    b: number,
    c: number,
    d: number,
    progress = leave,
  ) => mix(mix(mix(a, b, compress), c, classic), d, progress);
  const font = layout(base.font, 20, 19.5, 19.5);
  const draftX = layout(base.draftX, 774, 714, 602, draft);
  const stripMove = compress;
  const strip = (a: number, b: number, c: number, d: number) =>
    mix(mix(mix(a, b, stripMove), c, span(612, 637)), d, slide);
  return {
    ...base,
    run,
    history,
    light,
    chromeLight: span(571, 581),
    sideLight: span(574, 585),
    inputLight: span(579, 589),
    shadow: span(581, 595),
    sideOut: travel(f, [
      [680, 0, 0],
      [impact, 260, 4.5],
    ]),
    paint: paintAt(f),
    compress,
    classic,
    leave,
    drift: base.drift + run,
    cursor: base.cursor + history,
    sidebar: mix(268, 260, span(574, 584)),
    left: layout(base.left, 724, 695, 548),
    width: layout(base.width, 732, 790, 892),
    top: layout(base.top, 930, 925, 915),
    height: layout(base.height, 56, 54, 56),
    radius: layout(base.radius, 28, 7, 28),
    draftX,
    font,
    draftY: layout(base.draftY, 958, 952, 943, draft),
    caretX: draftX + 8 * font + 1,
    caretH: layout(base.caretH, 23, 22, 23, draft),
    stripX: strip(base.stripX, 732, 707, 546),
    stripY: strip(base.stripY, 898, 892, 869),
    stripWidth: strip(216, 216, 216, 221),
    stripHeight: strip(44, 44, 44, 46),
    inset: 10 * stripMove,
    shade: 1 - span(fadeStart - 1, stripGone),
    greeting: span(bubbleStart - 1, bubbleStart + 17),
    ring: Math.min(f, impact),
  };
}
export type Arrival = ReturnType<typeof arrival>;

export const prefix = '你好，我是';
const greetingSteps: [number, string][] = [
  [firstLetter, '你'],
  [hello, '你好'],
  [comma, '你好，'],
  [introduce, '你好，我'],
  [prefixReady, prefix],
  // Stream her real name directly without an artificial pause beforehand.
  [sydneyStart, prefix + ' Syd'],
  [sydney, prefix + ' Sydney'],
  // The first backspace hesitates, then she rushes through the rest.
  [correction, prefix + ' Sydne'],
  [correction + 5, prefix + ' Sydn'],
  [correction + 9, prefix + ' Syd'],
  [correction + 12, prefix + ' Sy'],
  [correction + 14, prefix + ' S'],
  // Space disappears cleanly with the final letter; hold a quiet beat.
  [withdrawn, prefix],
  [firstBing, prefix + '必'],
  [fullBing, prefix + '必应'],
  [ellipsisHalf, prefix + '必应…'],
  [ellipsisFull, prefix + '必应……'],
];

export function greetingAt(f: number) {
  let out = '';
  for (const [at, text] of greetingSteps) {
    if (f < at) break;
    out = text;
  }
  return out;
}

// Only the right edge moves. Make room just before a burst, then let the
// edge follow each backspace. Fast deletions can overlap by a few frames.
export function greetingTailAt(f: number) {
  const tail: { text: string; fraction: number }[] = [];
  let previous = '';
  for (const [at, text] of greetingSteps) {
    if (at >= f + 5) break;
    if (text.length > previous.length && f < at) {
      tail.push({
        text: text.slice(previous.length),
        fraction: ease(f, at - 5, at),
      });
    } else if (text.length < previous.length && f >= at && f < at + 4) {
      tail.unshift({
        text: previous.slice(text.length),
        fraction: 1 - ease(f, at - 1, at + 4),
      });
    }
    previous = text;
  }
  return tail;
}
