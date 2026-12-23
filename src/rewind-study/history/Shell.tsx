import { useLayoutEffect, useRef } from 'react';
import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
} from 'remotion';
import codex from '../../../docs/rewind/history/preview/01-2026-12-codex-astra.html';
import web from '../../../docs/rewind/history/preview/02-2026-02-chatgpt-4o.html';

import {
  files,
  astra,
  night,
  archiveTop,
  conversationTop,
  viewportBottom,
  webHeader,
  firstChat,
  rebuild,
  type Frame,
} from '../timeline';

import { chatAt, photoChat, trainChat, type Chat } from './pages';

function get(root: ParentNode, selector: string) {
  const node = root.querySelector<HTMLElement>(selector);
  if (!node) throw new Error('Missing artwork element ' + selector);
  return node;
}
function el(className: string, text = '') {
  const node = document.createElement('div');
  node.className = className;
  if (text) node.textContent = text;
  return node;
}
const px = (n: number) => n + 'px';
const y = (n: number) => 'translateY(' + px(n) + ')';
const css = (node: HTMLElement, styles: Partial<CSSStyleDeclaration>) =>
  Object.assign(node.style, styles);
const layer = (node: HTMLElement, x: number, top: number) =>
  css(node, { position: 'absolute', left: px(x), top: px(top), margin: '0' });

const hd = '整理旧硬盘里的照片',
  duplicates = '照片重名怎么办',
  fix = '修复光标闪烁不同步';
// Heights here are row centres on the moving tape, not screen coordinates.
// The first group continues the exact spacing of the V4 project list.
const extra = [
  '旧相机的电池',
  '整理手写笔记',
  '#最近的聊天',
  '关掉开机提示',
  '相册跨页排版',
  '冲洗底片的店',
  photoChat.name,
  '两种相纸的区别',
  '整理外婆的菜谱',
  '给朋友的搬家清单',
  '周末短途旅行',
  trainChat.name,
  '码头到车站怎么走',
  '泡茶用的保温杯',
  '给窗台装遮阳帘',
  '香草怎么分盆',
  '阳台罗勒换盆',
  '花盆底下的水印',
  '一个人的晚餐',
  '春天的书单',
  '修台灯的开关',
  '单车换挡的声音',
  '路灯下拍人像',
];
const sessions: [number, string][] = [
  [126.8, '#项目'],
  [160.8, '/工作'],
  [195.8, '/随手记'],
  [230.8, '/个人空间'],
  [264.8, hd],
  [300.8, '备份手机录音'],
  [355.8, '#日常'],
  [390.8, '下周的日程'],
  [426.8, '买个静音机械键盘'],
  [461.8, '阅读清单'],
  [500, '旧电脑迁移'],
  [536, '给照片补日期'],
  [573, '#个人空间'],
  [609, '备份到移动硬盘'],
  [646, duplicates],
  [683, '批量整理相册'],
  [720, '便签导出'],
  [757, '窗口恢复上次位置'],
  [795, '#项目'],
  [832.5, '/工作'],
  [869.5, '/随手记'],
  [906.5, '/个人空间'],
  [942.5, fix],
  [979.5, '整理桌面文件'],
  [1038, '#日常'],
  [1075, '下周的日程'],
  [1112, '阅读清单'],
  ...extra.map((title, i): [number, string] => [1148 + i * 36, title]),
];

