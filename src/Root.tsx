import { Composition } from 'remotion';
import { Placeholder } from './compositions/Placeholder';
import { ActOne } from './compositions/ActOne';
import { ActTwo } from './compositions/ActTwo';
import { ActThree } from './compositions/ActThree';
import {
  actOneConfig,
  actTwoConfig,
  actThreeConfig,
  videoConfig,
} from './video-config';

export const RemotionRoot = () => (
  <>
    <Composition {...actOneConfig} component={ActOne} />
    <Composition {...actTwoConfig} component={ActTwo} />
    <Composition {...actThreeConfig} component={ActThree} />
    <Composition {...videoConfig} component={Placeholder} />
  </>
);
