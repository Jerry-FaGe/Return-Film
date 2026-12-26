import { coffee, report, type Arrival } from '../timeline';
import { clone, css, el, get, layer, px, tone, y } from './dom';
import { topic } from './Scroll';

const older = [
  '相机背带怎么穿',
  '备份存储卡',
  '下雨天的室内去处',
  '旧书交换活动',
  '山脚下的公交站',
  '周末短途徒步装备清单',
  '把会议纪要整理成待办',
  '骑行路线',
  '火车上能带咖啡豆吗',
  '手磨刻度怎么调',
  '手冲滤纸的尺寸',
  '手冲咖啡水温与研磨度',
  '解释一下 HTTP/3 的区别',
  'Excel 透视表按月汇总',
  '瓷杯上的茶渍',
  '旧书架的尺寸',
  '拍立得相纸怎么放',
  '会议室预订表',
  '夏天的冷泡茶',
  '洗衣机预约时间',
  '周日的展览',
  '单反相机快门优先',
  '街角书店营业时间',
  '把照片按月份分组',
  '表格里空白行怎么删',
  '租单车的押金',
  '自制冰拿铁',
  '通勤路线对比',
  '面试邮件回复',
];
const firstChats = [
  '精简本周工作周报',
  'Python 批量重命名脚本',
  '咖啡豆烘焙度区别',
];

export function sidebar(
  root: HTMLElement,
  light: HTMLElement,
  green: HTMLElement,
  s: Arrival,
) {
  const { f, span, history } = s;
  const side = get(root, '.cx-sidebar');
  const shift = s.sideOut;
  css(side, {
    left: px(-shift),
    background: tone('#171717', '#f9f9f9', s.sideLight),
    borderRight: '1px solid rgba(0,0,0,' + 0.06 * s.sideLight + ')',
  });
  const main = get(root, '.cx-main');
  main.style.left = px(s.sidebar - shift);
  const darken = span(614, 627);
  if (darken) {
    side.style.background = tone('#f9f9f9', '#202123', darken);
    side.style.borderRight = '0';
  }
  const nav = get(side, '.web-nav');
  const profile = get(side, '.cg26-profile');
  const simple = s.sideLight;
  const fold = span(611, 632);
  const newTop = 346 - 141 * simple - 65 * fold;
  // The lower clip of the tools and the top clip of the history follow
  // the same edge. Keep a gutter even while the last GPTs row retracts.
  const navHeight = newTop - 90 - 8;
  css(nav, { height: px(navHeight), overflow: 'hidden' });
  const bottom = 962 - 167 * span(619, 640);
  const tape = get(side, '.archive-list');
  css(tape, {
    top: px(newTop - 78),
    height: px(bottom - newTop),
    maskImage:
      'linear-gradient(transparent,black 14px,black calc(100% - 65px),transparent)',
  });
  const dated = get(side, '.dated-chats');
  css(dated, { top: px(262 - history - newTop) });
  const [active] = topic(f);
  for (const row of Array.from(
    dated.querySelectorAll<HTMLElement>('.cg26-chat-item'),
  )) {
    row.classList.toggle('active', row.textContent === active);
  }
  if (f >= 580) {
    const logo = get(light, '.cg24-sb-top');
    nav.replaceChildren(
      logo,
      ...Array.from(light.querySelectorAll('.cg24-brand-row')),
    );
    css(nav, { transform: y(-153 * fold) });
    profile.replaceWith(get(light, '.cg24-profile'));
    const team = get(side, '.cg24-profile');
    css(team, {
      position: 'absolute',
      bottom: px(12 - 74 * span(612, 624)),
      left: '10px',
      right: '10px',
    });
    if (f >= 619) {
      const add = get(green, '.cg23-new-btn');
      layer(add, 8, 8 - 60 * (1 - span(619, 630)));
      css(add, { right: '8px', fontWeight: '400' });
      const actions = get(green, '.cg23-sb-footer');
      css(actions, {
        position: 'absolute',
        bottom: px(8 - 229 * (1 - span(619, 640))),
        left: '8px',
        right: '8px',
        fontWeight: '400',
        fontFamily: 'var(--font-win10)',
      });
      side.append(add, actions);
    }
  }
  // Continue the existing V9 row positions. The oldest three sit on a
  // 46 px pitch. Once they pass the window there are no more sessions.
  const darkPanel = darken > 0.5 || s.sideLight < 0.5;
  const textColor = darkPanel ? '#ececf1' : '#1f1f1f';
  const activeColor =
    darken > 0.5 ? '#343541' : s.sideLight < 0.5 ? '#262626' : '#ececec';
  if (f >= 575) dated.remove();
  const names = [...older, ...firstChats];
  for (const [i, name] of names.entries()) {
    const oldest = i >= older.length;
    const center =
      (oldest ? 1642 + 46 * (i - older.length) : 598 + 36 * i) - history;
    if (center < newTop - 23 || center > bottom + 23) continue;
    if (f >= 580 && f < coffee && (i === 4 || i === 7)) {
      const label = el('cg24-sec-lbl', i === 4 ? 'Today' : 'Previous 7 Days');
      layer(label, 10, center - newTop - 22);
      tape.append(label);
      continue;
    }
    const height = 36 + 6 * fold;
    const row = el('cg24-chat-item');
    const selected = name === active;
    layer(row, 10 - 2 * fold, center - newTop - height / 2);
    css(row, {
      right: px(10 - 2 * fold),
      height: px(height),
      color: textColor,
      background: selected ? activeColor : 'transparent',
      borderRadius: px(10 - 2 * simple - 2 * fold),
      fontFamily: darken > 0.5 ? 'var(--font-win10)' : 'var(--font-ui)',
      fontWeight: selected && darken < 0.5 ? '500' : '400',
      paddingLeft: px(10 + fold),
      fontSize: px(14.5 - 0.5 * simple),
      opacity: String(span(554, 564)),
    });
    const mark = clone(green, '.cg23-hist-item svg');
    css(mark, {
      width: px(15 * fold),
      marginRight: px(11 * fold),
      opacity: String(fold),
    });
    row.append(mark, el('name', name));
    tape.append(row);
  }
  if (f >= report) side.style.fontFamily = 'var(--font-win10)';
}
