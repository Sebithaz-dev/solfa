import type { EarMode } from "@/lib/ear/settings";

function NoteMark({
  x,
  y,
  scale = 1,
  color = "var(--accent-solid)",
}: {
  x: number;
  y: number;
  scale?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        cx="0"
        cy="18"
        rx="10"
        ry="7.5"
        transform="rotate(-22 0 18)"
        fill={color}
      />
      <rect x="8" y="-12" width="3.6" height="30" rx="1.8" fill={color} />
      <path
        d="M11.6 -12c8 1.5 11 6.5 10 13.5-1.5-5-5.2-7.5-10-8.5Z"
        fill={color}
      />
    </g>
  );
}

export function EarModeIllustration({
  mode,
  className = "h-24 w-full sm:h-28",
}: {
  mode: EarMode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 120"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect
        x="14"
        y="14"
        width="172"
        height="92"
        rx="18"
        fill="var(--accent-soft)"
        opacity="0.62"
      />

      {mode === "note" ? (
        <>
          <path
            d="M61 48c-6 7-6 17 0 24"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M50 40c-11 12-11 28 0 40"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.5"
          />
          <circle
            cx="100"
            cy="60"
            r="30"
            fill="var(--surface)"
            stroke="var(--line)"
            strokeWidth="2"
          />
          <NoteMark x={94} y={50} scale={0.95} />
          <path
            d="M139 48c6 7 6 17 0 24"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M150 40c11 12 11 28 0 40"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.5"
          />
        </>
      ) : (
        <>
          <path
            d="M88 60c8-19 24-29 42-29"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="1 7"
          />
          <circle
            cx="67"
            cy="76"
            r="23"
            fill="var(--surface)"
            stroke="var(--line)"
            strokeWidth="2"
          />
          <NoteMark x={62} y={70} scale={0.68} />
          <circle
            cx="133"
            cy="44"
            r="23"
            fill="var(--accent-soft)"
            stroke="var(--accent)"
            strokeWidth="2"
          />
          <NoteMark x={128} y={38} scale={0.68} color="var(--accent-strong)" />
        </>
      )}
    </svg>
  );
}
