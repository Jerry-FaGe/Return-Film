import { Composition } from 'remotion';
import { Placeholder } from './compositions/Placeholder';
import { ActOne } from './compositions/ActOne';
import { ActTwo } from './compositions/ActTwo';
import { ActThree } from './compositions/ActThree';
import { Shot17 } from './compositions/Shot17';
import { ActFour, ActFourJoin } from './compositions/ActFour';
import { Film, FullFilm } from './compositions/Film';
import {
  actOneConfig,
  actTwoConfig,
  actThreeConfig,
  shot17Config,
  actFourConfig,
  actFourJoinConfig,
  filmConfig,
  fullFilmConfig,
  videoConfig,
} from './video-config';

export const RemotionRoot = () => (
  <>
    <Composition {...fullFilmConfig} component={FullFilm} />
    <Composition {...filmConfig} component={Film} />
    <Composition {...actOneConfig} component={ActOne} />
    <Composition {...actTwoConfig} component={ActTwo} />
    <Composition {...actThreeConfig} component={ActThree} />
    <Composition {...shot17Config} component={Shot17} />
    <Composition {...actFourConfig} component={ActFour} />
    <Composition {...actFourJoinConfig} component={ActFourJoin} />
    <Composition {...videoConfig} component={Placeholder} />
  </>
);
