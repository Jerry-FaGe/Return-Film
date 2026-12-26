import {
  cameraChat,
  hiking,
  coffee,
  report,
  mix,
  type Arrival,
} from '../timeline';
import { clone, css, el, get, layer, px, tone } from './dom';

type Turn = [string, string];
const nightPhotos: Turn[] = [
  ['隔着玻璃呢？', '镜头贴近玻璃，避开后面的灯。'],
  ['关灯之后还是有一点反光。', '试试用深色衣服挡住镜头周围的光。'],
  ['车灯能拉成一条线吗？', '把相机放稳，等车子进弯再按快门。'],
  ['想把桥上的路灯也拍进去。', '往左挪一点，桥下还能留出一截倒影。'],
  ['夜景拍出来怎么总是糊的？', '手持拍摄时，可以先试试 1/60 秒。'],
  ['人走过去还是虚的。', '把快门调到 1/125 秒，再把感光度提一档。'],
  ['路灯变得特别亮。', '曝光补偿往下调一点，看看灯罩的边缘。'],
];
const trail: Turn[] = [
  ['背包装好有四公斤，重吗？', '先背着在楼下走一圈，看看肩带勒不勒。'],
  ['水放在哪边？', '两侧各放一瓶，拿起来方便，也不容易偏。'],
  ['中午想带自己做的三明治。', '装进小盒子，放在背包上面就不会压扁。'],
  // The same character counts as the outgoing night-photo questions.
  ['外套放在最上面会不会掉？', '卷紧一点，放在拉链里面就不会掉。'],
  ['山顶能坐下来休息吗？', '可以。树下有块草地，记得带坐垫。'],
  ['带一张小坐垫，能塞进去。', '卷起来插在侧袋里，拿的时候方便些。'],
  ['下午想顺路去河边看日落。', '下山后往西走，堤岸上能看见夕阳。'],
  ['那我明早早点出门。', '今晚就把背包装好，明早拎起来就能走。'],
];
const brew: Turn[] = [
  ['新买了一个手冲壶，第一次用。', '先只倒水练习，看看水柱落在哪里。'],
  ['水温和研磨度怎么配？', '中烘豆可以从九十度、中等研磨开始。'],
  ['一人份放多少？', '先称十五克豆子，准备二百二十五克水。'],
  ['能直接把滤杯放在马克杯上吗？', '可以。先冲洗滤纸，倒掉杯里用来预热的水。'],
  ['水分几次倒？', '先用少量水润湿咖啡粉，再分两次注水。'],
  ['水怎么一下就漏完了？', '下一杯磨细一格，注水速度先保持不变。'],
  ['这次好一点，喝到最后有点涩。', '最后一段收小水流，尽量别冲到滤纸边上。'],
  ['放凉以后有股橘子味。', '等温度再低一点，试试看能不能尝到甜味。'],
  ['我想记一下今天的做法。', '把豆子、水温、刻度和时间记在一起。'],
  ['明早照着冲。', '把今天用的刻度拍下来，明天就不用重新找了。'],
  ['剩下半袋豆子怎么收？', '把袋口卷紧夹住，收进背光的柜子里。'],
  ['就放在杯子旁边吧。', '那里离水壶远一些就好。'],
];
const edits: Turn[] = [
  ['把进展再缩成一句。', '登录与订单接口联调完成，主流程回归测试通过。'],
  ['修复的数量得留着。', '已完成两项接口联调，修复 3 处问题并通过回归测试。'],
  ['下周计划分两点写。', '一是跟进上线前压测，二是补齐异常日志监控。'],
  ['再加上周五演示。', '周五演示登录和下单的完整流程。'],
  ['发邮件的标题怎么写？', '可以用「项目周报｜接口联调及回归进展」。'],
  ['落款就用名字可以吗？', '可以，另起一行署名就好。'],
  ['开头不用客套话。', '各位好，以下是本周进展和下周计划。'],
  [
    '能不能把下周计划放前面？',
    '可以，先列出需要大家配合的事项，再写本周进展。',
  ],
];

