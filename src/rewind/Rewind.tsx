import { useCurrentFrame } from 'remotion';
import { actTwo, getActTwoState } from '../content/act-two';
import { actThree } from '../content/act-three';
import { Thread } from '../components/ThoughtIcons';
import { icon } from '../components/ClientIcons';
import '../compositions/act-one.css';
import '../compositions/act-two.css';
import '../compositions/act-three.css';
import './rewind.css';
import {
  first,
  last,
  readFrom,
  readThrough,
  shot,
  arrival,
  impact,
  type Arrival,
  type Frame,
} from './timeline';
import { Shell } from './history/Shell';
import { FutureDesktop } from './future/FutureDesktop';
import { Photos } from './history/Photos';

export function Draft({
  s,
  question,
  caret,
}: {
  s: Frame | Arrival;
  question?: boolean;
  caret?: boolean;
}) {
  const ink = 'inputLight' in s && s.inputLight >= 0.4 ? '#111' : undefined;
  const at = actTwo.durationInFrames + actThree.durationInFrames + s.f;
  const visible = caret ?? getActTwoState(at).caret;
  return (
    <div
      className="draft"
      style={{
        top: s.draftY - 22.5,
        left: s.draftX,
        fontSize: s.font,
        letterSpacing: 0,
        color: ink,
      }}
    >
      <span
        style={{
          width: s.caretX - s.draftX + (question ? s.font : 0),
          whiteSpace: 'nowrap',
        }}
      >
        {actTwo.draft}
        {question && '？'}
      </span>
      {visible && (
        <i
          style={{
            height: s.caretH,
            margin: 0,
            background: s.f >= impact ? '#174ae4' : ink,
          }}
        />
      )}
    </div>
  );
}

function Overlays({ s }: { s: Frame | Arrival }) {
  const { f, stripX, stripY, years } = s;
  const tail = 'light' in s ? s : null;
  const light = tail?.light ?? 0;
  const darkText = (tail?.inputLight ?? 0) >= 0.4;
  const edge = (tail?.shadow ?? 0) * (0.18 + 0.06 * (tail?.classic ?? 0));
  const ringFrame =
    Math.min(f, readFrom) + Math.max(0, (tail?.ring ?? f) - readThrough);
  return (
    <>
      {tail && (
        <div
          style={{
            position: 'absolute',
            left: stripX,
            top: stripY - tail.stripHeight / 2,
            width: tail.stripWidth,
            height: tail.stripHeight,
            opacity: tail.shade,
            borderRadius: 13 + tail.leave,
            background: `linear-gradient(135deg,rgb(${33 + light * (13 - 12 * tail.classic)},${33 + light * (16 - 12 * tail.classic)},${33 + light * (23 - 10 * tail.classic)}),rgb(${33 + light * (23 - 15 * tail.classic)},${33 + light * (26 - 15 * tail.classic)},${33 + light * (36 - 14 * tail.classic)}))`,
            border: `1px solid rgba(154,174,226,${edge})`,
            boxShadow: `0 ${6 + 2 * tail.classic + 2 * tail.leave}px ${18 + 6 * tail.classic + 4 * tail.leave}px rgba(11,14,24,${edge}),0 0 0 1px rgba(130,102,245,${edge * 0.55})`,
          }}
        />
      )}
      <div
        className="thinking folded"
        style={{
          left: stripX + 41 + (tail?.inset ?? 0),
          top: stripY,
          opacity: tail?.shade,
        }}
      >
        <div className="caption" style={{ fontSize: 20 }}>
          <div
            className="pivot"
            style={{ left: -47, transform: 'scale(0.81)' }}
          >
            <Thread
              frame={
                actTwo.durationInFrames +
                actThree.close -
                Math.round(1.6 * ringFrame)
              }
            />
          </div>
          <div
            className="thinking-time"
            style={{ color: darkText ? '#cfd8e8' : '#bbc6dc' }}
          >
            已思考 <b style={{ color: '#e5eeff' }}>-{years}</b> 年
          </div>
          {icon('down', 16, 1.85)}
        </div>
      </div>
      <Draft s={s} />
    </>
  );
}

export function Rewind() {
  const f = useCurrentFrame();
  if (f < first) return <FutureDesktop />;
  const s = f <= last ? shot(f) : arrival(f);
  return (
    <>
      <Shell s={s} />
      <div
        className="act1-desktop writing study"
        style={{ background: 'transparent' }}
      >
        <Photos s={s} />
        <Overlays s={s} />
      </div>
    </>
  );
}
