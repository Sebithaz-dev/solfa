/** Coordenadas compartidas por todos los componentes SVG musicales. */
export const SCORE_WIDTH = 440;
export const SCORE_HEIGHT = 204;

export const STAFF_LEFT = 26;
export const STAFF_RIGHT = 414;
export const STAFF_TOP = 88;
export const STAFF_LINE_COUNT = 5;
export const STAFF_LINE_GAP = 14;
export const STAFF_BOTTOM =
  STAFF_TOP + (STAFF_LINE_COUNT - 1) * STAFF_LINE_GAP;

export const NOTE_X = 308;
export const LEDGER_HALF_WIDTH = 15;
export const STAFF_STROKE_WIDTH = 1.7;

/** Altura vertical de una posición; cada paso diatónico avanza medio espacio. */
export function yForPosition(position: number): number {
  return STAFF_BOTTOM - position * (STAFF_LINE_GAP / 2);
}
