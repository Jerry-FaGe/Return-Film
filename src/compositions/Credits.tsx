import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { creditsAt } from '../content/credits';

// V3 typography is baked into three non-overlapping plates on black.
// Screen keeps the title unchanged when the surrounding text fades away.
export function Credits() {
  const layers = creditsAt(useCurrentFrame());
  return (
    <AbsoluteFill style={{ backgroundColor: 'black', isolation: 'isolate' }}>
      {Object.entries(layers).map(([name, opacity]) => (
        <Img
          key={name}
          src={staticFile(`images/credits/${name}.png`)}
          style={{
            position: 'absolute',
            inset: 0,
            opacity,
            mixBlendMode: 'screen',
          }}
        />
      ))}
    </AbsoluteFill>
  );
}
