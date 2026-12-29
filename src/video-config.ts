import { actOne, performanceFps } from './content/act-one';
import { actTwo } from './content/act-two';
import { actThree } from './content/act-three';
import { actFour } from './content/act-four';
import { credits } from './content/credits';
import { cues } from './content/score';
import { end } from './rewind/timeline';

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

export const shot17Config = {
  ...videoConfig,
  id: 'Shot17',
  durationInFrames: end + 1,
} as const;

export const actFourLead = 4 * performanceFps;
export const actFourConfig = {
  ...videoConfig,
  id: 'Act04',
  durationInFrames: actFour.durationInFrames,
} as const;
export const actFourJoinConfig = {
  ...actFourConfig,
  id: 'Act04Join',
  durationInFrames: actFourLead + actFour.durationInFrames,
} as const;

export const filmConfig = {
  ...videoConfig,
  id: 'Film01To17',
  durationInFrames:
    actOneConfig.durationInFrames +
    actTwoConfig.durationInFrames +
    actThreeConfig.durationInFrames +
    shot17Config.durationInFrames,
} as const;

export const creditsConfig = {
  ...videoConfig,
  id: 'Credits',
  durationInFrames: credits.durationInFrames,
} as const;

export const fullFilmConfig = {
  ...videoConfig,
  id: 'Film01To24',
  durationInFrames: cues.end,
} as const;
