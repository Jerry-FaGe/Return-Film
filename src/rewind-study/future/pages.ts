import type { Conversation } from './history';
import { distance, ease } from '../timeline';

// The vertical pitch is the measured space to the next prompt, including
// controls and any receipt. Earlier turns are ordered nearest to farthest.
type Line = [pitch: number, question: string, answer: string, record?: string];
type Page = { entry: number; above: Line[]; below?: Line };
const pages: Record<number, Page> = {
  140: {
    entry: 274,
    above: [
      [243, '从桥下走过去远吗？', '沿着河堤一直走，半小时就能到。'],
      [
        274,
        '那边能铺野餐垫吗？',
        '过了桥往左走。树下那块草地不晒，离水边也有一段距离。',
        '已查看沿河步道地图',
      ],
      [239, '河边的风大不大？', '早上风小。下午两点以后，帽子最好有根带子。'],
    ],
  },
  164: {
    entry: 275,
    above: [
      [231, '窗外的月亮拍出来怎么是白的？', '点一下月亮，再把曝光往下拉两格。'],
      [
        245,
        '要不要用三脚架？',
        '可以把相机放在窗台上，打开两秒定时。\n按完快门就松手，别碰桌子。',
      ],
      [237, '今晚从哪边能看到？', '东边。等它越过楼顶，就不用隔着树枝拍了。'],
    ],
  },
  182: {
    entry: 247,
    above: [
      [230, '背面留多少地方写地址？', '靠右留一半。邮票贴在右上角。'],
      [
        247,
        '上次印的是多大的？',
        '那批是六寸，四周各留了半厘米白边。',
        '已查看冲印记录',
      ],
      [221, '再印几张寄给朋友。', '好，把要用的照片放到同一个相册里吧。'],
    ],
    below: [365, '字写在哪儿？', '第二张的云下面正好有一小块空白。'],
  },
  196: {
    entry: 162,
    above: [
      [219, '水费也是按月交吗？', '是。电费和水费的扣款日差两天。'],
      [
        242,
        '这两笔看起来一样。',
        '一笔是上个月补扣的，账单上有两个月份。',
        '已核对两笔扣款',
      ],
      [212, '还缺哪张？', '四月份的水费单还没找到。'],
    ],
    below: [367, '多出来的主要是电费？', '对。那两个月的用水量几乎一样。'],
  },
  209: {
    entry: 98,
    above: [
      [221, '周日几点闭馆？', '五点半闭馆，五点停止入场。'],
      [
        247,
        '临展在几楼？',
        '二楼东厅。进门左边的楼梯可以直接上去。',
        '已查阅展厅平面图',
      ],
      [225, '票里包括临展吗？', '包括，进去时再扫一次票就可以。'],
    ],
    below: [
      366,
      '帮我留十分钟取包。',
      '那就五点一刻从展厅出来，寄存柜在一楼。',
      '已更新离馆提醒',
    ],
  },
  224: {
    entry: 86,
    above: [
      [220, '周三早上还有会吗？', '还有一个，九点半到十点。'],
      [
        272,
        '把取眼镜的提醒挪到周四下午。',
        '挪到两点了。店里六点关门，来得及。',
        '已更新日历',
      ],
      [212, '周二的快递几点到？', '预约的是上午十点到十二点。'],
    ],
    below: [
      359,
      '那天还要早起吗？',
      '不用。闹钟还是按工作日响，记得关掉周四那一次。',
    ],
  },
  245: {
    entry: 224,
    above: [
      [
        213,
        '我想先按天把照片排好。',
        '可以给文件名加上日期，这样原来的名字也在。',
      ],
      [
        253,
        '哪些照片有拍摄时间？',
        '相机拍的都有，另外几张是聊天里存下来的。',
        '已读取图像信息　37 张照片',
      ],
      [213, '先试这一个文件夹。', '好。只检查这里，不搜索子目录。'],
    ],
  },
  256: {
    entry: 208,
    above: [
      [212, '还差几件？', '厨房的窗户，还有大门。'],
      [225, '备用钥匙呢？', '你出门前说放进了背包内袋。'],
      [
        244,
        '阳台上还有衣服吗？',
        '床单刚收了，窗边还挂着一条毛巾。',
        '已查看阳台照片',
      ],
    ],
  },
  266: {
    entry: 204,
    above: [
      [210, '拍糊的都去掉。', '去掉了三张，剩下的都很清楚。'],
      [
        240,
        '照片里有小船的是哪组？',
        '沿岸往西走的那一组，最后一张还拍到了灯塔。',
        '已筛选海边相册',
      ],
      [215, '能按拍摄顺序看吗？', '已经按时间排好了，最早的一张在前面。'],
    ],
    below: [335, '哪张最适合做桌面？', '第三张。左边那片天可以放图标。'],
  },
  275: {
    entry: 183,
    above: [
      [
        210,
        '先看看下载文件夹有多大。',
        '一共 14.6 GB，大部分是视频。',
        '已统计文件大小',
      ],
      [
        240,
        '压缩包还要留吗？',
        '两个已经解压了，另外一个还没有打开过。',
        '已比对解压目录',
      ],
      [212, '桌面也一起搬过去吧。', '好的，快捷方式单独放。'],
    ],
    below: [367, '重复的先别删。', '好，只列出路径，不改动文件。'],
  },
  284: {
    entry: 164,
    above: [
      [209, '把通话录音排除掉。', '现在只剩录音机里保存的文件了。', '录音机'],
      [
        218,
        '这个月的也备份了吗？',
        '已经备份到昨天晚上，今天新录的一条还在手机里。',
      ],
      [
        232,
        '最长的那段有多久？',
        '四十七分钟，是星期五的排练。',
        '已查看录音属性',
      ],
    ],
    below: [358, '给六月单建一个目录。', '已经按日期放好了，文件名没有改。'],
  },
  292: {
    entry: 151,
    above: [
      [214, '能看清最后两行吗？', '能。纸角折起来的那个字是「灯」。'],
      [
        231,
        '这几页按什么顺序排？',
        '看页脚的铅笔字，第二张放到最前面。',
        '已识别手写页码',
      ],
      [210, '哪一张需要重拍？', '第三张有点背光，右下角也没拍全。'],
    ],
    below: [331, '最后两个字也留着吧。', '好，落款单独占一行。'],
  },
  299: {
    entry: 138 + (distance(299) - distance(308)) * 0.43,
    above: [],
    below: [
      389,
      '日期不详的有多少？',
      '十九张。可以先按原文件名排，等你认出来再补日期。',
      '已查看文件属性　19 个文件',
    ],
  },
};
export type TurnData = {
  item: Conversation;
  y: number;
  u: number;
  cut: number;
  bubble: number;
  record?: string;
};

