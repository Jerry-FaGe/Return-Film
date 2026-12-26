import type { Arrival } from '../timeline';
import { css, get, layer, px, tone, y } from './dom';

export function controls(
  root: HTMLElement,
  light: HTMLElement,
  green: HTMLElement,
  s: Arrival,
) {
  const { f, span, compress, classic, leave } = s;
  const box = get(root, '#composerBox');
  const row = get(box, '.cx-controls');
  const remove = span(571, 581);
  const lift = compress;
  const change = span(620, 635);
  const fill = s.inputLight;
  css(box, {
    background:
      fill < 1
        ? tone('#303030', '#f4f4f4', fill)
        : tone('#f4f4f4', '#ffffff', classic),
    borderColor: classic
      ? 'rgba(0,0,0,' + 0.12 * classic + ')'
      : 'rgba(255,255,255,' + 0.1 * (1 - fill) + ')',
    boxShadow:
      '0 ' +
      px(6 * (1 - fill)) +
      ' ' +
      px(24 - 9 * classic) +
      ' rgba(0,0,0,' +
      (0.22 * (1 - fill) + 0.09 * classic) +
      ')',
  });
  css(row, {
    bottom: px(12 - 2 * lift - 2 * classic + 2 * leave),
    left: px(22 - 5 * lift),
    right: px(18 - 7 * lift + 5 * classic + 3 * leave),
  });
  for (const control of Array.from(
    row.querySelectorAll<HTMLElement>(
      '.cg26-pill-btn,.cx-ctrl-right .cg26-icon-btn',
    ),
  )) {
    control.style.transform = y(48 * remove);
  }
  const plus = get(row, '.cx-ctrl-left .cg26-icon-btn');
  if (f >= 583) {
    const clip = get(light, '.cg24-clip');
    css(clip, {
      opacity: String(span(585, 589) * (1 - span(614, 624))),
      transform: 'translateX(' + px(-36 * span(614, 627)) + ')',
    });
    plus.replaceWith(clip);
  } else plus.style.transform = y(48 * remove);
  const send = get(row, '.cx-send');
  const size = 36 - 2 * compress;
  css(send, {
    width: px(size),
    height: px(size),
    color: fill >= 0.5 ? 'white' : '#161616',
    background: fill >= 0.5 ? '#0d0d0d' : '#ffffff',
    borderRadius: '50%',
    opacity: String(1 - change),
  });
  const plane = get(green, '.cg23-send');
  css(plane, {
    position: 'absolute',
    right: '0',
    top: '50%',
    opacity: String(change),
    transform: 'translateY(-50%)',
  });
  row.append(plane);
  const regen = get(green, '.cg23-regen');
  const button = span(624, 640) * (1 - span(697, 715));
  layer(regen, s.left + s.width / 2, s.stripY - 18);
  css(regen, {
    transform: 'translate(-50%,' + px(12 * (1 - button)) + ')',
    opacity: String(button),
    fontFamily: 'var(--font-win10)',
  });
  root.append(regen);
  const foot = get(root, '.cg26-disclaimer');
  if (f >= 582) {
    const old = f >= 630;
    const label = get(
      old ? green : light,
      old ? '.cg23-footer' : '.cg24-disclaimer',
    );
    foot.replaceWith(label);
    layer(label, s.left, 997.5 - 8 * classic - 5 * leave);
    css(label, {
      width: px(s.width),
      fontFamily: old ? 'var(--font-win10)' : 'var(--font-ui)',
    });
  }
}
