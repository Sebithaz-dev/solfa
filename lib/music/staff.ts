import { CLEFS } from "./clefs";
import {
  diatonicIndex,
  isAccidental,
  pitchFromDiatonic,
} from "./pitch";
import type { Accidental, ClefId, Pitch } from "./types";

/**
 * Posición en el pentagrama medida en pasos diatónicos:
 *   0 = primera línea (inferior)
 *   1 = primer espacio
 *   2 = segunda línea
 *   ...
 *   8 = quinta línea (superior)
 * Los valores pares fuera de 0..8 son líneas adicionales.
 */
export const STAFF_MIN_POSITION = -6;
export const STAFF_MAX_POSITION = 16;
export const STAFF_POSITIONS: readonly number[] = Array.from(
  { length: 9 },
  (_, index) => index,
);

export function getBottomLineDiatonic(clef: ClefId): number {
  return diatonicIndex(CLEFS[clef].bottomLine);
}

/** Posición diatónica de una altura escrita dentro de una clave. */
export function getStaffPosition(clef: ClefId, pitch: Pitch): number {
  return diatonicIndex(pitch) - getBottomLineDiatonic(clef);
}

/** Altura escrita que ocupa una posición en una clave. */
export function getPitchAtPosition(
  clef: ClefId,
  position: number,
  accidental: Accidental = 0,
): Pitch {
  const safeAccidental: Accidental = isAccidental(accidental) ? accidental : 0;
  return pitchFromDiatonic(
    getBottomLineDiatonic(clef) + position,
    safeAccidental,
  );
}

export function isLinePosition(position: number): boolean {
  return position % 2 === 0;
}

export function isWithinStaff(position: number): boolean {
  return position >= 0 && position <= 8;
}

/** Número de línea (1..5) para posiciones pares dentro del pentagrama. */
export function getLineNumber(position: number): number {
  if (!isLinePosition(position) || !isWithinStaff(position)) {
    throw new Error(`La posición ${position} no es una línea del pentagrama`);
  }
  return position / 2 + 1;
}

/** Número de espacio (1..4) para posiciones impares dentro del pentagrama. */
export function getSpaceNumber(position: number): number {
  if (isLinePosition(position) || !isWithinStaff(position)) {
    throw new Error(`La posición ${position} no es un espacio del pentagrama`);
  }
  return (position + 1) / 2;
}

/**
 * Líneas adicionales que deben dibujarse para una nota, ordenadas de grave
 * a aguda. Una nota en el espacio inmediatamente exterior al pentagrama no
 * necesita línea adicional.
 */
export function getLedgerPositions(position: number): number[] {
  const lines: number[] = [];
  if (position > 8) {
    for (let ledger = 10; ledger <= position; ledger += 2) {
      lines.push(ledger);
    }
  } else if (position < 0) {
    for (let ledger = -2; ledger >= position; ledger -= 2) {
      lines.push(ledger);
    }
    lines.sort((a, b) => a - b);
  }
  return lines;
}

export function getStemDirection(position: number): "up" | "down" {
  return position >= 4 ? "down" : "up";
}

function feminineOrdinal(value: number): string {
  return `${value}.ª`;
}

function masculineOrdinal(value: number): string {
  if (value === 1) return "1.er";
  return `${value}.º`;
}

/**
 * Descripción con artículo ("la 2.ª línea", "el 1.er espacio", "la 1.ª línea
 * adicional inferior") para usarla en explicaciones y feedback.
 */
export function describeStaffPosition(position: number): string {
  if (position === -1) return "el espacio inferior, justo bajo el pentagrama";
  if (position === 9) return "el espacio superior, justo sobre el pentagrama";

  if (isWithinStaff(position)) {
    if (isLinePosition(position)) {
      return `la ${feminineOrdinal(getLineNumber(position))} línea`;
    }
    return `el ${masculineOrdinal(getSpaceNumber(position))} espacio`;
  }

  if (position < -1) {
    if (isLinePosition(position)) {
      return `la ${feminineOrdinal(-position / 2)} línea adicional inferior`;
    }
    const reference = (-position - 1) / 2;
    return `el espacio bajo la ${feminineOrdinal(reference)} línea adicional inferior`;
  }

  if (isLinePosition(position)) {
    return `la ${feminineOrdinal((position - 8) / 2)} línea adicional superior`;
  }
  const reference = (position - 9) / 2;
  return `el espacio sobre la ${feminineOrdinal(reference)} línea adicional superior`;
}