const listTop = (s: Frame) => 109 + 36 * s.span(308, 321) + 201 * s.nav;
function projectList(root: HTMLElement, s: Frame, active: string) {
  const { span, cursor } = s;
  const bar = get(root, '.cx-sidebar');
  const rail = span(310, 332);
  const folder = Array.from(bar.querySelectorAll<HTMLElement>('.cx-proj'));
  const dot = get(bar, '.cx-dot');
  bar
    .querySelectorAll('.cx-item,.cx-proj,.cx-sec')
    .forEach((node) => node.remove());
  const top = listTop(s);
  const surfaceTop = s.f < rebuild ? 44 - 4 * rail : s.browserTop;
  const list = el('archive-list');
  layer(list, 0, top - surfaceTop);
  const end = 438 + 507 * span(308, 329) + (s.f >= rebuild ? 18 * s.nav : 0);
  css(list, {
    width: '100%',
    // Reserve the profile footer before the account moves in from below.
    height: px(end - top + 55 - 56 * span(356, 365)),
    overflow: 'hidden',
    maskImage:
      'linear-gradient(transparent,black 14px,black calc(100% - 65px),transparent)',
  });
  bar.append(list);
  for (const [centre, title] of sessions) {
    const cy = centre - cursor;
    if (cy < top - 23 || cy > end + 58) continue;
    const project = title.startsWith('/');
    const heading = title.startsWith('#');
    const label =
      title === fix && s.f < astra ? '逐帧预览' : title.replace(/^[#/]/, '');
    const normal =
      heading || project || (centre >= 355 && centre < 573) || centre > 1000;
    const node = project
      ? (folder[['工作', '随手记', '个人空间'].indexOf(label)].cloneNode(
          true,
        ) as HTMLElement)
      : el(heading ? 'cx-sec' : 'cx-item', label);
    const h = 37 - s.surface;
    layer(node, 10, cy - top - h / 2);
    css(node, {
      height: px(h),
      right: '10px',
      paddingLeft: px(normal ? 10 : 10 + (24 + 4 * rail) * (1 - s.surface)),
      fontWeight: s.f >= firstChat ? (active === label ? '500' : '400') : '',
      fontSize: px(
        ((heading ? 13 : 15) + (heading ? 2.5 : project ? 1.5 : 1) * rail) *
          (1 - s.surface) +
          (heading ? 12.5 : 14.5) * s.surface,
      ),
    });
    if (active === label) {
      node.classList.add('cur');
      if (s.f < firstChat) node.append(dot);
    }
    list.append(node);
  }
}

function client(root: HTMLElement, s: Frame) {
  const { f, span } = s;
  const rail = span(310, 332),
    head = span(308, 327);
  const width = 272 + 74 * rail,
    top = 44 - 4 * rail;
  const title =
    f < files
      ? hd
      : f < astra
        ? duplicates
        : f < firstChat
          ? fix
          : f < night
            ? chatAt(f).name
            : '';
  const main = get(root, '.cx-main');
  css(main, {
    left: px(width),
    top: px(top),
    borderRadius: px(14 * rail) + ' 0 0 0',
    background:
      'rgb(' +
      (27 - 2 * rail) +
      ',' +
      (27 - 2 * rail) +
      ',' +
      (30 - 5 * rail) +
      ')',
  });
  css(get(root, '.cx-sidebar'), {
    left: px(60 * rail),
    width: px(width - 60 * rail),
    top: px(top),
    borderRight: '1px solid rgba(255,255,255,' + 0.075 * (1 - rail) + ')',
  });
  css(get(root, '.cx-rail'), { left: px(60 * (rail - 1)), top: px(top) });
  const avatar = get(root, '.cx-rail-avatar');
  css(avatar, {
    position: 'absolute',
    bottom: px(13 + 3 * rail),
    left: px(18 + 60 * (1 - rail) - 4 * rail),
    margin: '0',
    zIndex: '3',
  });
  const brand = get(root, '.cx-brand');
  css(brand, { visibility: f < 324 ? 'hidden' : 'visible' });
  const add = get(root, '.cx-new');
  const rise = span(310, 324);
  css(add, {
    transform: y(-50 * (1 - rise)),
    border: '1px solid rgba(255,255,255,' + 0.075 * (1 - rise) + ')',
    borderRadius: '9px',
    width: px(207 + 43 * rise),
    height: px(36 + 4 * rise),
    fontSize: px(15 + 1.5 * rise),
  });
  if (f < 320) add.lastChild!.textContent = '新会话';
  const search = get(root, '.cx-brand-acts').lastElementChild!.cloneNode(
    true,
  ) as SVGElement;
  if (f < 324) {
    const slot = el('old-search');
    slot.append(search);
    layer(slot, 235 + rail * 12, 22 + 6 * rise);
    slot.style.color = '#8c9aaf';
    add.parentElement!.append(slot);
  }
  projectList(root, s, title);
  const bar = get(root, '.cx-titlebar');
  css(bar, {
    height: px(top),
    borderBottom: '1px solid rgba(255,255,255,' + 0.08 * (1 - head) + ')',
  });
  bar
    .querySelectorAll<SVGElement>(':scope > svg')
    .forEach(
      (svg) =>
        (svg.style.transform =
          'translateX(' + px(125 * (1 - span(317, 324))) + ')'),
    );
  bar.querySelectorAll<HTMLElement>(':scope > span').forEach((item, i) => {
    const reveal = span(322 + i * 1.55, 327 + i * 1.55);
    css(item, {
      clipPath: 'inset(0 ' + (100 - 100 * reveal) + '% 0 0)',
      transform: y(-7 * (1 - reveal)),
    });
  });
  const header = get(root, '.cx-hdr');
  root.append(header);
  layer(header, 255 + 121 * head, 54 * head);
  css(header, {
    height: px(44 - 4 * head),
    right: px(144 - 144 * head),
    paddingLeft: '0',
    paddingRight: px(17 + 13 * head),
    gap: px(8 + 8 * head),
    whiteSpace: 'nowrap',
  });
  const topic = get(header, 'strong');
  topic.textContent = title;
  css(topic, {
    fontSize: px(15 + 3 * head),
    fontWeight: String(475 + 75 * head),
  });
  css(get(header, '.cx-hdr-proj'), { fontSize: px(14 + 2 * head) });
  const actions = get(header, '.cx-hdr-right');
  css(actions, { transform: y(37 * head * (1 - head)) });
  if (f < 318) get(header, '.cx-hdr-pill').textContent = '本地目录';
  const thread = get(root, '.cx-scroll');
  if (f < astra || f >= firstChat) {
    thread.remove();
    return;
  }
  // Narrow this same column as the project rail gives way to the browser.
  const viewport = el('messages');
  const inset = 68 - 12 * s.surface;
  layer(viewport, 0, inset);
  css(viewport, {
    right: '0',
    bottom: '224px',
    overflow: 'hidden',
    maskImage: 'linear-gradient(black calc(100% - 15px),transparent)',
  });
  main.append(viewport);
  css(thread, {
    position: 'relative',
    maxWidth: px(1060 - 220 * s.morph(0, 0, 1)),
    transform: y(s.bubble - 166 - (s.browserTop - 40) - (inset - 68)),
  });
  viewport.append(thread);
  const earlier = el(
    'cx-user-msg',
    '先停在最后一个字打完的地方，我想逐帧看一遍。',
  );
  css(earlier, { position: 'absolute', top: '-164px', right: '34px' });
  const response = el(
    'cx-bot-msg',
    '预览停好了。用左右方向键可以往前、往后看。',
  );
  css(response, { position: 'absolute', top: '-79px', left: '34px' });
  response.append(get(thread, '.cx-msg-acts').cloneNode(true));
  const firstRequest = el(
    'cx-user-msg',
    '预览里的光标每次都从头闪，能查一下吗？',
  );
  const result = el(
    'cx-bot-msg',
    '可以。我先找到输入结束的位置，再对照前后两帧。',
  );
  layer(result, 34, -271);
  result.append(get(thread, '.cx-msg-acts').cloneNode(true));
  css(firstRequest, { position: 'absolute', top: '-356px', right: '34px' });
  thread.append(firstRequest, result, earlier, response);
}

// Keep one desktop and one workspace boundary. Attach individual parts from
// the browser markup to it while the Codex conversation is still moving.
function rebuildWindow(root: HTMLElement, source: HTMLElement, s: Frame) {
  const { f, span, surface, railOut, sidebar, browserTop, nav } = s;
  const body = get(root, '.codex-shell');
  const main = get(body, '.cx-main');
  const rail = get(body, '.cx-rail');
  const left = 60 * (1 - railOut);
  const surfaceColor = 25 + 8 * surface;
  const matte = 'rgb(' + Array(3).fill(surfaceColor).join(',') + ')';
  css(main, {
    left: px(left + sidebar),
    top: px(browserTop),
    background: matte,
    borderRadius: px(14 * (1 - surface)) + ' 0 0 0',
    overflow: 'hidden',
  });
  css(rail, { left: px(left - 60), top: px(browserTop) });
  const side = get(body, '.cx-sidebar');
  css(side, {
    left: px(left),
    width: px(sidebar),
    top: px(browserTop),
    overflow: 'hidden',
    background:
      'rgb(' +
      Array(3)
        .fill(21 + 2 * surface)
        .join(',') +
      ')',
    borderRight: '1px solid rgba(255,255,255,' + 0.05 * surface + ')',
  });
  const brandOut = span(354, 362);
  const brand = get(side, '.cx-brand'),
    add = get(side, '.cx-new');
  brand.style.transform = y(-60 * brandOut);
  if (f >= 362) brand.remove();
  css(add, {
    position: 'absolute',
    left: '10px',
    top: px(60 - 44 * brandOut),
    transform: y(-64 * span(359, 364)),
    clipPath: 'inset(0 0 0 0)',
  });
  if (f >= 364) add.remove();

  // Two nested edges reveal the tab strip and omnibox in succession.
  const bar = get(root, '.cx-titlebar');
  bar.style.transform = y(-40 * span(rebuild, 357));
  const browser = get(source, '.edge-window');
  const app = get(browser, '.cg26-app');
  app.remove();
  body.append(browser);
  layer(browser, 0, 0);
  css(browser, { right: '0', height: px(browserTop), zIndex: '4' });
  const tabs = get(browser, '.edge-tabs');
  const tools = get(browser, '.edge-toolbar');
  const tabHeight = 38 * span(355, 364);
  css(tabs, {
    position: 'absolute',
    left: '0',
    right: '0',
    top: px(tabHeight - 38),
    zIndex: '2',
  });
  css(tools, {
    position: 'absolute',
    left: '0',
    right: '0',
    top: px(tabHeight - 40 + 40 * span(361, 370)),
    clipPath: 'inset(' + px(40 * (1 - span(361, 370))) + ' 0 0 0)',
  });
  if (f < firstChat) {
    get(tabs, '.edge-tab-title').textContent = '修复光标闪烁不同步 - ChatGPT';
    get(tools, '.path').textContent = '/c/69a03825-b43f-40c4-a2f0';
  } else if (f < night) {
    get(tabs, '.edge-tab-title').textContent = chatAt(f).name + ' - ChatGPT';
    get(tools, '.path').textContent = '/c/' + chatAt(f).route;
  }
  const title = get(root, '.cx-hdr');
  const swap = span(356, 364);
  css(title, {
    left: px(left + sidebar + 30),
    top: px(browserTop + 14 - 54 * swap),
    clipPath: 'inset(' + px(40 * swap) + ' 0 0 0)',
  });
  if (f >= firstChat) title.remove();
  const picker = get(app, '.cg26-header');
  if (f < night) get(picker, '.sub').remove();
  if (f >= firstChat) {
    const enter = span(363, 370);
    css(picker, { background: matte, transform: y(-56 * (1 - enter)) });
    main.append(picker);
  }
  const sideTools = get(app, '.cg26-sidebar');
  const webLogo = get(sideTools, '.cg26-sb-top');
  const webLinks = get(sideTools, '.cg26-nav');
  const navPanel = el('web-nav');
  navPanel.append(webLogo, webLinks);
  side.append(navPanel);
  layer(navPanel, 10, 12);
  const intro = span(363, 366);
  css(navPanel, {
    right: '10px',
    overflow: 'hidden',
    height: px(40 * intro + 198 * nav),
  });
  webLogo.style.transform = y(-40 * (1 - intro));
  const profile = get(sideTools, '.cg26-profile');
  side.append(profile);
  css(profile, {
    position: 'absolute',
    bottom: px(12 - 64 * (1 - span(360, 369))),
    left: '10px',
    right: '10px',
  });
  const avatar = get(rail, '.cx-rail-avatar');
  avatar.style.transform = y(58 * span(353, 360));
  // The preceding row is centred at 1940; "Today" follows its lower
  // edge at 1958. Mount while still beyond the list viewport. Changing the
  // selection never changes the DOM order, the clip or the scroll origin.
  const tape = get(side, '.archive-list');
  const dated = el('dated-chats');
  if (f < night)
    get(sideTools, '.cg26-chat-item.active').classList.remove('active');
  dated.append(
    ...Array.from(sideTools.querySelectorAll('.cg26-sec-lbl,.cg26-chat-item')),
  );
  layer(dated, 10, archiveTop - s.cursor - listTop(s));
  css(dated, { right: '10px', fontWeight: '400', color: '#ececec' });
  tape.append(dated);
  // Transfer focus to the already running browser. The taskbar re-centres
  // only as the fifth app vacates its slot.
  const icons = root.querySelectorAll<HTMLElement>('.w11-app');
  const close = span(359, 372);
  if (f >= 359) {
    icons[3].classList.add('active');
    icons[4].classList.remove('active');
  }
  css(icons[4], {
    width: px(44 * (1 - close)),
    overflow: 'hidden',
    marginLeft: px(-10 * close),
    transform: y(29 * close),
  });
  if (f >= firstChat) webThread(main, app, s);
}

function conversation(acts: HTMLElement, chat: Chat) {
  const thread = el('cg26-thread');
  for (const [question, answer, details] of chat.turns) {
    const user = el('cg26-user-bubble', question);
    const bot = el('cg26-bot-reply');
    const p = document.createElement('p');
    p.textContent = answer;
    bot.append(p);
    if (details) {
      const table = el('captions');
      for (const [label, value] of details) {
        const line = el('line');
        line.append(el('key', label), el('value', value));
        table.append(line);
      }
      bot.append(table);
    }
    bot.append(acts.cloneNode(true));
    thread.append(user, bot);
  }
  return thread;
}

function webThread(main: HTMLElement, app: HTMLElement, s: Frame) {
  // Keep the archived farewell intact, including the empty space after the moon.
  const daily = s.f < night;
  const viewport = daily
    ? el('cg26-thread-viewport')
    : get(app, '.cg26-thread-viewport');
  css(viewport, {
    position: 'absolute',
    inset: px(webHeader) + ' 0 ' + px(1024 - viewportBottom),
    color: '#ececec',
  });
  main.append(viewport);
  if (daily) {
    // Anchor the first question to screen coordinates even while the
    // address bar unfolds and the message column narrows.
    const thread = conversation(get(app, '.cg26-reply-acts'), chatAt(s.f));
    css(viewport, {
      justifyContent: 'flex-start',
      maskImage:
        'linear-gradient(black calc(100% - 38px),transparent calc(100% - 13px))',
    });
    css(thread, {
      maxWidth: px(820 + 200 * (1 - s.morph(0, 0, 1))),
      transform: y(conversationTop(s.f) - s.browserTop - webHeader),
    });
    viewport.append(thread);
    return;
  }
  viewport.style.maskImage =
    'linear-gradient(black calc(100% - 20px),transparent)';
  get(viewport, '.cg26-thread').style.transform = y(s.drift);
}

function composer(root: HTMLElement, source: HTMLElement, s: Frame) {
  const { f, span } = s;
  const box = get(root, '#composerBox');
  get(root, '.cx-bottom').remove();
  root.append(box);
  box.querySelector('.cx-input-area,.cg26-input-line')?.remove();
  root.querySelector('#thinkingStrip')?.remove();
  layer(box, s.left, s.top);
  const grey = s.morph(37, 43, 48);
  css(box, {
    width: px(s.width),
    height: px(s.height),
    borderRadius: px(s.radius),
    background:
      'rgb(' +
      grey +
      ',' +
      s.morph(38, 43, 48) +
      ',' +
      s.morph(42, 43, 48) +
      ')',
  });
  const controls = get(box, '.cx-controls');
  const layout = span(308, 329);
  css(controls, {
    left: px(12 + 6 * layout),
    bottom: px(s.morph(14, 14, 11)),
  });
  css(get(controls, '.cx-ctrl-left'), { gap: px(5 + 7 * layout) });
  css(get(controls, '.cx-perm'), { paddingInline: px(8 + 4 * layout) });
  css(get(controls, '.cx-send'), {
    background: `rgb(${237 + 18 * layout},${241 + 14 * layout},${250 + 5 * layout})`,
  });
  if (f < astra) {
    get(controls, '.cx-model-name').textContent = 'GPT-7';
    const effort = get(controls, '.cx-model-effort');
    effort.style.color = '#aab4c4';
    effort.textContent = 'High';
    css(get(controls, '.cx-model-entry'), { fontSize: '17px' });
  }
  css(get(controls, '.cx-ctx-ring'), {
    transform: 'translateX(' + px(9 * (1 - span(318, 335))) + ')',
  });
  if (f < rebuild) return;
  const layoutWeb = span(rebuild, 374);
  const modelOut = span(351, 360);
  const oldPermission = get(controls, '.cx-perm');
  const oldLeft = get(controls, '.cx-ctrl-left');
  const oldRight = get(controls, '.cx-ctrl-right');
  const browserRow = get(source, '.cg26-composer-row');
  const chips = Array.from(
    browserRow.querySelectorAll<HTMLElement>('.cg26-pill-btn'),
  );
  const borderAlpha = 0.12 - 0.02 * layoutWeb;
  css(box, {
    overflow: 'hidden',
    border: '1px solid rgba(255,255,255,' + borderAlpha + ')',
    boxShadow:
      '0 6px ' +
      px(20 + 4 * layoutWeb) +
      ' rgba(0,0,0,' +
      (0.12 + 0.1 * layoutWeb) +
      ')',
  });
  css(controls, {
    left: px(18 + 4 * layoutWeb),
    bottom: px(14 - 2 * layoutWeb),
  });
  oldLeft.style.gap = px(12 - 4 * layoutWeb);
  oldRight.style.gap = px(14 - 4 * layoutWeb);
  const plus = get(controls, '.cx-plus');
  const send = get(controls, '.cx-send');
  const size = 38 - 2 * layoutWeb;
  css(plus, { width: px(32 + 2 * layoutWeb) });
  css(send, { height: px(size), width: px(size) });
  for (const sel of ['.cx-model-entry', '.cx-ctx-ring']) {
    const model = get(controls, sel);
    css(model, {
      transform: y(48 * modelOut),
      clipPath: 'inset(0 0 ' + 100 * modelOut + '% 0)',
    });
  }
  if (f < 361) oldPermission.style.transform = y(47 * span(353, 361));
  else {
    oldPermission.remove();
    for (const [i, chip] of chips.entries()) {
      chip.style.transform = y(47 * (1 - span(360 + i * 2, 369 + i * 2)));
      oldLeft.append(chip);
    }
  }
  if (f >= 365) {
    plus.replaceWith(get(browserRow, '.cg26-tools-left .cg26-icon-btn'));
    get(controls, '.cx-mic').replaceWith(
      get(browserRow, '.cg26-tools-right .cg26-icon-btn'),
    );
    send.replaceChildren(
      ...Array.from(get(browserRow, '.cg26-send').childNodes),
    );
  }
  const foot = get(source, '.cg26-disclaimer');
  root.append(foot);
  css(foot, {
    position: 'absolute',
    bottom: '68px',
    left: px(s.left),
    width: px(s.width),
    transform: y(34 * (1 - span(366, 374))),
    clipPath: 'inset(0 0 ' + 100 * (1 - span(366, 374)) + '% 0)',
  });
}
export function Shell({ s }: { s: Frame }) {
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const shadow =
      host.current!.shadowRoot ?? host.current!.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent =
      (codex.css + web.css.slice(web.css.indexOf('.cg26-app'))).replace(
        ':root',
        ':host',
      ) +
      ' .desktop{font:normal 16px/normal var(--font-ui);-webkit-font-smoothing:antialiased;}';
    const template = document.createElement('template');
    style.textContent += `
      .captions .line {display:grid;grid-template-columns:128px auto;column-gap:18px;font-size:19px;line-height:34px;}
      .captions .key {font-weight:600;color:#bbb;}
    `;
    template.innerHTML = codex.body;
    const extra = document.createElement('template');
    if (s.f >= rebuild) extra.innerHTML = web.body;
    const root = get(template.content, '.desktop');
    get(root, '.w11-clock span').textContent = s.date;
    if (s.f < 321) get(root, '.win11-taskbar').style.visibility = 'hidden';
    const source = s.f >= rebuild ? get(extra.content, '.desktop') : root;
    composer(root, source, s);
    client(root, s);
    if (s.f >= rebuild) rebuildWindow(root, source, s);
    const images = Array.from(
      root.querySelectorAll<HTMLImageElement>('img[data-public]'),
    );
    images.forEach((img) => {
      img.src = staticFile(img.dataset.public!);
    });
    shadow.replaceChildren(style, root);
    const gate = delayRender('Loading local avatar and taskbar icons');
    let pending = true;
    const release = () => {
      if (pending) continueRender(gate);
      pending = false;
    };
    Promise.all(images.map((img) => img.decode()))
      .then(release)
      .catch((err) => {
        if (pending) cancelRender(err);
      });
    return release;
  }, [s]);
  return <div ref={host} style={{ position: 'absolute', inset: 0 }} />;
}
