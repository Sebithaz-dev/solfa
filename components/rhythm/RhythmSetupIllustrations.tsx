import type { ReactNode } from "react";
import type { TapDifficulty } from "@/lib/rhythm/patterns";
import type { TimeSignatureInfo } from "@/lib/rhythm/figures";

function IllustrationFrame({
  children,
  className = "h-24 w-full sm:h-28",
}: {
  children: ReactNode;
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

function NoteGlyph({
  x,
  y,
  color,
  filled = true,
}: {
  x: number;
  y: number;
  color: string;
  filled?: boolean;
}) {
  return (
    <g>
      <ellipse
        cx={x}
        cy={y}
        rx="4.2"
        ry="3"
        transform={`rotate(-20 ${x} ${y})`}
        fill={filled ? color : "none"}
        stroke={color}
        strokeWidth={filled ? 0 : 1.7}
      />
      <line
        x1={x + 3.4}
        y1={y - 0.5}
        x2={x + 3.4}
        y2={y - 14}
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Ilustración del modo pulsando: pulso marcado y zona táctil grande. */
export function RhythmTapIllustration({
  className,
}: {
  className?: string;
}) {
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
      <line
        x1="42"
        y1="35"
        x2="158"
        y2="35"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.16"
      />
      {[0, 1, 2, 3].map((index) => (
        <circle
          key={index}
          cx={46 + index * 36}
          cy="35"
          r={index === 0 ? 4.5 : 3.4}
          fill={index === 0 ? "var(--accent-solid)" : "var(--ink)"}
          opacity={index === 0 ? 1 : 0.32}
        />
      ))}
      <rect
        x="44"
        y="52"
        width="112"
        height="44"
        rx="16"
        fill="var(--surface)"
        stroke="var(--accent-solid)"
        strokeWidth="2.5"
      />
      <circle
        cx="100"
        cy="74"
        r="15"
        fill="none"
        stroke="var(--accent-solid)"
        strokeWidth="1.6"
        opacity="0.38"
      />
      <circle cx="100" cy="74" r="7.5" fill="var(--accent-solid)" />
    </IllustrationFrame>
  );
}

/** Ilustración del modo de opción múltiple: cuatro secuencias para elegir. */
export function RhythmChoicesIllustration({
  className,
}: {
  className?: string;
}) {
  const chips = [
    { x: 24, y: 22, active: true, firstFilled: true, secondFilled: true },
    { x: 104, y: 22, active: false, firstFilled: true, secondFilled: false },
    { x: 24, y: 63, active: false, firstFilled: true, secondFilled: true },
    { x: 104, y: 63, active: false, firstFilled: false, secondFilled: true },
  ];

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
      {chips.map((chip, index) => {
        const color = chip.active ? "var(--on-accent)" : "var(--ink)";
        return (
          <g key={index}>
            <rect
              x={chip.x}
              y={chip.y}
              width="72"
              height="34"
              rx="11"
              fill={chip.active ? "var(--accent-solid)" : "var(--surface)"}
              stroke={chip.active ? "var(--accent-solid)" : "var(--line)"}
              strokeWidth="2"
            />
            <NoteGlyph
              x={chip.x + 24}
              y={chip.y + 22}
              color={color}
              filled={chip.firstFilled}
            />
            <NoteGlyph
              x={chip.x + 47}
              y={chip.y + 22}
              color={color}
              filled={chip.secondFilled}
            />
          </g>
        );
      })}
    </IllustrationFrame>
  );
}

/** Ilustración de la duración del patrón: uno o dos compases con sus pulsos. */
export function RhythmMeasuresIllustration({
  measures,
  meter,
  className,
}: {
  measures: 1 | 2;
  meter: TimeSignatureInfo;
  className?: string;
}) {
  const width = measures === 1 ? 104 : 72;
  const gap = 10;
  const totalWidth = measures * width + (measures - 1) * gap;
  const startX = 100 - totalWidth / 2;
  const beats = Array.from({ length: meter.numerator }, (_, index) => index);
  const dotLeft = 18;
  const dotRight = width - 12;
  const dotSpan = dotRight - dotLeft;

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
      {Array.from({ length: measures }, (_, measure) => {
        const x = startX + measure * (width + gap);
        return (
          <g key={measure}>
            <rect
              x={x}
              y="38"
              width={width}
              height="44"
              rx="10"
              fill="var(--surface)"
              stroke="var(--line)"
              strokeWidth="2"
            />
            <line
              x1={x + 7}
              y1="39"
              x2={x + 7}
              y2="81"
              stroke="var(--accent-solid)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {beats.map((beat) => {
              const accent = meter.accents.includes(beat);
              return (
                <circle
                  key={beat}
                  cx={x + dotLeft + (beats.length === 1 ? 0 : (dotSpan * beat) / (beats.length - 1))}
                  cy="60"
                  r={accent ? 4 : 3}
                  fill={accent ? "var(--accent-solid)" : "var(--ink)"}
                  opacity={accent ? 1 : 0.3}
                />
              );
            })}
          </g>
        );
      })}
    </IllustrationFrame>
  );
}

/** Ilustración de dificultad: más figuras y más subdivisión en cada nivel. */
export function RhythmDifficultyIllustration({
  difficulty,
  className,
}: {
  difficulty: TapDifficulty;
  className?: string;
}) {
  const noteCount = difficulty === "easy" ? 2 : difficulty === "normal" ? 4 : 6;
  const spacing = noteCount === 2 ? 46 : noteCount === 4 ? 30 : 21;
  const startX = 100 - ((noteCount - 1) * spacing) / 2;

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
      {difficulty === "challenging" && (
        <line
          x1={startX + 3.4}
          y1="47"
          x2={startX + (noteCount - 1) * spacing + 3.4}
          y2="47"
          stroke="var(--ink)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.85"
        />
      )}
      {Array.from({ length: noteCount }, (_, index) => (
        <NoteGlyph
          key={index}
          x={startX + index * spacing}
          y={76}
          color="var(--ink)"
          filled={difficulty !== "easy"}
        />
      ))}
    </IllustrationFrame>
  );
}