export function topic(f: number) {
  if (f < cameraChat) return ['晚上出门吹了会风', '/c/67ac9e41-8b2d-4f10-a91c'];
  if (f < hiking) return ['拍夜景的快门参数', '/c/67ad512e-b098-48c8-a633'];
  if (f < coffee) return ['周末短途徒步装备清单', '/c/9e41b2c0-7a12-43d8'];
  if (f < report) return ['手冲咖啡水温与研磨度', '/c/7a12a876-03d6-477d'];
  return ['精简本周工作周报', '/chat'];
}

// Question tops are expressed on a single vertical track. Both cuts to
// the archived longer replies leave space for the extra lines in the list.
function turns(s: Arrival) {
  const { f, run } = s;
  if (f < hiking)
    return nightPhotos.map((turn, i) => ({
      turn,
      top: 207 + run + (i - 5) * 192,
    }));
  const hikeTop = 178 + run - 1550;
  const reportTop = 78 + run - 3890;
  if (f < coffee) {
    return [
      { turn: null, top: hikeTop },
      ...trail.map((turn, i) => ({
        turn,
        top: hikeTop + (i < 2 ? 273 + 173 * i : 619 + 192 * (i - 2)),
      })),
    ];
  }
  if (f < report)
    return brew.map((turn, i) => ({
      turn,
      top: mix(
        hikeTop + (i - 9) * 192 + (i > 9 ? 81 : 0),
        reportTop + 273 + (i - 1) * 176,
        s.span(coffee + 2, report - 2),
      ),
    }));
  return [
    { turn: null, top: reportTop },
    ...edits.map((turn, i) => ({ turn, top: reportTop + 273 + i * 176 })),
  ];
}

function classicRows(
  parent: HTMLElement,
  green: HTMLElement,
  turn: Turn | null,
  top: number,
) {
  for (const [i, kind] of ['user', 'bot'].entries()) {
    const row = clone(green, '.cg23-row.' + kind);
    if (turn) get(row, '.cg23-text').replaceChildren(el('line', turn[i]));
    layer(row, 0, top + i * 88);
    parent.append(row);
  }
}

