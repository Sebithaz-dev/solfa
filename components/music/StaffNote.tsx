import { CLEFS } from "@/lib/music/clefs";
import type { Accidental, ClefId } from "@/lib/music/types";
import { ClefGlyph } from "./ClefGlyph";
import { NoteGlyph } from "./NoteGlyph";
import { SCORE_HEIGHT, SCORE_WIDTH } from "./scoreLayout";
import { StaffLines } from "./StaffLines";

interface StaffNoteProps {
  clef: ClefId;
  position: number;
  accidental?: Accidental;
  showClef?: boolean;
  showStem?: boolean;
  /** Texto accesible; nunca debe revelar la respuesta en un ejercicio. */
  label?: string;
  decorative?: boolean;
  className?: string;
}

export function StaffNote({
  clef,
  position,
  accidental = 0,
  showClef = true,
  showStem = true,
  label,
  decorative = false,
  className = "",
}: StaffNoteProps) {
  const accessibleLabel =
    label ?? `Nota en el pentagrama. ${CLEFS[clef].displayName}.`;

  return (
    <svg
      viewBox={`0 0 ${SCORE_WIDTH} ${SCORE_HEIGHT}`}
      className={`h-auto w-full text-staff ${className}`.trim()}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : accessibleLabel}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <StaffLines />
      {showClef && <ClefGlyph clef={clef} />}
      <NoteGlyph
        position={position}
        accidental={accidental}
        showStem={showStem}
      />
    </svg>
  );
}
