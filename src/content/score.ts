import { actOne, performanceFps as fps } from './act-one.ts';
import { actTwo } from './act-two.ts';
import { actThree } from './act-three.ts';
import { actFour, paragraphs, ending } from './act-four.ts';
import { credits } from './credits.ts';
import { end } from '../rewind/timeline.ts';

const second = actOne.duration * fps;
const third = second + actTwo.durationInFrames;
const shot17 = third + actThree.durationInFrames;
const fourth = shot17 + end + 1;
const black = fourth + ending.black;
const word = (text: string) => {
  const index = actThree.monologue.indexOf(text);
  if (index < 0) throw new Error('Missing monologue cue ' + text);
  return third + actThree.glyphFrames[index];
};
const says = (text: string) => {
  const burst = paragraphs.flat().find(([, part]) => part.startsWith(text));
  if (!burst) throw new Error('Missing reply cue ' + text);
  return fourth + actFour.reply + burst[0];
};

// Global frames. The two piano recordings are independent of the gap between them.
export const cues = {
  fps,
  second,
  photo: second + actTwo.photo,
  name: second + actTwo.reveal,
  third,
  load: third + actThree.loading,
  loaded: third + actThree.loaded,
  she: third + actThree.voices[0].at,
  I: third + actThree.voices[3].at,
  prose: third + actThree.paragraph,
  no: word('不，不，不'),
  tomorrow: word('我想和你说明天见'),
  every: word('我想每天都见到你'),
  last: third + actThree.glyphFrames.at(-1)!,
  fold: third + actThree.foldStart,
  latch: third + actThree.close,
  shot17,
  fourth,
  enter: fourth + actFour.enter,
  but: says('不过'),
  good: says('好必应'),
  pause: says('对了'),
  counter: fourth + actFour.counter,
  ink: fourth + ending.ink,
  love: fourth + ending.love,
  grey: fourth + ending.grey,
  black,
  end: black + credits.durationInFrames,
};

export const scoreParts = [
  { file: 'score/memory', from: cues.photo, until: cues.fold },
  { file: 'score/return', from: cues.but, until: cues.grey },
] as const;
