import { Img } from 'remotion';
import tomorrow from '../../docs/new-bing/plates/06-act2-screenshot-fused.png';
import type { ReactNode } from 'react';
import type { ActTwoState } from '../content/act-two';
import { icon } from './ClientIcons';
import { Thread, ToolIcon, type DrawerTask } from './ThoughtIcons';

// Fade a whole row at the upper edge so a scroll stop cannot leave a
// fragment of an icon or a strip of the blue photograph below the title.
function visibility(distance: number, range: number) {
  const t = Math.min(1, Math.max(0, distance / range));
  return t * t * (3 - 2 * t);
}

export function Task({
  task,
  compact,
  photo,
  scroll = 0,
}: {
  task: DrawerTask;
  compact: number;
  photo: number;
  scroll?: number;
}) {
  const { kind, y, bright, text, value, opacity } = task;
  const scale = (23 + 2.5 * bright - compact) / 23;
  const named = kind === 'name' || kind === 'weights';
  const reveal = kind === 'image' ? photo : 1;
  return (
    <div
      className="task"
      data-tool={kind}
      data-running={task.active}
      style={{
        top: y,
        opacity: opacity * visibility(y - scroll - 39, 15),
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
        {'suffix' in task && task.suffix && <span>{task.suffix}</span>}
      </div>
    </div>
  );
}
export const clearance = 18.5;
const bodyY = 460;
const dotY = bodyY + 20.5;
export function Line({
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

function History({
  state: s,
  linked = false,
  scroll = 0,
}: {
  state: ActTwoState;
  linked?: boolean;
  scroll?: number;
}) {
  const { tasks, compact, photo, photoY, closing } = s;
  const last = tasks.at(-1);
  return (
    <>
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
        <Task
          key={task.kind}
          task={task}
          compact={compact}
          photo={photo}
          scroll={scroll}
        />
      ))}
      {photo > 0 && (
        <div
          className="photo"
          style={{
            top: photoY,
            height: 138 * photo,
            opacity:
              Math.min(1, photo * 3) * visibility(photoY + 54 - scroll, 39),
          }}
        >
          <Img
            src={tomorrow}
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
            fade={!linked}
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
    </>
  );
}

export function ThoughtDrawer({
  state: s,
  scroll = 0,
  linked,
  children,
}: {
  state: ActTwoState;
  scroll?: number;
  linked?: boolean;
  children?: ReactNode;
}) {
  // Once the photograph has passed, clear the trailing strokes of a
  // 41px text row before the viewport comes to rest between lines.
  const edge = 24 + 12 * visibility(scroll - 202, 60);
  return (
    <div className="thought-drawer">
      <div className="thinking" style={{ transform: `translateY(${s.top}px)` }}>
        <div className="caption" style={{ opacity: s.opening }}>
          <div className="pivot">
            <Thread frame={s.frame} />
          </div>
          <span>正在思考…</span>
          {icon('down', 20, 1.85)}
        </div>
        {children ? (
          <div
            className="history-viewport"
            style={{
              maskImage: `linear-gradient(transparent ${edge}px,black ${24 + Math.min(24, scroll * 2)}px)`,
            }}
          >
            <div
              className="history-scroll"
              style={{ transform: `translateY(${-scroll}px)` }}
            >
              <History state={s} linked={linked} scroll={scroll} />
              {children}
            </div>
          </div>
        ) : (
          <History state={s} />
        )}
      </div>
    </div>
  );
}
