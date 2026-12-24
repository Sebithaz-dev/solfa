import type { ClefId } from "@/lib/music/types";
import { yForPosition } from "./scoreLayout";

/**
 * Trazados de clave basados en Material Design Icons (@mdi/svg, Apache-2.0),
 * incrustados como SVG nativo para no depender de fuentes musicales externas.
 * Cada glifo se transforma para anclar su centro musical a la línea correcta.
 */
const TREBLE_PATH =
  "M13 11V7.5L15.2 5.29C16 4.5 16.15 3.24 15.59 2.26C15.14 1.47 14.32 1 13.45 1C13.24 1 13 1.03 12.81 1.09C11.73 1.38 11 2.38 11 3.5V6.74L7.86 9.91C6.2 11.6 5.7 14.13 6.61 16.34C7.38 18.24 9.06 19.55 11 19.89V20.5C11 20.76 10.77 21 10.5 21H9V23H10.5C11.85 23 13 21.89 13 20.5V20C15.03 20 17.16 18.08 17.16 15.25C17.16 12.95 15.24 11 13 11M13 3.5C13 3.27 13.11 3.09 13.32 3.03C13.54 2.97 13.77 3.06 13.88 3.26C14 3.46 13.96 3.71 13.8 3.87L13 4.73V3.5M11 11.5C10.03 12.14 9.3 13.24 9.04 14.26L11 14.78V17.83C9.87 17.53 8.9 16.71 8.43 15.57C7.84 14.11 8.16 12.45 9.26 11.33L11 9.5V11.5M13 18V12.94C14.17 12.94 15.18 14.04 15.18 15.25C15.18 17 13.91 18 13 18Z";

const BASS_PATH =
  "M18.5 5A1.5 1.5 0 1 1 17 6.5A1.5 1.5 0 0 1 18.5 5M18.5 11A1.5 1.5 0 1 1 17 12.5A1.5 1.5 0 0 1 18.5 11M10 4A5 5 0 0 0 5 9V10A2 2 0 1 0 7.18 8A3 3 0 0 1 10 6A4 4 0 0 1 14 10C14 13.59 11.77 16.19 7 18.2L7.76 20.04C13.31 17.72 16 14.43 16 10A6 6 0 0 0 10 4Z";

const C_CLEF_PATH =
  "M5 4H7V20H5M15.46 13H14.83L13.83 12L14.83 11H15.46A3.5 3.5 0 1 0 11.96 7.5H13.96A1.5 1.5 0 1 1 15.46 9H14L12 11H11V4H9V20H11V13H12L14 15H15.46A1.5 1.5 0 1 1 13.96 16.5H11.96A3.5 3.5 0 1 0 15.46 13Z";

export function ClefGlyph({ clef }: { clef: ClefId }) {
  if (clef === "treble") {
    // El centro del glifo (13, 15.25) coincide con la 2.ª línea (Sol).
    const scale = 4.15;
    const anchorX = 64;
    const anchorY = yForPosition(2);
    const tx = anchorX - 13 * scale;
    const ty = anchorY - 15.25 * scale;
    return (
      <path
        d={TREBLE_PATH}
        transform={`translate(${tx} ${ty}) scale(${scale})`}
        fill="currentColor"
      />
    );
  }

  if (clef === "bass") {
    // Los dos puntos abrazan la 4.ª línea (Fa), situada en y = 8 del glifo.
    const scale = 3.7;
    const anchorX = 68;
    const anchorY = yForPosition(6);
    const tx = anchorX - 8 * scale;
    const ty = anchorY - 8 * scale;
    return (
      <path
        d={BASS_PATH}
        transform={`translate(${tx} ${ty}) scale(${scale})`}
        fill="currentColor"
      />
    );
  }

  // Clave de Do: el centro del glifo (12, 12) señala la línea de Do.
  const targetLinePosition = clef === "alto" ? 4 : 6;
  const scale = 3.6;
  const anchorX = 68;
  const anchorY = yForPosition(targetLinePosition);
  const tx = anchorX - 12 * scale;
  const ty = anchorY - 12 * scale;
  return (
    <path
      d={C_CLEF_PATH}
      transform={`translate(${tx} ${ty}) scale(${scale})`}
      fill="currentColor"
    />
  );
}
