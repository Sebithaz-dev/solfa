import type { AnswerMethod } from "@/lib/practice/settings";

function IllustrationFrame({
  children,
  className = "h-24 w-full sm:h-28",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 120"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export function AnswerMethodIllustration({
  method,
  className = "h-24 w-full sm:h-28",
}: {
  method: AnswerMethod;
  className?: string;
}) {
  if (method === "keyboard") {
    const whiteWidth = 20;
    const startX = 30;
    const startY = 24;
    const whiteHeight = 72;
    const blackBoundaries = [0, 1, 3, 4, 5];
    return (
      <IllustrationFrame className={className}>
        <rect
          x="14"
          y="14"
          width="172"
          height="92"
          rx="18"
          fill="var(--accent-soft)"
          opacity="0.62"
        />
        {Array.from({ length: 7 }, (_, index) => {
          const active = index === 2 || index === 3;
          return (
            <rect
              key={index}
              x={startX + index * whiteWidth}
              y={startY}
              width={whiteWidth - 1.5}
              height={whiteHeight}
              rx="3.5"
              fill={active ? "var(--accent-soft)" : "var(--surface)"}
              stroke="var(--ink)"
              strokeWidth="2"
              opacity={active ? 1 : 0.95}
            />
          );
        })}
        {blackBoundaries.map((boundary) => (
          <rect
            key={boundary}
            x={
              startX +
              (boundary + 1) * whiteWidth -
              whiteWidth * 0.32 -
              0.75
            }
            y={startY}
            width={whiteWidth * 0.64}
            height={whiteHeight * 0.6}
            rx="3"
            fill="var(--ink)"
          />
        ))}
      </IllustrationFrame>
    );
  }

  return (
    <IllustrationFrame className={className}>
      <rect
        x="14"
        y="14"
        width="172"
        height="92"
        rx="18"
        fill="var(--accent-soft)"
        opacity="0.62"
      />
      {[
        { x: 27, y: 24, label: "Do", active: true },
        { x: 103, y: 24, label: "Re", active: false },
        { x: 27, y: 63, label: "Mi", active: false },
        { x: 103, y: 63, label: "Fa", active: false },
      ].map((option) => (
        <g key={option.label}>
          <rect
            x={option.x}
            y={option.y}
            width="70"
            height="33"
            rx="11"
            fill={option.active ? "var(--accent-solid)" : "var(--surface)"}
            stroke={option.active ? "var(--accent-solid)" : "var(--line)"}
            strokeWidth="2"
          />
          <text
            x={option.x + 35}
            y={option.y + 21.5}
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill={option.active ? "var(--on-accent)" : "var(--ink)"}
            style={{ fontFamily: "inherit" }}
          >
            {option.label}
          </text>
        </g>
      ))}
    </IllustrationFrame>
  );
}
