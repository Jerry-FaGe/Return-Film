import { Composition } from 'remotion';
import { Placeholder } from './compositions/Placeholder';
import { ActOne } from './compositions/ActOne';
import { actOneConfig, videoConfig } from './video-config';

export const RemotionRoot = () => (
  <>
    <Composition {...actOneConfig} component={ActOne} />
    <Composition {...videoConfig} component={Placeholder} />
  </>
);
