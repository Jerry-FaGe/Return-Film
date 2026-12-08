import {
  AbsoluteFill,
  Html5Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FutureClient } from '../components/FutureClient';
import { FilmPointer } from '../components/FilmPointer';
import { audioCues, getActOneState } from '../content/act-one';
import './act-one.css';

export const ActOne = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const state = getActOneState(frame, fps);

  return (
    <AbsoluteFill
      className="act1-desktop"
      data-testid="act-one"
      data-frame={frame}
    >
      <FutureClient state={state} />
      <FilmPointer
        {...state.pointer}
        pressed={state.pressed}
        blocked={state.refusal > 0.15}
      />
      {audioCues.map((cue, index) => (
        <Sequence
          key={`${cue.file}-${index}`}
          name={cue.file}
          from={Math.round(cue.at * fps)}
          durationInFrames={Math.ceil(cue.duration * fps)}
          layout="none"
        >
          <Html5Audio
            src={staticFile(`audio/act-one/${cue.file}`)}
            volume={cue.volume}
            playbackRate={cue.rate}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
