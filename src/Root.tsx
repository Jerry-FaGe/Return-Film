import { Composition } from 'remotion';
import { Placeholder } from './compositions/Placeholder';
import { videoConfig } from './video-config';

export const RemotionRoot = () => (
  <Composition {...videoConfig} component={Placeholder} />
);
