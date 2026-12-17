import { Composition } from 'remotion';
import { Placeholder } from './compositions/Placeholder';
import { ActOne } from './compositions/ActOne';
import { ActTwo } from './compositions/ActTwo';
import { actOneConfig, actTwoConfig, videoConfig } from './video-config';

export const RemotionRoot = () => (
  <>
    <Composition {...actOneConfig} component={ActOne} />
    <Composition {...actTwoConfig} component={ActTwo} />
    <Composition {...videoConfig} component={Placeholder} />
  </>
);
