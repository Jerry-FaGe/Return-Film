import { Html5Audio, staticFile } from 'remotion';
import { Rewind } from '../rewind/Rewind';

export function Shot17() {
  return (
    <>
      <Rewind />
      <Html5Audio src={staticFile('audio/shot-17/mix.wav')} />
    </>
  );
}
