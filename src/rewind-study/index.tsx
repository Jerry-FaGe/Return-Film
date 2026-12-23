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
  type Frame,
} from './timeline';
import { Shell } from './history/Shell';
import { FutureDesktop } from './future/FutureDesktop';
import { Photos } from './history/Photos';

function Overlays({ s }: { s: Frame }) {
  const { f, stripX, stripY, years } = s;
  const carried = actTwo.durationInFrames + actThree.durationInFrames;
  const caret = getActTwoState(carried + f).caret;
  const ringFrame = Math.min(f, readFrom) + Math.max(0, f - readThrough);
  return (
    <>
      <div
        className="thinking folded"
        style={{ left: stripX + 41, top: stripY }}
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
          <div className="thinking-time" style={{ color: '#bbc6dc' }}>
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
        }}
      >
        <span style={{ width: s.caretX - s.draftX, whiteSpace: 'nowrap' }}>
          {actTwo.draft}
        </span>
        {caret && <i style={{ height: s.caretH, margin: 0 }} />}
      </div>
    </>
  );
}

function RewindStudy() {
  const f = useCurrentFrame();
  if (f < first) return <FutureDesktop />;
  const s = shot(f);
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
  <Composition
    id="RewindStudyV9"
    component={RewindStudy}
    fps={60}
    width={1920}
    height={1080}
    durationInFrames={last + 1}
  />
);
registerRoot(Root);
