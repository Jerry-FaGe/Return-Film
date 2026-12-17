import {
  AbsoluteFill,
  Html5Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FutureClient } from '../components/FutureClient';
import { getActOneState } from '../content/act-one';
import './act-one.css';

export const ActOne = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{ overflow: 'hidden' }}
      data-testid="act-one"
      data-frame={frame}
    >
      <FutureClient state={getActOneState(frame, fps)} />
      <Html5Audio src={staticFile('audio/act-one/mix.wav')} />
    </AbsoluteFill>
  );
};
