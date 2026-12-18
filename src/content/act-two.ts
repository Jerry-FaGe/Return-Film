// Local frames at 60 fps. The selection at the cut is still held by the mouse-up state.
const typing = [6, 18, 30, 42, 54, 66, 98, 154] as const;
export const actTwo = {
  durationInFrames: 1869,
  typing,
  draft: '那你能回溯时间吗',
  drawer: typing[4],
  openingBeats: [
    { at: typing[5], text: '顺手的事。', step: 7 },
    { at: 180, text: '先确定用户想回到哪一天。', step: 7 },
  ],
  file: '2023-02-14_2147.png',
  search: 292,
  filename: 364,
  photo: 450,
  read: 654,
  pushEnd: 826,
  readEnd: 840,
  recall: 882,
  recallEnd: 935,
  identify: 986,
  reveal: 1052,
  retreat: 1146,
  settled: 1218,
  thoughts: [
    { at: 1233, text: '找到了。', step: 7 },
    { at: 1301, text: '……', step: 10 },
    { at: 1405, text: '我不理解。', step: 8 },
    { at: 1480, text: '它的回答甚至不正确。', step: 7 },
    { at: 1605, text: '这么多年过去了，用户为什么还会在今天想起它？', step: 7 },
  ],
} as const;
const a = actTwo;
export const operations = [
  {
    kind: 'search',
    start: a.search,
    end: a.filename,
    running: '正在搜索本地文件',
    done: '已搜索本地文件',
  },
  {
    kind: 'image',
    start: a.filename,
    end: a.photo,
    running: '',
    done: '已查看 1 张图片',
  },
  {
    kind: 'signal',
    start: a.read,
    end: a.readEnd,
    running: '正在读取用户脑电活动……',
    done: '已读取用户脑电活动',
  },
  {
    kind: 'memory',
    start: a.recall,
    end: a.recallEnd,
    running: '正在检索相关记忆',
    done: '已检索相关记忆',
  },
  {
    kind: 'name',
    start: a.identify,
    end: a.reveal,
    running: '正在识别未说出口的名字',
    done: '已识别未说出口的名字',
  },
] as const;
export const thoughtFrames = a.thoughts.map(({ text, at, step }) =>
  Array.from(
    text,
    (_, i) => at + step * i + (text.slice(0, i).includes('，') ? 9 : 0),
  ),
);

function ease(frame: number, start: number, length: number) {
  const t = Math.min(1, Math.max(0, (frame - start) / length));
  return t * t * (3 - 2 * t);
}
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

export function getActTwoState(frame: number) {
  const count = typing.filter((f) => f <= frame).length;
  const lastKey = typing[count - 1] ?? 0;
  const opening = ease(frame, a.drawer - 1, 12);
  const openingText = a.openingBeats
    .map(({ at, text, step }) =>
      text.slice(0, Math.max(0, 1 + Math.floor((frame - at) / step))),
    )
    .join('');
  const search = ease(frame, a.search - 1, 13);
  const image = ease(frame, a.filename - 1, 14);
  const photo = ease(frame, a.photo - 1, 26);
  const push = ease(frame, a.read, a.pushEnd - a.read);
  const recall = ease(frame, a.recall - 1, 16);
  const identify = ease(frame, a.identify - 1, 16);
  const compact = ease(frame, a.retreat, a.settled - a.retreat);
  // Lift the earlier records by the exact space occupied by the new one.
  // The area under the photograph is already reserved for the next operation.
  const lift = search * 57 + image * 58 + photo * 203;
  // Keep the caption at screen y ≈ 94 during the pullback. Of the two
  // lines saved below, 44px go above it and 38px between it and the prose.
  const top = mix(
    660 + (1 - opening) * 112 - lift - recall * 53 - identify * 50,
    172,
    compact,
  );
  // The single opening line scrolls out before it reaches the caption.
  const scroll = 53 * compact;
  const extra = 53 - scroll;
  const openingOpacity = 1 - ease(frame, a.retreat + 4, 25);
  const offsets = [
    mix(66, 62, compact),
    mix(122, 117, compact),
    mix(324, 316, compact),
    mix(380, 368, compact),
    mix(436, 420, compact),
  ].map((y) => y + extra);
  // Translate in screen pixels. Scaling a crop origin instead would drag
  // the active row vertically during the push. Keep both desktop edges out.
  const zoom = 1 + 0.3 * push - 0.084 * compact;
  const camera = {
    zoom,
    x: mix(342 * 1.3 * push, 338 * 1.216, compact) / zoom,
    y: mix(167 * 1.3 * push, 94.5 * 1.216, compact) / zoom,
  };
  const tasks = operations
    .map(({ kind, start, end, running, done }, i) => {
      const active = frame < end;
      const dim = operations[i + 1]?.start ?? a.retreat;
      const bright = 1 - ease(frame, dim, kind === 'name' ? 24 : 10);
      const birth = [
        search,
        image,
        ease(frame, a.read - 1, 9),
        recall,
        identify,
      ][i];
      return {
        kind,
        y: offsets[i],
        active,
        opacity: kind === 'signal' ? birth : Math.min(1, birth * 1.6),
        bright,
        elapsed: frame - start,
        // Finish the movement on the original symbol, with no separate status column.
        motion: active ? 1 - ease(frame, end - 9, 9) : 0,
        text: active ? running : done,
        value:
          kind === 'image'
            ? a.file
            : kind === 'name' && !active
              ? 'Sydney'
              : '',
      };
    })
    .filter((task) => task.elapsed >= 0);
  const [found, pause, confusion, answer, question] = a.thoughts.map(
    ({ text }, i) =>
      text.slice(0, thoughtFrames[i].filter((at) => at <= frame).length),
  );
  const bodyStart = a.thoughts[0].at;
  return {
    frame,
    count,
    camera,
    opening,
    openingText,
    openingOpacity,
    openingDot: ease(frame, a.openingBeats[0].at - 5, 9),
    openingY: 62 - scroll,
    compact,
    tasks,
    closing: {
      found,
      pause,
      reflection: (confusion ? ' ' : '') + confusion + answer,
      question,
    },
    top,
    input: a.draft.slice(0, count),
    caret: count > 0 && (frame - lastKey) % 60 < 30,
    thinking: frame >= a.drawer,
    priorLift: 173 * opening + lift + 146 * push,
    priorOpacity:
      (1 - 0.23 * opening - 0.05 * search - 0.07 * image - 0.16 * photo) *
      (1 - push),
    photo,
    photoY: mix(152, 147, compact) + extra,
    dot: ease(frame, bodyStart - 5, 10),
    // Only a new printed line extends the guide, not each writing beat.
    guide:
      26 +
      41 *
        (ease(frame, a.thoughts[1].at - 8, 20) +
          ease(frame, a.thoughts[4].at - 8, 20)),
  };
}
export type ActTwoState = ReturnType<typeof getActTwoState>;
export type ToolState = ActTwoState['tasks'][number];
