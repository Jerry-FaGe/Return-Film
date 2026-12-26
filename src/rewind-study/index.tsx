import { Composition, registerRoot } from 'remotion';
import { Rewind } from '../rewind/Rewind';
import { last } from '../rewind/timeline';
import { shot17Config } from '../video-config';

// Silent comparison cuts share the exact picture used by Shot17.
const Root = () => (
  <>
    <Composition
      {...shot17Config}
      id="RewindStudyV9"
      component={Rewind}
      durationInFrames={last + 1}
    />
    <Composition {...shot17Config} id="RewindStudyV14" component={Rewind} />
  </>
);
registerRoot(Root);
