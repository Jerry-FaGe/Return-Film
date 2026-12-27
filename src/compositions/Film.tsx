import { Series } from 'remotion';
import { ActOne } from './ActOne';
import { ActTwo } from './ActTwo';
import { ActThree } from './ActThree';
import { ActFour } from './ActFour';
import { Shot17 } from './Shot17';
import {
  actOneConfig,
  actTwoConfig,
  actThreeConfig,
  actFourConfig,
  filmConfig,
  shot17Config,
} from '../video-config';

export function FullFilm() {
  return (
    <Series>
      <Series.Sequence
        layout="none"
        durationInFrames={filmConfig.durationInFrames}
      >
        <Film />
      </Series.Sequence>
      <Series.Sequence
        layout="none"
        durationInFrames={actFourConfig.durationInFrames}
      >
        <ActFour />
      </Series.Sequence>
    </Series>
  );
}

export function Film() {
  return (
    <Series>
      <Series.Sequence durationInFrames={actOneConfig.durationInFrames}>
        <ActOne continuous />
      </Series.Sequence>
      <Series.Sequence durationInFrames={actTwoConfig.durationInFrames}>
        <ActTwo />
      </Series.Sequence>
      <Series.Sequence durationInFrames={actThreeConfig.durationInFrames}>
        <ActThree />
      </Series.Sequence>
      <Series.Sequence
        layout="none"
        durationInFrames={shot17Config.durationInFrames}
      >
        <Shot17 />
      </Series.Sequence>
    </Series>
  );
}
