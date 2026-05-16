// Tiny inline SVG doodles used as decorative accents around the page.
// Kept simple and hand-drawn-looking — varying stroke widths and slight
// asymmetry give a felt-tip / sketchbook feel.

export function Scribble({
  width = 260,
  className = "",
}: {
  width?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 260 22"
      width={width}
      height={22}
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 14 Q 30 4, 60 12 T 120 9 Q 150 5, 180 14 T 256 7"
        stroke="#ffd93d"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Star({
  size = 28,
  fill = "#ffd93d",
  stroke = "#1a1a1a",
  className = "",
  style,
}: {
  size?: number;
  fill?: string;
  stroke?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M12 2.5 L14.2 9 L21 9.8 L15.8 14.2 L17.4 21 L12 17.3 L6.6 21 L8.2 14.2 L3 9.8 L9.8 9 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Sparkle({
  size = 22,
  color = "#ff6b6b",
  className = "",
  style,
}: {
  size?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M12 3 L12 21 M3 12 L21 12 M5.5 5.5 L18.5 18.5 M18.5 5.5 L5.5 18.5"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function Squiggle({
  width = 90,
  color = "#4d96ff",
  className = "",
  style,
}: {
  width?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 90 24"
      width={width}
      height={24}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M4 12 Q 14 2, 24 12 T 44 12 T 64 12 T 86 12"
        stroke={color}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
