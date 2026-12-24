/**
 * Tipos del dominio musical de SolFa.
 *
 * Convención de octavas: notación científica, donde C4 (Do4) es el Do central
 * del piano. La octava cambia al pasar de B a C: B3 está inmediatamente por
 * debajo de C4 y B4 por debajo de C5.
 */

export type Step = "C" | "D" | "E" | "F" | "G" | "A" | "B";

/** -1 = bemol, 0 = natural, +1 = sostenido. */
export type Accidental = -1 | 0 | 1;

export interface Pitch {
  readonly step: Step;
  readonly octave: number;
  readonly accidental: Accidental;
}

export type ClefId = "treble" | "alto" | "tenor" | "bass";

export type ClefFamilyId = "G" | "C" | "F";

/** Clave interna con notación de letras (C, D, E...). */
export type NoteAnswerKey = string;
