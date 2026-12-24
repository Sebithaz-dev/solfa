import type {
  Accidental,
  NoteAnswerKey,
  Pitch,
  Step,
} from "./types";

export const STEPS: readonly Step[] = ["C", "D", "E", "F", "G", "A", "B"];

export const STEP_INDEX: Readonly<Record<Step, number>> = {
  C: 0,
  D: 1,
  E: 2,
  F: 3,
  G: 4,
  A: 5,
  B: 6,
};

export const SPANISH_STEP_NAMES: Readonly<Record<Step, string>> = {
  C: "Do",
  D: "Re",
  E: "Mi",
  F: "Fa",
  G: "Sol",
  A: "La",
  B: "Si",
};

export const ACCIDENTAL_SYMBOLS: Readonly<Record<Accidental, string>> = {
  [-1]: "♭",
  0: "",
  1: "♯",
};

/**
 * Alteraciones sencillas idiomáticas por grado. Evitamos E#, B#, Cb y Fb,
 * que aunque son válidas teóricamente, no son adecuadas en una primera
 * aproximación a la lectura con alteraciones.
 */
export const ALLOWED_ACCIDENTALS: Readonly<Record<Step, readonly Accidental[]>> = {
  C: [0, 1],
  D: [-1, 0, 1],
  E: [-1, 0],
  F: [0, 1],
  G: [-1, 0, 1],
  A: [-1, 0, 1],
  B: [-1, 0],
};

export function isAccidental(value: unknown): value is Accidental {
  return value === -1 || value === 0 || value === 1;
}

export function makePitch(
  step: Step,
  octave: number,
  accidental: Accidental = 0,
): Pitch {
  return { step, octave, accidental };
}

/** Índice diatónico absoluto: C0 = 0, C4 = 28. */
export function diatonicIndex(pitch: Pick<Pitch, "step" | "octave">): number {
  return pitch.octave * 7 + STEP_INDEX[pitch.step];
}

/** Inverso de diatonicIndex: reconstruye la nota natural en esa posición. */
export function pitchFromDiatonic(
  index: number,
  accidental: Accidental = 0,
): Pitch {
  const octave = Math.floor(index / 7);
  const stepIndex = ((index % 7) + 7) % 7;
  return { step: STEPS[stepIndex], octave, accidental };
}

/** Clave interna de respuesta: C, F#, Bb... (sin octava). */
export function answerKey(
  step: Step,
  accidental: Accidental = 0,
): NoteAnswerKey {
  return `${step}${accidental === 1 ? "#" : accidental === -1 ? "b" : ""}`;
}

export function answerKeyForPitch(pitch: Pitch): NoteAnswerKey {
  return answerKey(pitch.step, pitch.accidental);
}

/** Identificador único de una altura escrita, incluyendo octava. */
export function pitchId(pitch: Pitch): string {
  return `${answerKeyForPitch(pitch)}${pitch.octave}`;
}

export function getAnswerKeys(includeAccidentals: boolean): NoteAnswerKey[] {
  const naturals = STEPS.map((step) => answerKey(step));
  if (!includeAccidentals) return naturals;

  const altered: NoteAnswerKey[] = [];
  for (const step of STEPS) {
    for (const accidental of ALLOWED_ACCIDENTALS[step]) {
      if (accidental !== 0) altered.push(answerKey(step, accidental));
    }
  }
  return [...naturals, ...altered];
}

/** Etiqueta en español de una clave de respuesta: "Fa♯", "Si♭", "Do". */
export function answerLabel(key: NoteAnswerKey): string {
  const step = key[0] as Step;
  const suffix = key.slice(1);
  const name = SPANISH_STEP_NAMES[step] ?? step;
  if (suffix === "#") return `${name}♯`;
  if (suffix === "b") return `${name}♭`;
  return name;
}

/** Nombre español de una nota, con alteración y sin octava: "Sol", "Fa♯". */
export function spanishNoteName(pitch: Pitch): string {
  return answerLabel(answerKeyForPitch(pitch));
}

/** Notación científica en ASCII para UI y depuración: "C4", "F#4", "Bb3". */
export function formatScientificPitch(pitch: Pitch): string {
  return `${pitch.step}${pitch.accidental === 1 ? "#" : pitch.accidental === -1 ? "b" : ""}${pitch.octave}`;
}

/** Etiqueta didáctica: "Do central (C4)", "Sol (G4)", "Fa♯ (F#4)". */
export function formatPitchWithScientific(pitch: Pitch): string {
  if (pitch.step === "C" && pitch.octave === 4 && pitch.accidental === 0) {
    return "Do central (C4)";
  }
  return `${spanishNoteName(pitch)} (${formatScientificPitch(pitch)})`;
}
