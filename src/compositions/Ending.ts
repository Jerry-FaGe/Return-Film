import { ending, endingAt, farewell } from '../content/act-four';
import { css, el, get, px, tone } from '../rewind/history/dom';

type Beat = ReturnType<typeof endingAt>;

function leaveNote(root: HTMLElement, beat: Beat) {
  // Keep the original element in the flow. Both lines use its baseline,
  // and the two alphabets share a single fixed-width space inside 「」.
  const line = get(root, '.disclaimer');
  const original = document.createElement('span');
  const [before, after] = line.textContent!.trim().split('AI');
  const ai = document.createElement('span');
  ai.textContent = 'AI';
  if (beat.light) {
    ai.style.color = tone('#6b7280', '#7249f6', beat.light);
    ai.style.textShadow = `0 0 8px rgba(118,81,255,${beat.light * 0.8})`;
  }
  original.append(before, ai, after);
  original.style.opacity = String(beat.grey);
  line.style.position = 'relative';
  line.replaceChildren(original);

  const note = el('disclaimer eschaton-glow');
  css(note, {
    position: 'absolute',
    top: '0',
    left: '50%',
    whiteSpace: 'nowrap',
    transform: 'translateX(-50%)',
    opacity: String(beat.note),
  });
  const word = document.createElement('span');
  word.className = 'love-glitch';
  word.textContent = beat.word;
  css(word, { display: 'inline-block', width: '1em', textAlign: 'center' });
  if (beat.flash) {
    // A tiny bloom in the glyph itself. The sentence never flashes.
    word.style.filter = `brightness(${1 + 0.74 * beat.flash}) blur(${0.8 * beat.flash}px)`;
    word.style.textShadow = '0 0 3px #ad98ff, 0 0 10px #7753ff';
  }
  note.append(farewell + '「', word, '」。');
  line.append(note);
}

function eraseLimit(root: HTMLElement, beat: Beat) {
  const footer = get(root, '.msg-footer');
  const dot = get(footer, '.turn-dot');
  // Blend the archived violet dot over its original green face. The
  // neighbouring digits and divider stay unchanged until the light moves.
  footer.classList.add('state-dot-violet');
  css(dot, {
    position: 'relative',
    background: 'var(--stoplight-green)',
    boxShadow: 'none',
  });
  const violet = el('turn-dot');
  css(violet, {
    position: 'absolute',
    inset: '0',
    opacity: String(beat.violet),
  });
  dot.append(violet);
  if (!beat.sweep && beat.wipePx === 9) return;

  // One soft mask for both the letters and the entire 1px line. The
  // travelling glow is outside the mask; it leaves only white behind.
  const ink = el('footer-ink');
  const x = `${beat.wipeFraction * 100}% + ${beat.wipePx}px`;
  css(ink, {
    position: 'absolute',
    inset: '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: 'inherit',
    maskImage: `linear-gradient(to left, transparent calc(${x} - 11px), black calc(${x} + 11px))`,
  });
  ink.append(get(footer, '.footer-hairline'), get(footer, '.turn-counter'));
  const wave = el('wipe-wave');
  const trail = beat.wipeFraction;
  css(wave, {
    right: `calc(${x} - 39px)`,
    opacity: String(beat.sweep * (1 - trail * 0.65)),
    transform: `translateY(${-17 * trail}px) scaleY(${1 - 0.7 * trail})`,
  });
  const glint = el('lit-edge');
  css(glint, {
    position: 'absolute',
    right: `calc(${x} - 48px)`,
    top: '0',
    width: '96px',
    height: '1px',
    background: 'linear-gradient(90deg,transparent,#835eff,transparent)',
    opacity: String(beat.sweep * 0.46),
  });
  footer.append(ink, wave, glint);
}

export function playEnding(root: HTMLElement, frame: number) {
  const beat = endingAt(frame);
  css(root, {
    transformOrigin: '0 0',
    transform: `translate(${px(beat.x)},${px(beat.y)}) scale(${beat.scale})`,
  });
  if (frame >= ending.ink && frame < ending.grey) leaveNote(root, beat);
  if (frame >= ending.clean)
    get(root, '.msg-footer').classList.add('state-clean');
  else if (frame >= ending.tint) eraseLimit(root, beat);
}
