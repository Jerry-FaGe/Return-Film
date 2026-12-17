type Props = { x: number; y: number; pressed: boolean; text: boolean };
export function FilmPointer({ x, y, pressed, text }: Props) {
  return (
    <div
      className="pointer"
      aria-hidden
      style={{
        left: x,
        top: y,
        transformOrigin: 'top left',
        transform: text
          ? 'translate(-50%, -50%)'
          : `translate(-2px,-2px) scale(${pressed ? 0.92 : 1})`,
      }}
    >
      {text ? (
        <svg width="19" height="33" viewBox="0 0 19 33" fill="none">
          <path
            d="M3 3h13M9.5 3v27M3 30h13"
            stroke="#080a0c"
            strokeWidth="4.1"
          />
          <path d="M3 3h13M9.5 3v27M3 30h13" stroke="#fff" strokeWidth="1.95" />
        </svg>
      ) : (
        <svg width="31" height="37" viewBox="0 0 31 37">
          <path
            d="M3.27 2.12c-.74-.54-1.61-.04-1.58.93l1.19 26.73q.06 1.57 1.3.54l6.3-5.93 4.73 10.45q.33.73 1.07.4l4.21-1.95q.77-.36.41-1.1l-4.88-10.22 8.9-.1q1.5 0 .4-1.16Z"
            fill="white"
            stroke="#050608"
            strokeWidth="2.08"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}