function opening(item: Conversation, f: number, pos: number): TurnData[] {
  const raw = pos - item.offset;
  const edge = (start: number, carry: number) =>
    Math.min(raw, start) + Math.max(raw - start, 0) * carry;
  if (item.at === 80) {
    const [porridge, greens] = item.answer.split('\n');
    const y = edge(418, 0.58);
    return [
      {
        item: { ...item, answer: porridge },
        y,
        u: 0,
        cut: ease(f, 102, 110),
        bubble: 0,
      },
      {
        item: { ...item, question: '青菜什么时候放？', answer: greens },
        y: y + 246,
        u: 0,
        cut: ease(f, 91, 100),
        bubble: ease(f, 98, 105),
      },
    ];
  }
  if (item.kind === 'mint')
    return [
      {
        item,
        y: edge(512, 0.22),
        u: 0,
        cut: ease(raw, 481, 670),
        bubble: ease(raw, 639, 800),
      },
    ];
  return [
    {
      item,
      y: edge(418, 0.66),
      u: 0,
      cut: ease(raw, 359, 519),
      bubble: ease(raw, 489, 639),
    },
  ];
}

// Reuse the accelerating clock without easing in after selection. The new
// page opens partway down its own history. Match the prompt baselines on
// either side of the cut, rather than taking each page back to its top.
export function turns(item: Conversation, f: number, pos: number): TurnData[] {
  if (item.at < 140) return opening(item, f, pos);
  const { entry, above, below } = pages[item.at];
  const d = pos - distance(item.at);
  const week = item.kind === 'week',
    disk = item.kind === 'disk';
  const y =
    entry +
    (week
      ? (d * 190) / (distance(232) - distance(224)) +
        Math.max(0, pos - distance(232)) * 0.22
      : disk
        ? d * 0.43
        : d);
  const prose = item.kind === 'prose';
  const u = week
    ? 0.76 * ease(f, 230, 240) + 0.24 * ease(f, 241, 245)
    : disk || prose
      ? 0
      : ease(
          d,
          item.kind === 'prints' ? 83 : 56,
          item.kind === 'list' && item.at === 140 ? 394 : 347,
        );
  const cut = week || disk ? 0 : prose ? ease(d, 82, 422) : ease(d, 325, 432);
  const bubble = week || disk ? 0 : ease(d, 400, 492);
  let row = y;
  const result: TurnData[] = [];
  for (const [pitch, question, answer, record] of above) {
    row -= pitch;
    result.push({
      item: { ...item, kind: 'chat', question, answer },
      y: row,
      u: 0,
      cut: 0,
      bubble: 0,
      record,
    });
  }
  result.push({ item, y, u, cut, bubble });
  if (below) {
    const [pitch, question, answer, record] = below;
    const end = disk
      ? distance(306) - distance(item.at)
      : Math.max(116, 655 - entry - pitch + 85);
    result.push({
      item: { ...item, kind: 'chat', question, answer },
      y: y + pitch,
      u: 0,
      cut: ease(d, 0.12 * end, 0.73 * end),
      bubble: ease(d, 0.67 * end, end),
      record,
    });
  }
  return result;
}
