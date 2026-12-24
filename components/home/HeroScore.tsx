import { ClefGlyph } from "@/components/music/ClefGlyph";
import { NoteGlyph } from "@/components/music/NoteGlyph";
import { SCORE_HEIGHT, SCORE_WIDTH } from "@/components/music/scoreLayout";
import { StaffLines } from "@/components/music/StaffLines";

const HERO_NOTES = [
  { x: 168, position: 0 },
  { x: 222, position: 2 },
  { x: 276, position: 4, accent: true },
  { x: 330, position: 6 },
  { x: 384, position: 8 },
] as const;

/** Ilustración decorativa de la portada: una melodía sencilla en clave de Sol. */
export function HeroScore() {
  return (
    <svg
      viewBox={`0 0 ${SCORE_WIDTH} ${SCORE_HEIGHT}`}
      className="h-auto w-full text-staff"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <StaffLines />
      <ClefGlyph clef="treble" />
      {HERO_NOTES.map((note) => (
        <g
          key={note.x}
          className={"accent" in note && note.accent ? "text-accent-solid" : undefined}
        >
          <NoteGlyph position={note.position} x={note.x} />
        </g>
      ))}
    </svg>
  );
}
