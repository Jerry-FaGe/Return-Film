import { Img, staticFile } from 'remotion';
const glyphs = {
  sidebar: (
    <>
      <rect x="2.5" y="3.8" height="16.4" width="19" rx="3.4" />
      <path d="M9 4.5v15M5.6 8h.3m-.3 3h.3" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="7.15" />
      <path d="m16 16 5 5" />
    </>
  ),
  new: (
    <>
      <path d="M12.6 4H8c-2.8 0-4.5 1.75-4.5 4.5v7.6c0 2.76 1.75 4.4 4.5 4.4h7.65c2.8 0 4.45-1.75 4.45-4.5v-4.3" />
      <path d="m9.9 14.08.7-3.1 8.17-8.07a1.64 1.64 0 0 1 2.32 2.32l-8.12 8.13Z" />
    </>
  ),
  layers: (
    <>
      <path d="M12.96 3.05a2.4 2.4 0 0 0-1.92 0L2.91 6.9c-.68.34-.68.86 0 1.2l8.13 3.86c.62.28 1.3.28 1.92 0l8.13-3.86c.68-.34.68-.86 0-1.2Z" />
      <path d="m2.6 12 8.44 4.06c.62.28 1.3.28 1.92 0L21.4 12m-18.8 4.57 8.44 4.05c.62.28 1.3.28 1.92 0l8.44-4.05" />
    </>
  ),
  memory: (
    <>
      <g transform="rotate(-32 12 12)">
        <ellipse cx="12" cy="12" rx="10.8" ry="6.5" />
        <ellipse cx="12" cy="12" rx="6.5" ry="10.8" />
      </g>
    </>
  ),
  calendar: (
    <>
      <rect x="3.6" y="5" width="16.8" height="15.8" rx="3.4" />
      <path d="M4 10h16M8 3v4m8-4v4m-8 7h.2m3.8 0h.2m3.8 0h.2m-8.2 3h.2m3.8 0h.2" />
    </>
  ),
  down: (
    <>
      <path d="M5.6 9.4 12 15.9l6.4-6.5" />
    </>
  ),
  up: (
    <>
      <path d="m5.6 14.6 6.4-6.5 6.4 6.5" />
    </>
  ),
  next: (
    <>
      <path d="m9.5 5.3 6.7 6.7-6.7 6.7" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3.46" />
      <path
        d="m9.79 3.07.66-1.1h3.1l.66 1.1a2.95 2.95 0 0 0 3.13 1.28l1.26-.32 2.17 2.24-.27 1.21a2.87 2.87 0 0 0 1.28 3.07l1.05.7v3.13l-1.1.68c-1.15.7-1.64 1.96-1.28 3.2l.26 1.18-2.2 2.21-1.3-.33a2.84 2.84 0 0 0-3.03 1.27l-.68 1.12h-3.07l-.7-1.1A2.92 2.92 0 0 0 6.6 21.3l-1.22.3-2.15-2.19.28-1.25a2.83 2.83 0 0 0-1.28-3.1l-1.06-.7v-3.14l1.07-.65a2.97 2.97 0 0 0 1.28-3.11l-.28-1.19 2.2-2.2 1.2.3a2.96 2.96 0 0 0 3.15-1.3Z"
        transform="translate(1 .1) scale(.916)"
      />
    </>
  ),
  more: (
    <>
      <g fill="currentColor" stroke="none">
        <circle cx="5" cy="12" r="1.43" />
        <circle cx="12" cy="12" r="1.43" />
        <circle cx="19" cy="12" r="1.43" />
      </g>
    </>
  ),
  min: (
    <>
      <path d="M4 12h16" />
    </>
  ),
  max: (
    <>
      <rect x="4.6" y="4.6" width="14.8" height="14.8" rx="1.8" />
    </>
  ),
  close: (
    <>
      <path d="M5 5l14 14M19 5 5 19" />
    </>
  ),
  plus: (
    <>
      <path d="M12 4v16M4 12h16" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.5c2.9 1.93 5.88 3.02 8.3 3.45v4.87c0 4.8-3.44 8.32-8.3 10.8-4.86-2.48-8.3-6-8.3-10.8V5.95C6.13 5.52 9.1 4.43 12 2.5Z" />
    </>
  ),
  bolt: (
    <>
      <path d="m13.8 1.7-10 12.1h7.02l-1.3 8.45L20.1 9.56H13Z" />
    </>
  ),
  reset: (
    <>
      <path d="M3.55 9.15a8.55 8.55 0 1 1-.02 5.75M3.25 3.6v5.75h5.6" />
    </>
  ),
  mic: (
    <>
      <rect x="8.65" y="2.18" width="6.7" height="13.07" rx="3.35" />
      <path d="M5.1 11.7a6.9 6.9 0 0 0 13.8 0M12 18.7v3" />
    </>
  ),
  send: (
    <>
      <path d="M12 20V4.9M4.75 11.8 12 4.5l7.25 7.3" />
    </>
  ),
  check: (
    <>
      <path d="m4.2 12.1 5.07 5.07L20.25 6.2" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" height="13" width="13" rx="3.2" />
      <path d="M4.9 16A3 3 0 0 1 3 13V6a3 3 0 0 1 3-3h7a3 3 0 0 1 3 1.9" />
    </>
  ),
  voice: (
    <>
      <path d="M2.5 10v4h4l5 4.35V5.65L6.5 10h-4ZM15.5 8.6a5 5 0 0 1 0 6.8m3.2-10a9.4 9.4 0 0 1 0 13.2" />
    </>
  ),
  wifi: (
    <>
      <path d="M1.7 8.4a16 16 0 0 1 20.6 0M5.4 12.35a10.35 10.35 0 0 1 13.2 0M8.85 16.1a5.1 5.1 0 0 1 6.3 0" />
      <circle cx="12" cy="19" r="1.5" stroke="none" fill="currentColor" />
    </>
  ),
  battery: (
    <>
      <rect x="1" y="6.3" width="19.7" height="11.4" rx="2.8" />
      <path d="M23 10.6v2.8" />
      <rect
        x="3.2"
        y="8.45"
        width="14"
        height="7.1"
        rx="1.4"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  safe: (
    <>
      <path d="M12 2.5c2.9 1.93 5.88 3.02 8.3 3.45v4.87c0 4.8-3.44 8.32-8.3 10.8-4.86-2.48-8.3-6-8.3-10.8V5.95C6.13 5.52 9.1 4.43 12 2.5Z" />
      <path d="m8.77 11.37 2.17 2.17 4.47-4.47" />
    </>
  ),
  warn: (
    <>
      <path d="M12 2.5c2.9 1.93 5.88 3.02 8.3 3.45v4.87c0 4.8-3.44 8.32-8.3 10.8-4.86-2.48-8.3-6-8.3-10.8V5.95C6.13 5.52 9.1 4.43 12 2.5Z" />
      <path d="M12 7.7v4.73m0 2.97v.03" strokeWidth="2.05" />
    </>
  ),
  eye: (
    <>
      <path d="M12 2.5c2.9 1.93 5.88 3.02 8.3 3.45v4.87c0 4.8-3.44 8.32-8.3 10.8-4.86-2.48-8.3-6-8.3-10.8V5.95C6.13 5.52 9.1 4.43 12 2.5Z" />
      <path
        d="M6.98 11.55q5.02-7.38 10.04 0-5.02 7.38-10.04 0Z"
        strokeWidth="1.34"
      />
      <circle cx="12" cy="11.55" r="1.45" fill="currentColor" stroke="none" />
    </>
  ),
};
export function icon(
  name: keyof typeof glyphs,
  size = 24,
  stroke = 1.65,
  fill = 'none',
) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {glyphs[name]}
    </svg>
  );
}
export function infinity(width: number) {
  return (
    <svg
      aria-label="∞"
      width={width}
      height={width * 0.63}
      viewBox="0 0 46 27"
      fill="none"
    >
      <path
        stroke="currentColor"
        strokeWidth="4.15"
        d="M23 13.5C18.7 7 16.2 3.15 11 3.15c-5.65 0-8.75 4.84-8.75 10.35S5.35 23.85 11 23.85c5.2 0 7.7-3.85 12-10.35s6.8-10.35 12-10.35c5.65 0 8.75 4.84 8.75 10.35S40.65 23.85 35 23.85c-5.2 0-7.7-3.85-12-10.35Z"
      />
    </svg>
  );
}
export const Emblem = ({ size }: { size: number }) => (
  <Img
    alt="ChatGPT"
    src={staticFile('images/openai-blossom-white.png')}
    width={size}
    height={size}
  />
);
export const Taskbar = ({ date = '2038.02.14' }: { date?: string }) => (
  <footer>
    <div className="dock">
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="tiles" x2="1" y2="1">
            <stop stopColor="#f3f6ff" />
            <stop offset="1" stopColor="#9eb9e5" />
          </linearGradient>
          <linearGradient id="lens" x2="0" y2="1">
            <stop stopColor="#cce1f9" stopOpacity=".5" />
            <stop offset="1" stopColor="#647aa3" stopOpacity=".2" />
          </linearGradient>
          <linearGradient id="folder" x2="0" y2="1">
            <stop stopColor="#ffe4aa" />
            <stop offset="1" stopColor="#e2ae68" />
          </linearGradient>
          <radialGradient id="aqua" cx=".32" cy=".06" r="1.08">
            <stop stopColor="#99e2db" />
            <stop offset=".62" stopColor="#519bd3" />
            <stop offset="1" stopColor="#4863a4" />
          </radialGradient>
          <linearGradient id="photo" x2=".2" y2="1">
            <stop stopColor="#dfc7fe" />
            <stop offset="1" stopColor="#7a86ce" />
          </linearGradient>
          <linearGradient id="mount" x2=".58" y2="1">
            <stop stopColor="#d2e2f0" />
            <stop offset="1" stopColor="#819ad8" />
          </linearGradient>
        </defs>
      </svg>
      <svg viewBox="0 0 32 32" width={32} height={32}>
        <g fill="url(#tiles)">
          <rect x="3" y="3" width="12.2" height="12.2" rx="4" />
          <rect x="16.8" y="3" width="12.2" height="12.2" rx="4" />
          <rect x="3" y="16.8" width="12.2" height="12.2" rx="4" />
          <rect x="16.8" y="16.8" width="12.2" height="12.2" rx="4" />
        </g>
      </svg>
      <svg viewBox="0 0 32 32" width={32} height={32}>
        <circle
          cx="14.2"
          cy="14.3"
          r="9.92"
          fill="url(#lens)"
          stroke="#e6ebf6"
          strokeWidth="2.2"
        />
        <path
          d="M21.4 21.7 28 28.36"
          stroke="#d2d9e6"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      </svg>
      <svg viewBox="0 0 32 32" width={32} height={32}>
        <path
          d="M1 8a3.5 3.5 0 0 1 3.5-3.5H12L16 8h11.5A3.5 3.5 0 0 1 31 11.5V25H1Z"
          fill="#c98740"
        />
        <rect x="3.4" y="10" rx="1.65" width="25" height="13" fill="#fff1d4" />
        <rect
          x="1"
          y="12"
          width="30"
          height="16.8"
          fill="url(#folder)"
          rx="3.3"
        />
      </svg>
      <svg viewBox="0 0 32 32" width={32} height={32}>
        <circle cx="16" cy="16" r="14.2" fill="url(#aqua)" />
        <path
          d="M1.8 16a14.2 14.2 0 0 0 26 7c-9.4 5.1-23.5 2.27-24.2-13.9Z"
          fill="#d2f4ff"
          opacity=".52"
        />
        <path d="M19.1 18.3 24.8 7l-11.5 6.35L7 25Z" fill="#e6f7ff" />
        <path d="m7 25 12.1-6.7-5.8-4.95Z" fill="#304872" />
      </svg>
      <svg viewBox="0 0 32 32" width={32} height={32}>
        <rect
          x="1.9"
          y="1.9"
          width="28.2"
          height="28.2"
          rx="8"
          fill="url(#photo)"
        />
        <circle cx="11" cy="11" r="3" fill="#eeeefe" />
        <path
          d="m3.5 23 7.8-6.8c1.66-1.5 3.41-.1 5.7 1l5.54-5.34c2-1.82 3.42.41 5.96 3.87V23q0 5.59-6.7 5.59H10.62q-6.93 0-7.12-5.59Z"
          fill="url(#mount)"
        />
      </svg>
      <div className="active">
        <Emblem size={29} />
      </div>
    </div>
    <div className="tray">
      {icon('up', 18, 2)}
      <b>中</b>
      {icon('wifi', 21, 1.91)}
      {icon('voice', 21, 1.87)}
      {icon('battery', 23, 1.4)}
      <div className="time">
        <strong>21:47</strong>
        <span>{date}</span>
      </div>
    </div>
  </footer>
);
