import { ease } from './act-four.ts';

// Frame zero is the first fully black frame of shot 24.
export const credits = { durationInFrames: 900 } as const;

export function creditsAt(frame: number) {
  const ramp = (from: number, to: number) => ease(frame - from, to - from);
  const music = ramp(541, 582);
  return {
    cast: ramp(71, 131) * (1 - ramp(461, 515)),
    // The credit and brackets leave together. The title never moves.
    book: music * (1 - ramp(697, 735)),
    title: music * (1 - ramp(812, 870)),
  };
}
