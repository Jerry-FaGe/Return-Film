import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

export const Placeholder = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const progress = durationInFrames > 1 ? frame / (durationInFrames - 1) : 0;
  const wholeSeconds = Math.floor(frame / fps);
  const timecode = [
    Math.floor(wholeSeconds / 60),
    wholeSeconds % 60,
    frame % fps,
  ]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');

  return (
    <AbsoluteFill className="canvas">
      <div className="canvas-guide" aria-hidden="true" />

      <header className="slate-header">
        <span>SCREENLIFE / WORKSPACE</span>
        <span>01 — 工程骨架</span>
      </header>

      <main className="slate-main">
        <p className="eyebrow">COMPOSITION / SCAFFOLD</p>
        <h1>画布已就绪</h1>
        <p className="specification">
          {width} × {height} <span>·</span> {fps} fps <span>·</span>{' '}
          {durationInFrames / fps} s
        </p>
      </main>

      <footer className="slate-footer">
        <div className="time-readout">
          <span className="timecode" data-testid="timecode">
            {timecode}
          </span>
          <span className="frame-count" data-testid="frame-count">
            FRAME {String(frame).padStart(4, '0')} /{' '}
            {String(durationInFrames - 1).padStart(4, '0')}
          </span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="片段播放进度"
          aria-valuemin={0}
          aria-valuemax={durationInFrames - 1}
          aria-valuenow={frame}
        >
          <div
            className="progress-fill"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </footer>
    </AbsoluteFill>
  );
};
