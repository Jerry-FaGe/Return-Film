import {
  AbsoluteFill,
  Html5Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import welcome from '../../docs/new-bing/preview/ending.html';
import {
  actFour,
  ease,
  ending,
  endingLevel,
  getActFourState,
  paragraphs,
} from '../content/act-four';
import { Draft } from '../rewind/Rewind';
import { Shell } from '../rewind/history/Shell';
import { artwork, css, el, get, px, y } from '../rewind/history/dom';
import { arrival, end } from '../rewind/timeline';
import { Shot17 } from './Shot17';
import { playEnding } from './Ending';
import { actFourLead } from '../video-config';

const landing = arrival(end);
type State = ReturnType<typeof getActFourState>;

function emptyComposer(root: HTMLElement, plate: HTMLElement, state: State) {
  const row = get(plate, '.action-row');
  get(root, '.action-row').replaceWith(row);
  if (state.stop > 0) {
    // Anchor to the whole row, independent of the broom opening below.
    row.style.position = 'relative';
    const stop = el('stop-response', '停止响应');
    const square = el('stop-symbol');
    css(square, {
      width: '12px',
      height: '12px',
      borderRadius: '1.5px',
      background: 'currentColor',
    });
    stop.prepend(square);
    css(stop, {
      position: 'absolute',
      left: '50%',
      bottom: 'calc(100% + 18px)',
      transform: 'translateX(-50%) ' + y(5 * (1 - state.stop)),
      opacity: String(state.stop),
      background: '#fff',
      border: '1px solid currentColor',
      borderRadius: '18px',
      color: 'var(--accent-primary)',
      fontSize: '16px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '0 16px',
      height: '36px',
      boxShadow: '0 1px 3px rgb(20 50 100 / 8%)',
    });
    row.append(stop);
  }
  const placeholder = get(row, '.draft-text');
  if (state.caret) {
    const caret = el('caret');
    placeholder.style.position = 'relative';
    css(caret, { position: 'absolute', left: '-4px' });
    placeholder.prepend(caret);
  }
  // The broom and the input are siblings in one flex row. As the label
  // unfolds the left edge of the input follows it, the send icon stays put.
  const t = state.broom;
  if (t === 1) return;
  css(get(row, '.broom-btn'), {
    width: px(54 + 70 * t),
    justifyContent: 'flex-start',
    paddingLeft: px(15 + 3 * t),
    paddingRight: px(15 + 7 * t),
    gap: px(9 * t),
    overflow: 'hidden',
  });
  get(row, '.broom-btn svg').style.flexShrink = '0';
  css(get(row, '.broom-btn span'), {
    opacity: String(ease(t - 0.69, 0.31)),
  });
}

function pendingReply(elapsed: number, opacity: number) {
  // A single pulse next to the text. No search card or third-party results.
  const hint = el('pending-answer', '正在为你生成答案...');
  const dot = el('pending-dot');
  const pulse = (1 - Math.cos((2 * Math.PI * elapsed) / 54)) / 2;
  css(dot, {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: 'var(--accent-primary)',
    opacity: String(0.58 + 0.42 * pulse),
    boxShadow: '0 0 0 ' + px(2 + 2 * pulse) + ' rgb(23 74 228 / 11%)',
  });
  hint.prepend(dot);
  css(hint, {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    paddingLeft: '5px',
    height: '59px',
    color: '#434954',
    fontSize: '17px',
    opacity: String(opacity),
  });
  return hint;
}

function appear(node: HTMLElement, age: number) {
  const t = 1 - ease(age + 1, 12);
  css(node, {
    opacity: String(Math.min(1, (age + 1) / 5)),
    transform: y(7 * t) + ' scale(' + (1 - 0.018 * t) + ')',
    transformOrigin: node.classList.contains('user')
      ? 'right bottom'
      : 'left top',
  });
}

function writeReply(bubble: HTMLElement, age: number, state: State) {
  appear(bubble, age);
  const body = get(bubble, '.msg-body');
  const rows = body.querySelectorAll('p');
  let height = 59;
  let width = 0;
  for (const [i, bursts] of paragraphs.entries()) {
    const p = rows[i];
    const since = age - bursts[0][0];
    if (i) height += 41 * ease(since + 7, 9);
    if (since < 0) {
      p.remove();
      continue;
    }
    p.textContent = state.lines[i];
    if (i) p.style.opacity = String(ease(since + 1, 5));
    // Let the trailing edge lead each burst by a few frames. Full-width
    // text stays in the same line as the card grows to the second paragraph.
    const em = bursts.reduce(
      (n, [at, text]) =>
        n +
        (text === ' 😊' ? 1.5 : Array.from(text).length) *
          ease(age - at + 5, 6),
      0,
    );
    width = Math.max(width, em);
  }
  if (state.lines[2] === '') {
    css(body, { whiteSpace: 'nowrap', width: px(44 + width * 19.5) });
  }
  body.style.height = px(height);
  const footer = get(bubble, '.msg-footer');
  if (!state.footer) footer.remove();
  else if (state.footer < 1) {
    const since = age + actFour.reply - actFour.counter;
    css(footer, {
      height: px(39 * ease(since + 1, 8)),
      opacity: String(state.footer),
    });
    // Only override opacity during the entrance. The plate's clean state
    // must own the footer once the last glow has passed.
    get(footer, '.turn-counter').style.opacity = String(ease(since - 3, 8));
  }
}

function conversation(root: HTMLElement, frame: number, state: State) {
  if (!state.sent) {
    get(root, '.composer-right span').textContent = state.count + '/1000';
    return;
  }
  const plate = artwork(welcome.body);
  emptyComposer(root, plate, state);
  const thread = get(root, '.thread');
  const user = get(plate, '.msg.user');
  appear(user, frame - actFour.enter);
  thread.append(user);
  if (state.loading > 0)
    thread.append(pendingReply(frame - actFour.enter, state.loading));
  if (frame < actFour.reply) return;
  const response = get(plate, '.msg.bot:not(.greeting)');
  writeReply(response, frame - actFour.reply, state);
  thread.append(response);
  if (frame >= ending.push) playEnding(root, frame);
}

export function ActFour() {
  const frame = useCurrentFrame();
  const state = getActFourState(frame);
  return (
    <>
      {frame < ending.black && (
        <Shell
          s={landing}
          compose={(root) => conversation(root, frame, state)}
        />
      )}
      {!state.sent && (
        <div
          className="act1-desktop writing study"
          style={{ background: 'transparent' }}
        >
          <Draft
            s={{ ...landing, f: end + 1 + frame }}
            question={state.asked}
            caret={state.asked ? state.caret : undefined}
          />
        </div>
      )}
      {frame >= ending.fade && (
        <AbsoluteFill
          style={{ backgroundColor: 'black', opacity: 1 - endingLevel(frame) }}
        />
      )}
      <Html5Audio src={staticFile('audio/act-four/mix.wav')} />
    </>
  );
}

export function ActFourJoin() {
  return (
    <>
      <Sequence
        layout="none"
        from={actFourLead - end - 1}
        durationInFrames={end + 1}
      >
        <Shot17 />
      </Sequence>
      <Sequence
        layout="none"
        from={actFourLead}
        durationInFrames={actFour.durationInFrames}
      >
        <ActFour />
      </Sequence>
    </>
  );
}
