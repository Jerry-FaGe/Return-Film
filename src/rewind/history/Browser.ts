import daylight from '../../../docs/rewind/history/preview/03-2024-05-chatgpt-pre-redesign.html';
import classic from '../../../docs/rewind/history/preview/04a-2023-03-chatgpt-green.html';
import welcome from '../../../docs/new-bing/preview/ending.html';
import { greetingAt, prefix, report, type Arrival } from '../timeline';
import { artwork, css, el, get, layer, px, tone, y } from './dom';
import { sidebar } from './Sidebar';
import { scroll, topic } from './Scroll';
import { controls } from './Controls';

function chrome(
  root: HTMLElement,
  light: HTMLElement,
  green: HTMLElement,
  s: Arrival,
) {
  const { f, span } = s;
  const edge = get(root, '.edge-window');
  const [name, route] = topic(f);
  get(edge, '.edge-tab-title').textContent = name + ' - ChatGPT';
  get(edge, '.path').textContent = route;
  const discover = get(light, '.edge-discover-btn');
  const enter = span(571, 581);
  if (enter > 0) {
    css(discover, {
      width: px(28 * enter),
      marginLeft: px(-11 * (1 - enter)),
      overflow: 'hidden',
      opacity: String(enter),
    });
    get(edge, '.edge-right-tools').append(discover);
  }
  const p = s.chromeLight;
  const tab = get(edge, '.edge-tab');
  if (p > 0) {
    edge.classList.toggle('edge-dark', p < 0.5);
    get(edge, '.edge-tabs').style.background = tone('#1b1d22', '#dee3ea', p);
    tab.style.background = get(edge, '.edge-toolbar').style.background = tone(
      '#2b2d34',
      '#f7f9fc',
      p,
    );
    get(edge, '.edge-omnibox').style.background = tone('#1f2127', '#edf0f5', p);
    if (p >= 0.5) {
      const newer = get(f >= report ? green : light, '.edge-tab');
      tab.firstElementChild!.replaceWith(newer.firstElementChild!);
      get(edge, '.edge-omnibox svg').replaceWith(
        get(light, '.edge-omnibox svg'),
      );
    }
  }
  if (f >= report) {
    get(edge, '.domain').textContent = 'chat.openai.com';
    get(edge, '.edge-tab-title').textContent = 'ChatGPT';
  }
}

function taskbar(root: HTMLElement, green: HTMLElement, s: Arrival) {
  const { span } = s;
  const bar = get(root, '.win11-taskbar');
  const os = span(613, 640);
  if (os === 0) return;
  if (os === 1) {
    const win10 = get(green, '.win10-taskbar');
    get(win10, '.tb-clock span').textContent = s.date;
    bar.replaceWith(win10);
    return;
  }
  css(bar, {
    height: px(56 + 4 * os),
    background: tone('#17191f', '#14171d', os),
  });
  const center = get(bar, '.w11-center');
  css(center, { position: 'absolute', inset: '0' });
  const apps = center.querySelectorAll<HTMLElement>('.w11-app');
  const oldIcons = get(green, '.tb-left').children;
  for (let i = 0; i < 4; i++) {
    const a = apps[i];
    const t = span(613 + i, 637 + i);
    const x = 879 + 54 * i;
    const dest = i === 0 ? 32 : 33 + 62 * i;
    const width = 44 + (i === 0 ? 20 : 18) * t;
    layer(a, x + (dest - x) * t - width / 2, (1 - t) * 5.5);
    css(a, {
      width: px(width),
      height: px(44 + 15 * t),
      borderRadius: px(6 * (1 - t)),
    });
    if (t > 0.5) a.replaceChildren(oldIcons[i].firstElementChild!);
    if (i === 3) {
      a.style.setProperty('--length', px(18 + 36 * t));
      a.style.setProperty('--offset', px(2 - 2 * t));
    }
  }
  get(bar, '.w11-tray').style.transform = 'translateX(' + px(-43 * os) + ')';
  if (os > 0.52) {
    const tray = get(green, '.tb-right');
    css(tray, {
      position: 'absolute',
      right: px(-43 * (1 - os)),
      top: '0',
      bottom: '0',
      fontFamily: 'var(--font-win10)',
    });
    get(tray, '.tb-clock span').textContent = s.date;
    get(bar, '.w11-tray').replaceWith(tray);
  }
}

function content(
  root: HTMLElement,
  light: HTMLElement,
  green: HTMLElement,
  s: Arrival,
) {
  const main = get(root, '.cx-main');
  const color = tone('#212121', '#ffffff', s.light);
  main.style.background = color;
  main.style.setProperty('--paper', color);
  let header = get(main, '.cg26-header');
  if (s.f >= 582) {
    header.replaceWith(get(light, '.cg24-header'));
    header = get(main, '.cg24-header');
    css(header, {
      position: 'relative',
      zIndex: '2',
      transform: y(-56 * s.span(614, 631)),
    });
  } else if (s.f >= 579) {
    get(header, '.sub').textContent = '4';
  }
  header.style.background = color;
  sidebar(root, light, green, s);
  scroll(root, light, green, s);
  controls(root, light, green, s);
}

