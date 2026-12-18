import { actTwo, type ToolState } from '../content/act-two';
import type { ActThreeState } from '../content/act-three';

export type DrawerTask = ToolState | NonNullable<ActThreeState['weights']>;

export function ToolIcon({ task }: { task: DrawerTask }) {
  const { kind, elapsed, motion } = task;
  const sweep = elapsed / (actTwo.photo - actTwo.filename);
  const focus = (1 + Math.cos((elapsed * Math.PI) / 22)) * 0.84 * motion;
  const ink = {
    weights: (
      <>
        <path d="m2.2 8 9.8-5 9.8 5-9.8 5z" />
        {[0, 1].map((i) => (
          <path
            key={i}
            transform={`translate(0 ${(1 + i) * motion * (1 + Math.sin(elapsed * 0.15)) * 0.65})`}
            d={`M2.2 ${12 + i * 4}l9.8 5 9.8-5`}
          />
        ))}
      </>
    ),
    search: (
      <>
        <path d="M11 19H4.9A2.4 2.4 0 0 1 2.5 16.6V6a2.25 2.25 0 0 1 2.25-2.25h4.1l2.5 2.5h7.4a2.4 2.4 0 0 1 2.35 2.4v2.1M2.5 9.25h13" />
        <g
          transform={`translate(${motion * 1.55 * Math.sin(elapsed * 0.19)} ${motion * 0.92 * Math.sin(elapsed * 0.24)})`}
        >
          <circle cx="16.25" cy="15.65" r="3.9" />
          <path d="m19.1 18.5 3 3" />
        </g>
      </>
    ),
    image: (
      <>
        <rect x="2.4" y="3.6" width="19.2" height="16.8" rx="3.6" />
        <circle cx="8.05" cy="9.05" r="1.64" />
        <path d="m3.7 18.5 4.6-4.3a1.3 1.3 0 0 1 1.8 0l2.1 2.05 4.9-5a1.35 1.35 0 0 1 1.9-.04l2.45 2.3" />
        {motion > 0 && (
          <path
            d={`M5 ${6 + sweep * 12}h14`}
            strokeWidth="1.4"
            opacity={0.74 * Math.sin(Math.PI * sweep)}
          />
        )}
      </>
    ),
    signal: [2, 10, 18, 8, 14, 4].map((length, i) => {
      const height =
        length +
        motion *
          (3.4 * Math.sin(elapsed * 0.146 + i * 1.83) +
            1.68 * Math.cos(elapsed * 0.22 - i * 0.82) +
            (10 - length) * 0.32);
      return <path key={i} d={`M${2 + 4 * i} ${12 - height / 2}v${height}`} />;
    }),
    memory: (
      <g transform="rotate(-32 12 12)">
        {[1, -1].map((d) => (
          <ellipse
            key={d}
            transform={`rotate(${d * motion * 23 * Math.sin(elapsed * 0.073)} 12 12)`}
            cx="12"
            cy="12"
            rx={d === 1 ? 10.8 : 6.5}
            ry={d === 1 ? 6.5 : 10.8}
          />
        ))}
      </g>
    ),
    name: (
      <>
        {[0, 90, 180, 270].map((angle) => (
          <path
            key={angle}
            transform={`rotate(${angle} 12 12) translate(${focus} ${focus})`}
            d="M8 3H5a2 2 0 0 0-2 2v3"
          />
        ))}
        <circle cx="12" cy="9.6" r="3.05" />
        <path d="M6.9 17.55a5.7 5.7 0 0 1 10.2 0" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={kind === 'memory' ? 1.52 : 1.62}
    >
      {ink[kind]}
    </svg>
  );
}

export function Thread({ frame }: { frame: number }) {
  const phase = (frame * Math.PI) / 216;
  return (
    <svg width="42" height="42" viewBox="-21 -21 42 42" fill="none">
      <defs>
        <linearGradient id="strand" x1="0" y1="0" x2="1" y2=".54">
          <stop stopColor="#8094b8" />
          <stop offset=".35" stopColor="#d9eaff" />
          <stop offset=".6" stopColor="#8691ae" />
          <stop offset=".92" stopColor="#e7eefc" />
        </linearGradient>
      </defs>
      {Array.from({ length: 25 }, (_, i) => {
        const u = (i * Math.PI * 2) / 25;
        const points = Array.from({ length: 71 }, (_, k) => {
          const t = (k * Math.PI * 2) / 70;
          const radius =
            13.6 +
            Math.sin(t * 3 + u + phase) * 3.2 +
            Math.sin(3 * t - 0.7 + 0.36 * Math.sin(phase)) * 1.8;
          return [
            Math.cos(t) * radius + 1.7 * Math.cos(u + phase * 0.5),
            0.96 * Math.sin(t) * radius + 1.7 * Math.sin(u + phase * 0.5),
          ]
            .map((x) => x.toFixed(2))
            .join(',');
        });
        return (
          <path
            key={i}
            d={'M' + points.join('L') + 'Z'}
            stroke="url(#strand)"
            strokeWidth=".58"
            opacity=".67"
          />
        );
      })}
    </svg>
  );
}
