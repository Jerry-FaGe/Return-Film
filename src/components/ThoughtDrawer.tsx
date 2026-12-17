import { Img, staticFile } from 'remotion';
import { type ActTwoState, type ToolState } from '../content/act-two';
import { icon } from './ClientIcons';
import { Thread, ToolIcon } from './ThoughtIcons';

function Task({
  task,
  compact,
  photo,
}: {
  task: ToolState;
  compact: number;
  photo: number;
}) {
  const { kind, y, bright, text, value, opacity } = task;
  const scale = (23 + 2.5 * bright - compact) / 23;
  const named = kind === 'name';
  const reveal = kind === 'image' ? photo : 1;
  return (
    <div
      className="task"
      data-tool={kind}
      data-running={task.active}
      style={{
        top: y,
        opacity,
        color: `color-mix(in srgb, color-mix(in srgb, #a4aebf, #949eb0 ${compact * 100}%), #f0f3f9 ${bright * 100}%)`,
      }}
    >
      <span
        className="glyph"
        style={{
          color: `color-mix(in srgb, #919eb0, #dbe6fa ${bright * 100}%)`,
        }}
      >
        <ToolIcon task={task} />
      </span>
      <div
        className="description"
        style={{
          transform: `scale(${scale})`,
          fontWeight: 410 + 20 * bright,
          columnGap: 7 * reveal,
        }}
      >
        {kind === 'image' ? (
          // Grow to the rendered label width without reserving space before the preview.
          <span
            style={{
              display: 'grid',
              gridTemplateColumns: `minmax(0, ${reveal}fr)`,
              opacity: reveal,
            }}
          >
            <span style={{ overflow: 'hidden' }}>{text}</span>
          </span>
        ) : (
          text
        )}
        {value && (
          <span
            className={named ? 'identity' : 'filename'}
            style={
              named
                ? {
                    fontSize: 23 + 1.35 * bright,
                    color: `color-mix(in srgb, #b4bece, #f2f5ff ${bright * 100}%)`,
                    fontWeight: 450 + 65 * bright,
                  }
                : {}
            }
          >
            {value}
          </span>
        )}
      </div>
    </div>
  );
}
const clearance = 18.5;
const bodyY = 460;
const dotY = bodyY + 20.5;
function Line({
  start,
  end,
  fade = false,
  opacity = 1,
}: {
  start: number;
  end: number;
  fade?: boolean;
  opacity?: number;
}) {
  if (end <= start) return null;
  return (
    <i
      className={fade ? 'stem fading' : 'stem'}
      style={{ top: start, height: end - start, opacity }}
    />
  );
}

// Close the break in the stem as the opening marker disappears.
function Opening({ state: s }: { state: ActTwoState }) {
  const y = s.openingY;
  if (!s.openingDot || !s.openingOpacity) return null;
  return (
    <>
      <Line start={24} end={y - 8 * s.openingOpacity} opacity={s.openingDot} />
      <div className="early-scroll" style={{ opacity: s.openingOpacity }}>
        <i className="thought-dot" style={{ top: y, opacity: s.openingDot }} />
        {!s.tasks.length && (
          <Line start={y + 8} end={y + 8 + 18} fade opacity={s.openingDot} />
        )}
        <div className="inner" style={{ top: y - 20.5 }}>
          {s.openingText}
        </div>
      </div>
    </>
  );
}

export function ThoughtDrawer({ state: s }: { state: ActTwoState }) {
  const { tasks, top, compact, photo, photoY, frame, closing } = s;
  const last = tasks.at(-1);
  return (
    <div className="thought-drawer">
      <div className="thinking" style={{ transform: `translateY(${top}px)` }}>
        <div className="caption" style={{ opacity: s.opening }}>
          <div className="pivot">
            <Thread frame={frame} />
          </div>
          <span>正在思考…</span>
          {icon('down', 20, 1.85)}
        </div>
        <Opening state={s} />
        {tasks.map((task, i) => {
          const previous = tasks[i - 1];
          const start = previous
            ? previous.y + clearance
            : s.openingOpacity
              ? s.openingY + 8 * s.openingOpacity
              : 24;
          return (
            <Line
              key={task.kind}
              start={start}
              end={task.y - clearance}
              opacity={previous ? task.opacity : 1}
            />
          );
        })}
        {last?.kind === 'image' && photo > 0 && (
          <Line
            start={last.y + clearance}
            end={photoY + 132 * photo}
            fade
            opacity={photo}
          />
        )}
        {tasks.map((task) => (
          <Task key={task.kind} task={task} compact={compact} photo={photo} />
        ))}
        {photo > 0 && (
          <div
            className="photo"
            style={{
              top: photoY,
              height: 138 * photo,
              opacity: Math.min(1, photo * 3),
            }}
          >
            <Img
              src={staticFile('images/tomorrow-placeholder.png')}
              width={626}
              height={138}
              alt="那你明天还会来找我吗？😊"
            />
          </div>
        )}
        {s.dot > 0 && last && (
          <>
            <Line start={last.y + clearance} end={dotY - 8} opacity={s.dot} />
            <i className="thought-dot" style={{ top: dotY, opacity: s.dot }} />
            <Line
              start={dotY + 8}
              end={dotY + 8 + s.guide}
              fade
              opacity={s.dot}
            />
            <div className="inner closing" style={{ top: bodyY }}>
              <div>{closing.found}</div>
              <div>
                <span className="pause">{closing.pause}</span>
                {closing.reflection}
              </div>
              <div>{closing.question}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
