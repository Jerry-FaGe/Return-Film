import { actOne, performanceFps } from './content/act-one';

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
