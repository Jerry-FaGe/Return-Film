import type { CSSProperties, ReactNode } from 'react';
import {
  AbsoluteFill,
  Html5Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FutureClient } from '../components/FutureClient';
import { ThoughtDrawer } from '../components/ThoughtDrawer';
import { actOne, getActOneState, performanceFps } from '../content/act-one';
import { getActTwoState, type ActTwoState } from '../content/act-two';
import './act-one.css';
import './act-two.css';

const cut = actOne.duration * performanceFps;
const selected = getActOneState(cut - 1);

export function ActTwo() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = getActTwoState(Math.round((frame * performanceFps) / fps));
  return (
    <AbsoluteFill
      data-testid="act-two"
      data-frame={frame}
      style={{ overflow: 'hidden' }}
    >
      <ThinkingDesktop state={s}>
        {s.thinking && <ThoughtDrawer state={s} />}
      </ThinkingDesktop>
      <Html5Audio src={staticFile('audio/act-two/mix.wav')} />
    </AbsoluteFill>
  );
}

export function ThinkingDesktop({
  state: s,
  children,
}: {
  state: ActTwoState;
  children: ReactNode;
}) {
  const { zoom, x, y } = s.camera;
  const client =
    s.count === 0
      ? selected
      : {
          ...selected,
          input: s.input,
          selected: 0,
          caret: s.caret,
          complete: !s.thinking,
          frame: cut + s.frame,
        };
  return (
    <AbsoluteFill
      className="act-two-board"
      style={
        {
          '--prior-lift': -s.priorLift + 'px',
          '--prior-opacity': s.priorOpacity,
          transformOrigin: '0 0',
          transform:
            zoom === 1 ? 'none' : `scale(${zoom}) translate(${-x}px,${-y}px)`,
        } as CSSProperties
      }
    >
      <FutureClient state={client} />
      {children}
    </AbsoluteFill>
  );
}
