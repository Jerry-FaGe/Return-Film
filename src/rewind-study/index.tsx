import { Composition, registerRoot, useCurrentFrame } from 'remotion';
import { actTwo, getActTwoState } from '../content/act-two';
import { actThree } from '../content/act-three';
import { Thread } from '../components/ThoughtIcons';
import { icon } from '../components/ClientIcons';
import '../compositions/act-one.css';
import '../compositions/act-two.css';
import '../compositions/act-three.css';
import './study.css';
import {
  first,
  last,
  readFrom,
  readThrough,
  shot,
  arrival,
  end,
  impact,
  type Arrival,
  type Frame,
} from './timeline';
import { Shell } from './history/Shell';
import { FutureDesktop } from './future/FutureDesktop';
import { Photos } from './history/Photos';

function Overlays({ s }: { s: Frame | Arrival }) {
  const { f, stripX, stripY, years } = s;
  const tail = 'light' in s ? s : null;
  const light = tail?.light ?? 0;
  const darkText = (tail?.inputLight ?? 0) >= 0.4;
  const draftInk = darkText ? '#111' : undefined;
  const edge = (tail?.shadow ?? 0) * (0.18 + 0.06 * (tail?.classic ?? 0));
  const carried = actTwo.durationInFrames + actThree.durationInFrames;
  const caret = getActTwoState(carried + f).caret;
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
      <div
        className="draft"
        style={{
          top: s.draftY - 22.5,
          left: s.draftX,
          fontSize: s.font,
          letterSpacing: 0,
          color: draftInk,
        }}
      >
        <span style={{ width: s.caretX - s.draftX, whiteSpace: 'nowrap' }}>
          {actTwo.draft}
        </span>
        {caret && (
          <i
            style={{
              height: s.caretH,
              margin: 0,
              background: f >= impact ? '#174ae4' : draftInk,
            }}
          />
        )}
      </div>
    </>
  );
}

function RewindStudy() {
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
const Root = () => (
  <>
    <Composition
      id="RewindStudyV9"
      component={RewindStudy}
      fps={60}
      width={1920}
      height={1080}
      durationInFrames={last + 1}
    />
    <Composition
      id="RewindStudyV14"
      component={RewindStudy}
      fps={60}
      width={1920}
      height={1080}
      durationInFrames={end + 1}
    />
  </>
);
registerRoot(Root);
