import {
  AbsoluteFill,
  Html5Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FutureClient } from '../components/FutureClient';
import { getActOneState } from '../content/act-one';
import { actOneConfig } from '../video-config';
import './act-one.css';

export const ActOne = ({ continuous = false }: { continuous?: boolean }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{ overflow: 'hidden' }}
      data-testid="act-one"
      data-frame={frame}
    >
      <FutureClient state={getActOneState(frame, fps)} />
      <Html5Audio
        src={staticFile('audio/act-one/mix.wav')}
        trimAfter={continuous ? actOneConfig.durationInFrames - 1 : undefined}
      />
      {continuous && (
        // The standalone mix fades in the last 8 ms. Restore the original
        // final frame so the pressure bed runs straight into Act02.
        <Sequence from={actOneConfig.durationInFrames - 1} durationInFrames={1}>
          <Html5Audio src={staticFile('audio/act-one/cut.wav')} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
