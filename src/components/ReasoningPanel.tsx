import {
  actOne,
  actOneLayout,
  reasoningLevels,
  type ActOneState,
} from '../content/act-one';
import { icon, infinity } from './ClientIcons';

const { reasoning, rail, extension } = actOneLayout;
const span = rail.max - rail.min;
const trackWidth = span + rail.height + extension;

function particles() {
  let seed = 232;
  const next = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const colors = [
    '#bde8ff',
    '#e2edff',
    '#ffffff',
    '#639ffe',
    '#ced2ff',
    '#97c6ff',
    '#867dff',
    '#ac93ff',
    '#eed9ff',
  ];
  return Array.from({ length: 405 }, (_, id) => ({
    x: next() * trackWidth,
    y: next() * rail.height,
    depth: next(),
    r: 0.4 + next() ** 5,
    color: colors[Math.floor(next() * (id < 190 ? 6 : 9))]!,
    phase: next() * Math.PI * 2,
  }));
}
const stars = particles();
function TrackLights({ state: s }: { state: ActOneState }) {
  const t = s.frame - actOne.fast;
  const after = Math.max(0, s.frame - actOne.breakthrough);
  // Integrate acceleration analytically, so a seek lands on the same stars.
  const travel = t * 0.74 + 7 * (1 - Math.exp(-after / 15)) * after;
  return (
    <svg className="stars" width={trackWidth} height={rail.height}>
      <defs>
        <radialGradient id="star-halo">
          <stop stopColor="#e7e4ff" />
          <stop offset=".3" stopColor="#937aff" stopOpacity=".5" />
          <stop offset="1" stopColor="#4941ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {stars.map(({ x, y, r, depth, phase, color }, i) => {
        if (i >= 190 && !s.unlocked) return null;
        const offset = (travel * (0.37 + depth * 0.9)) % trackWidth;
        const cx = (x + trackWidth - offset) % trackWidth;
        const alpha =
          (0.69 + 0.26 * Math.sin(phase + t * (0.04 + depth * 0.12))) *
          (i >= 190 ? s.colorMix : 0.46 + 0.38 * s.colorMix);
        return (
          <g key={i} opacity={alpha}>
            {s.unlocked && r > 1.1 && (
              <circle
                cx={cx}
                cy={y}
                r={r * 5}
                fill="url(#star-halo)"
                opacity={s.colorMix * 0.73}
              />
            )}
            <circle cx={cx} cy={y} r={r} fill={color} />
          </g>
        );
      })}
    </svg>
  );
}

export function ReasoningPanel({ state: s }: { state: ActOneState }) {
  const distance = s.sliderX - rail.min;
  const glow = (1 - s.sparkProgress) ** 2;
  const warm = s.frame >= actOne.fast - 10 && s.frame < actOne.fast;
  return (
    <div
      className="popup dial"
      style={{
        left: reasoning.x,
        top: reasoning.y,
        width: reasoning.width + s.expansion,
        height: reasoning.height,
        opacity: s.panel,
        transform: `translateX(${s.shake}px) scale(${0.973 + 0.027 * s.panel})`,
      }}
    >
      <div
        className="dial-btn speed"
        style={{ color: warm ? '#f4f7ff' : undefined }}
      >
        {icon('bolt', 26, 1.67, s.fast ? 'currentColor' : 'none')}
      </div>
      <div className="dial-btn restore">{icon('reset', 24, 1.8)}</div>
      <div className="reading">{s.unlocked ? infinity(49) : s.effort}</div>
      <div className="instrument">
        {s.model}
        {icon('next', 16, 2.1)}
      </div>
      <div className="ruler">
        {Array.from({ length: 65 }, (_, i) => (
          <i
            key={i}
            className={`${i % 16 === 0 ? 'big' : i % 8 === 0 ? 'middle' : ''} ${i * 7 === distance ? 'here' : ''}`}
          />
        ))}
      </div>
      <div className="slot">
        <div className="fill" style={{ width: distance + rail.height }}>
          {s.unlocked && (
            <div className="cosmos" style={{ opacity: s.colorMix }} />
          )}
          {s.fast && <TrackLights state={s} />}
          {s.unlocked && s.sparkProgress < 1 && (
            <div
              className="sweep"
              style={{
                left: s.sparkProgress * (span + extension + 120) - 96,
                opacity: glow,
              }}
            />
          )}
        </div>
        <span className="thumb" style={{ left: distance }}>
          <i />
        </span>
        {s.unlocked && glow > 0 && (
          <div
            className="spark"
            style={{ left: span + rail.height, opacity: glow }}
          />
        )}
      </div>
      <div className="labels">
        {reasoningLevels.map((level, i) => (
          <span
            key={level}
            className={level === s.effort ? 'here' : ''}
            style={{ left: i * rail.step }}
          >
            {level}
          </span>
        ))}
      </div>
    </div>
  );
}