// Retain the same one-tab chrome, including the native + position, the
// address bar tools and the entire taskbar. Replace only the tab contents.
function bing(
  root: HTMLElement,
  s: Arrival,
  paint: NonNullable<Arrival['paint']>,
) {
  const page = artwork(welcome.body);
  const browser = get(root, '.edge-window');
  get(browser, '.edge-tab').replaceWith(get(page, '.edge-tab'));
  get(browser, '.edge-omnibox').replaceWith(get(page, '.edge-omnibox'));
  const body = get(page, '.bing-page');
  css(body, { fontFamily: 'var(--font-win10)', color: '#111' });
  // The real header stays at 58px. Expose its lower edge under the
  // omnibox and let the flex column carry the whole welcome block down.
  const header = get(body, '.bing-header');
  const opening = el('nav-opening');
  css(opening, {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    flexShrink: '0',
    height: px(paint.headerHeight),
    overflow: 'hidden',
  });
  header.replaceWith(opening);
  opening.append(header);
  // Keep the ribbon and title together in the same moving layout row.
  get(body, '.welcome-logo-row').style.opacity = String(paint.welcome);
  get(body, '.thread').replaceChildren(get(body, '.greeting'));
  const bubble = get(body, '.greeting');
  if (!s.greeting) bubble.remove();
  else {
    const msg = get(bubble, 'p');
    const text = greetingAt(s.f);
    // The final line determines the card width. The name is a separate
    // run at the end of the prefix and cannot reflow it on correction.
    const guide = el('measure', msg.textContent!);
    guide.style.visibility = 'hidden';
    msg.replaceChildren(guide);
    const line = el('type', text.slice(0, prefix.length));
    layer(line, 22, 13);
    css(line, { whiteSpace: 'nowrap', width: 'max-content' });
    const name = el('name', text.slice(prefix.length));
    // Preserve the single ASCII space at the start of the English run.
    css(name, {
      position: 'absolute',
      left: '100%',
      top: '0',
      whiteSpace: 'pre',
    });
    line.append(name);
    css(bubble, {
      position: 'relative',
      transform: y(-11 * (1 - s.greeting)),
      opacity: String(Math.min(1, s.greeting * 3)),
    });
    bubble.append(line);
  }
  // Reserve the collapsed broom's slot even while it is hidden behind
  // the white input. Its shadow clears the input with the trailing edge.
  const broom = get(body, '.broom-btn');
  broom.classList.add('collapsed');
  get(body, '.broom-btn span').remove();
  css(broom, { transform: 'translateX(' + px(paint.broomOffset) + ')' });
  if (paint.broomOffset > 0) {
    const strength = Math.max(0, 1 - paint.broomOffset / 58);
    broom.style.boxShadow =
      '0 1.2px 3.6px rgba(0,0,0,' +
      0.12 * strength +
      '),0 6px 18px rgba(23,74,228,' +
      0.14 * strength +
      ')';
  }
  const composer = get(body, '.composer-bar');
  composer.classList.add('focused');
  // Occlude the broom locally, below the persistent draft and caret.
  get(body, '.action-row').style.isolation = 'isolate';
  css(composer, { position: 'relative', zIndex: '1' });
  get(body, '.composer-left').classList.add('has-draft');
  get(body, '.composer-left svg').style.color = '#174ae4';
  get(body, '.draft-text').remove();
  get(body, '.composer-right span').textContent = '8/1000';
  get(body, '.send-icon').classList.add('ready');
  // Wash only the background, independently of the foreground layout.
  if (paint.blue < 1) {
    const wash = 'rgba(255,255,255,' + (1 - paint.blue) + ')';
    body.style.backgroundImage =
      'linear-gradient(' +
      wash +
      ',' +
      wash +
      '),var(--page-glow),var(--page-bg)';
  }
  const focus = paint.focus;
  if (focus < 1) {
    get(body, '.send-icon').style.color = tone('#8e8ea0', '#174ae4', focus);
    composer.style.boxShadow = [
      'inset 0 0 0 1px rgba(0,0,0,' + 0.12 * (1 - focus) + ')',
      '0 0 15px rgba(0,0,0,' + 0.09 * (1 - focus) + ')',
      '0 0 0 1.5px rgba(23,74,228,' + 0.28 * focus + ')',
      '0 4px 16px rgba(23,74,228,' + 0.1 * focus + ')',
    ].join(',');
  }
  const shell = get(root, '.codex-shell');
  shell.replaceChildren(browser);
  root.replaceChildren(shell, get(root, '.win10-taskbar'));
  css(browser, { height: '100%', zIndex: 'auto', paddingTop: '78px' });
  browser.append(body);
}

export function rewindBrowser(
  root: HTMLElement,
  style: HTMLStyleElement,
  s: Arrival,
) {
  const light = artwork(daylight.body);
  const green = artwork(classic.body);
  style.textContent +=
    daylight.css.slice(daylight.css.indexOf('.cg24-app')) +
    classic.css.slice(classic.css.indexOf('.cg23-app')) +
    '.cg26-thread-viewport::before{background:linear-gradient(var(--paper),transparent);opacity:' +
    (1 - s.light) +
    '}.w11-app.active::after{width:var(--length,18px);bottom:var(--offset,2px)}';
  chrome(root, light, green, s);
  taskbar(root, green, s);
  if (!s.paint) content(root, light, green, s);
  else {
    // The offline previsualization shares its page with plates C and D.
    // Take its page styles and theme only. Preview JS never runs.
    style.textContent +=
      welcome.css
        .slice(0, welcome.css.indexOf('* {'))
        .replace(':root', '.bing-page') +
      welcome.css.slice(
        welcome.css.indexOf('.bing-page {'),
        welcome.css.indexOf('.win10-taskbar {'),
      ) +
      '.avatar-img{border-radius:50%;object-fit:cover;display:block}';
    bing(root, s, s.paint);
  }
}
