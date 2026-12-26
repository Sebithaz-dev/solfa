import type { Pitch, Step } from "../music/types";

export const KEYBOARD_WHITE_KEY_COUNT = 7;
export const KEYBOARD_BLACK_KEY_COUNT = 5;
export const KEYBOARD_ANSWER_PREFIX = "keyboard:";

/** Do central (C4) como referencia MIDI de la octava fija del teclado. */
export const KEYBOARD_MIN_MIDI = 60;

const SEMITONES_FROM_C: Readonly<Record<Step, number>> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const WHITE_KEY_DEFINITIONS: readonly {
  readonly step: Step;
  readonly midi: number;
}[] = [
  { step: "C", midi: 60 },
  { step: "D", midi: 62 },
  { step: "E", midi: 64 },
  { step: "F", midi: 65 },
  { step: "G", midi: 67 },
  { step: "A", midi: 69 },
  { step: "B", midi: 71 },
];

/** Posiciones de las teclas blancas tras las que hay una tecla negra. */
const BLACK_KEY_BOUNDARIES = [0, 1, 3, 4, 5] as const;

export interface PianoWhiteKey {
  readonly id: string;
  readonly index: number;
  readonly pitch: Pitch;
  readonly midi: number;
}

export interface PianoBlackKey {
  readonly id: string;
  readonly index: number;
  readonly afterWhiteIndex: number;
  readonly midi: number;
}

export interface PianoKeyboardModel {
  readonly whiteKeys: readonly PianoWhiteKey[];
  readonly blackKeys: readonly PianoBlackKey[];
  readonly lowPitch: Pitch;
  readonly highPitch: Pitch;
  readonly minMidi: number;
  readonly maxMidi: number;
}

/** Altura MIDI (Do central = 60) para aceptar enarmónicos en el teclado. */
export function pitchToMidi(pitch: Pitch): number {
  return (
    (pitch.octave + 1) * 12 +
    SEMITONES_FROM_C[pitch.step] +
    pitch.accidental
  );
}

/** Clase de altura (0 = Do, 6 = Fa♯/Sol♭, 11 = Si). */
export function pitchClass(midi: number): number {
  return ((midi % 12) + 12) % 12;
}

/** Lleva cualquier altura a su tecla equivalente dentro de la octava fija. */
export function normalizeMidiToKeyboard(midi: number): number {
  return KEYBOARD_MIN_MIDI + pitchClass(midi);
}

/**
 * Teclado fijo de una octava, siempre de Do a Si (Do central a Si).
 * No depende de la clave ni del rango: el orden físico de teclas blancas y
 * negras es siempre el mismo.
 */
export function buildPianoKeyboard(): PianoKeyboardModel {
  const whiteKeys: PianoWhiteKey[] = WHITE_KEY_DEFINITIONS.map(
    (definition, index) => ({
      id: `white-${index}`,
      index,
      pitch: { step: definition.step, octave: 4, accidental: 0 },
      midi: definition.midi,
    }),
  );

  const blackKeys: PianoBlackKey[] = BLACK_KEY_BOUNDARIES.map(
    (boundary, index) => ({
      id: `black-${index}`,
      index,
      afterWhiteIndex: boundary,
      midi: whiteKeys[boundary].midi + 1,
    }),
  );

  return {
    whiteKeys,
    blackKeys,
    lowPitch: whiteKeys[0].pitch,
    highPitch: whiteKeys[whiteKeys.length - 1].pitch,
    minMidi: whiteKeys[0].midi,
    maxMidi: whiteKeys[whiteKeys.length - 1].midi,
  };
}

/**
 * Localiza la tecla del teclado fijo que corresponde a una altura, aunque la
 * nota esté en otra octava. Devuelve null si la entrada no es un MIDI válido.
 */
export function findKeyboardKeyIdByMidi(
  model: PianoKeyboardModel,
  midi: number,
): string | null {
  if (!Number.isInteger(midi)) return null;
  const normalized = normalizeMidiToKeyboard(midi);
  const white = model.whiteKeys.find((key) => key.midi === normalized);
  if (white) return white.id;
  const black = model.blackKeys.find((key) => key.midi === normalized);
  return black ? black.id : null;
}

/**
 * Acierta cualquier tecla con la misma altura (misma clase de altura), aunque
 * cambie la grafía o la octava: Fa♯ y Sol♭ comparten tecla.
 */
export function keyboardAnswerId(
  correctAnswerId: string,
  correctMidi: number,
  pressedMidi: number,
): string {
  return normalizeMidiToKeyboard(pressedMidi) ===
    normalizeMidiToKeyboard(correctMidi)
    ? correctAnswerId
    : `${KEYBOARD_ANSWER_PREFIX}${pressedMidi}`;
}

export function parseKeyboardAnswerMidi(answerId: string): number | null {
  if (!answerId.startsWith(KEYBOARD_ANSWER_PREFIX)) return null;
  const value = Number(answerId.slice(KEYBOARD_ANSWER_PREFIX.length));
  return Number.isInteger(value) ? value : null;
}
