import type { CSSProperties } from 'react';
import {
  AbsoluteFill,
  Html5Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { performanceFps } from '../content/act-one';
import { actTwo, getActTwoState } from '../content/act-two';
import {
  actThree,
  getActThreeState,
  type ActThreeState,
} from '../content/act-three';
import { icon } from '../components/ClientIcons';
import {
  Line,
  Task,
  ThoughtDrawer,
  clearance,
} from '../components/ThoughtDrawer';
import { Thread } from '../components/ThoughtIcons';
import { ThinkingDesktop } from './ActTwo';
import './act-three.css';

const carried = actTwo.durationInFrames - actTwo.drawer;
// Same message-to-heading spacing and ink as the first fully open drawer.
const prior = getActTwoState(actTwo.search - 1);
const foldedY = 740.5;
const voiceY = 718;
function Continuation({ state: s }: { state: ActThreeState }) {
  const { marker, weights } = s;
  return (
    <>
      <div className="inner continuation" style={{ top: 583 }}>
        {s.intent}
      </div>
      {weights && (
        <Task task={weights} compact={1} photo={1} scroll={s.scroll} />
      )}
      {weights && marker > 0 && (
        <>
          <Line
            start={weights.y + clearance}
            end={voiceY - 8}
            opacity={marker}
          />
          <i className="thought-dot" style={{ top: voiceY, opacity: marker }} />
          <Line
            start={voiceY + 8}
            end={voiceY + 8 + s.guide}
            fade
            opacity={marker}
          />
          <div className="inner voices" style={{ top: voiceY - 20.5 }}>
            {s.rows.map((row, i) => (
              <div key={i}>{row}</div>
            ))}
            <p className="monologue">{s.prose}</p>
          </div>
        </>
      )}
    </>
  );
}

function Collapsed({ seconds, frame }: { seconds: number; frame: number }) {
  return (
    <div className="thinking folded" style={{ top: foldedY }}>
      <div className="caption">
        <div className="pivot">
          <Thread frame={frame} />
        </div>
        <div className="thinking-time">
          已思考 <b>{seconds}</b> 秒
        </div>
        {icon('down', 20, 1.85)}
      </div>
    </div>
  );
}

export function ActThree() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.round((frame * performanceFps) / fps);
  const s = getActThreeState(local, carried);
  // Carry the cursor phase, thread rotation and selection through the edit.
  const open = getActTwoState(actTwo.durationInFrames + local);
  const { weights, seconds, fold } = s;
  const travel = (foldedY - open.top) * fold;
  const top = open.top + travel;
  const desktop =
    fold === 0
      ? open
      : {
          ...open,
          top,
          priorLift: prior.priorLift + prior.top - top,
          priorOpacity: prior.priorOpacity,
        };
  const history = {
    ...desktop,
    guide: weights
      ? weights.y - clearance - (480.5 + 8)
      : desktop.guide + 41 * s.extend,
  };
  return (
    <AbsoluteFill
      className="act-three"
      data-testid="act-three"
      data-frame={frame}
      style={{ overflow: 'hidden', '--fold': fold } as CSSProperties}
    >
      <ThinkingDesktop state={desktop}>
        {seconds === null ? (
          // Counter the moving viewport so the text stays anchored to the draft.
          <ThoughtDrawer
            state={history}
            scroll={s.scroll + travel}
            linked={!!weights}
          >
            <Continuation state={s} />
          </ThoughtDrawer>
        ) : (
          <Collapsed
            seconds={seconds}
            frame={actTwo.durationInFrames + actThree.close}
          />
        )}
      </ThinkingDesktop>
      <Html5Audio src={staticFile('audio/act-three/mix.wav')} />
    </AbsoluteFill>
  );
}
