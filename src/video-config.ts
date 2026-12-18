import { actOne, performanceFps } from './content/act-one';
import { actTwo } from './content/act-two';
import { actThree } from './content/act-three';

// Shared canvas specification; individual compositions have their own duration.
export const videoConfig = {
  id: 'Scaffold',
  width: 1920,
  height: 1080,
  fps: performanceFps,
  durationInFrames: 480,
} as const;

export const actOneConfig = {
  ...videoConfig,
  id: 'Act01',
  durationInFrames: actOne.duration * videoConfig.fps,
} as const;

export const actTwoConfig = {
  ...videoConfig,
  id: 'Act02',
  durationInFrames: actTwo.durationInFrames,
} as const;

export const actThreeConfig = {
  ...videoConfig,
  id: 'Act03',
  durationInFrames: actThree.durationInFrames,
} as const;