// While the column changes shape the question is positioned by its own
// measured width (translateX percentage), so every bubble ends at x=777.
function exchange(
  parent: HTMLElement,
  light: HTMLElement,
  green: HTMLElement,
  acts: HTMLElement,
  turn: Turn | null,
  top: number,
  s: Arrival,
) {
  const { f, span } = s;
  const paper = span(576, 589);
  const bubbleLight = span(576, 590);
  const align = span(616, 634);
  const rows = span(619, 639);
  const square = span(614, 631);
  const color = s.light < 0.4 ? '#f5f5f5' : tone('#0d0d0d', '#343541', rows);
  const group = el('pair');
  layer(group, 0, top);
  css(group, { width: '100%', color });
  const q = turn
    ? el('cg24-user-bubble', turn[0])
    : clone(light, '.cg24-user-bubble');
  const margin = mix(386, 366, paper);
  const half = (1920 - s.sidebar) / 2;
  const x = mix(half + margin, half - 313, align);
  const height = mix(57, 53, paper);
  layer(q, x, mix(0, 26, align));
  css(q, {
    transform: 'translateX(' + -100 * (1 - align) + '%)',
    width: 'max-content',
    maxWidth: 'none',
    color: bubbleLight < 0.36 ? '#f5f5f5' : tone('#0d0d0d', '#343541', rows),
    padding: '0 ' + px(mix(22, 20, paper) * (1 - align)),
    lineHeight: px(mix(height, 30, align)),
    fontSize: px(20 - 1.5 * paper - align),
    fontWeight: f < 583 ? '430' : '400',
    letterSpacing: px(0.2 * (1 - paper)),
    background:
      bubbleLight < 1
        ? tone('#303030', '#f4f4f4', bubbleLight)
        : tone('#f4f4f4', '#ffffff', align),
  });
  const av = clone(green, '.cg23-av.user');
  layer(av, half - 371, 27);
  av.style.opacity = String(span(623, 632));
  const answerY = mix(91 - 10 * paper, 88, align);
  for (const [i, start] of [0, answerY].entries()) {
    const band = el('band');
    layer(band, 0, start);
    css(band, {
      width: '100%',
      height: px(i ? 88 : answerY),
      background: i ? '#f7f7f8' : 'transparent',
      borderBottom: '1px solid #00000014',
      clipPath: 'inset(0 ' + 50 * (1 - rows) + '%)',
      opacity: String(rows),
    });
    group.append(band);
  }
  const reply = clone(light, '.cg24-bot-row');
  const bot = get(reply, '.cg24-bot-avatar');
  const side = 32 + 2 * square;
  const indent = mix(0, 48, paper) + 10 * square;
  layer(reply, half - margin - 5 * square, answerY + 26 * align);
  css(reply, { gap: '0', width: '742px' });
  css(bot, {
    width: px(side),
    height: px(side),
    opacity: String(paper),
    transform: 'translateX(' + px(-48 * (1 - paper)) + ')',
    borderRadius: px(16 - 13 * square),
    borderColor: 'rgba(0,0,0,' + 0.12 * (1 - square) + ')',
    background: tone('#ffffff', '#10a37f', square),
    marginRight: px(indent - side),
    marginTop: px(2 - square),
  });
  if (square >= 0.47) bot.replaceChildren(clone(green, '.cg23-av.bot svg'));
  const body = get(reply, '.cg24-bot-body');
  const tools =
    f < 583
      ? (acts.cloneNode(true) as HTMLElement)
      : get(body, '.cg24-bot-acts');
  if (turn) body.replaceChildren(el('line', turn[1]), tools);
  css(body, {
    color,
    fontSize: px(20 - 1.5 * paper - rows),
    lineHeight: px(34 - 3 * paper - rows),
    gap: px(14 - 3 * paper),
  });
  tools.style.opacity = String(1 - span(616, 627));
  const thumbs = clone(green, '.cg23-thumbs');
  layer(thumbs, half + 331, answerY + 26 * align + 2);
  thumbs.style.opacity = String(span(627, 637));
  group.append(q, av, reply, thumbs);
  parent.append(group);
}

export function scroll(
  root: HTMLElement,
  light: HTMLElement,
  green: HTMLElement,
  s: Arrival,
) {
  const viewport = get(root, '.cg26-thread-viewport');
  if (s.f < cameraChat) {
    const early = el('cg26-user-bubble', '刚下楼，今天风还挺大的。');
    layer(early, 0, 15 + s.run - 134);
    css(early, { left: 'auto', right: 'calc(50% - 386px)' });
    viewport.append(early);
    return;
  }
  const acts = get(viewport, '.cg26-reply-acts');
  const start = 134 - 56 * s.span(614, 631);
  const end = s.stripY - 20 - 22 * s.compress;
  const column = el('cg23-app');
  layer(column, 0, -start);
  css(column, {
    width: '100%',
    overflow: 'visible',
    background: 'transparent',
    fontFamily: s.f < report ? 'var(--font-ui)' : 'var(--font-win10)',
  });
  css(viewport, {
    top: px(start - 78),
    bottom: 'auto',
    height: px(end - start),
    maskImage:
      'linear-gradient(black calc(100% - ' +
      px(20 + s.compress * 25 - 18 * s.leave) +
      '),transparent)',
  });
  viewport.replaceChildren(column);
  for (const { turn, top } of turns(s)) {
    if (top + 284 < start || top > end) continue;
    if (s.f >= report) classicRows(column, green, turn, top);
    else exchange(column, light, green, acts, turn, top, s);
  }
}
