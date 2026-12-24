import { CLEFS } from "@/lib/music/clefs";
import type { Accidental, ClefId } from "@/lib/music/types";
import { VexFlowDiagram } from "./VexFlowDiagram";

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

/**
 * Pentagrama con una nota, renderizado con VexFlow en cliente.
 * Conserva la API histórica del componente SVG para el resto de la app.
 */
export function StaffNote({
  clef,
  position,
  accidental = 0,
  showClef = true,
  showStem = true,
  label,
  decorative = false,
  className = "text-staff",
}: StaffNoteProps) {
  const accessibleLabel =
    label ?? `Nota en el pentagrama. ${CLEFS[clef].displayName}.`;

  return (
    <VexFlowDiagram
      variant="staff-note"
      clef={clef}
      position={position}
      accidental={accidental}
      showClef={showClef}
      showStem={showStem}
      label={accessibleLabel}
      decorative={decorative}
      className={className}
    />
  );
}
