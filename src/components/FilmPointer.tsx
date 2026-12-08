type FilmPointerProps = {
  x: number;
  y: number;
  pressed: boolean;
  blocked: boolean;
};

export const FilmPointer = ({ x, y, pressed, blocked }: FilmPointerProps) => (
  <div
    className="act1-pointer"
    style={{
      transform: `translate(${x}px, ${y}px) scale(${pressed ? 0.94 : 1})`,
    }}
    aria-hidden="true"
  >
    <svg width="31" height="39" viewBox="0 0 31 39">
      <path
        d="M3 2 25 25 16 25 21 35 16 38 11 27 3 34Z"
        fill="#fafafa"
        stroke="#101114"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
    {blocked ? <span className="act1-forbidden">⊘</span> : null}
  </div>
);
