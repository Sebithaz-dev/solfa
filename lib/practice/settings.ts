import type { NoteNameRule } from "../exercises/types";
import type { ClefId } from "../music/types";
import {
  isWithinStaff,
  STAFF_MAX_POSITION,
  STAFF_MIN_POSITION,
} from "../music/staff";

export type Difficulty = "easy" | "normal" | "expert";
export type InstrumentId = "none" | "violin" | "viola" | "cello";
export type AnswerMethod = "choices" | "keyboard";

export interface FreePracticeSettings {
  readonly instrument: InstrumentId;
  readonly minPosition: number;
  readonly maxPosition: number;
  readonly includeLedgerLines: boolean;
  readonly includeAccidentals: boolean;
  readonly difficulty: Difficulty;
  readonly answerMethod: AnswerMethod;
}

export const DEFAULT_FREE_PRACTICE_SETTINGS: FreePracticeSettings = {
  instrument: "none",
  minPosition: 0,
  maxPosition: 8,
  includeLedgerLines: false,
  includeAccidentals: false,
  difficulty: "normal",
  answerMethod: "choices",
};

export const ANSWER_METHOD_OPTIONS: readonly {
  value: AnswerMethod;
  label: string;
  hint: string;
}[] = [
  {
    value: "choices",
    label: "Nombres de notas",
    hint: "Elige entre varias opciones de respuesta, como hasta ahora.",
  },
  {
    value: "keyboard",
    label: "Teclado de piano",
    hint: "Pulsa una tecla del teclado fijo de Do a Si, sin nombres visibles, para responder.",
  },
];

export function isAnswerMethod(value: unknown): value is AnswerMethod {
  return value === "choices" || value === "keyboard";
}

export const DIFFICULTY_OPTIONS: readonly {
  value: Difficulty;
  label: string;
  hint: string;
}[] = [
  { value: "easy", label: "Fácil", hint: "3 opciones" },
  { value: "normal", label: "Normal", hint: "4 opciones" },
  { value: "expert", label: "Experto", hint: "6 opciones" },
];

export const OPTION_COUNTS: Readonly<Record<Difficulty, number>> = {
  easy: 3,
  normal: 4,
  expert: 6,
};

export const INSTRUMENT_OPTIONS: readonly {
  value: InstrumentId;
  label: string;
  hint: string;
}[] = [
  {
    value: "none",
    label: "Sin preferencia",
    hint: "Solo como referencia: no cambia las claves ni el rango que elijas.",
  },
  {
    value: "violin",
    label: "Violín",
    hint: "Suele leer en clave de Sol. Puedes practicar cualquier clave.",
  },
  {
    value: "viola",
    label: "Viola",
    hint: "Suele leer en clave de Do alto. Puedes practicar cualquier clave.",
  },
  {
    value: "cello",
    label: "Violonchelo",
    hint: "Suele leer en clave de Fa y, en registros agudos, en Do tenor o Sol. Puedes practicar cualquier clave.",
  },
];

export interface InstrumentRangeSuggestion {
  readonly clef: ClefId;
  readonly minPosition: number;
  readonly maxPosition: number;
}

/**
 * Rangos de práctica sugeridos (no obligatorios) para combinaciones habituales
 * instrumento + clave. Son rangos didácticos, no el registro completo del
 * instrumento.
 */
export const INSTRUMENT_SUGGESTIONS: Readonly<
  Partial<Record<InstrumentId, readonly InstrumentRangeSuggestion[]>>
> = {
  violin: [{ clef: "treble", minPosition: -5, maxPosition: 14 }],
  viola: [{ clef: "alto", minPosition: -3, maxPosition: 13 }],
  cello: [
    { clef: "bass", minPosition: -4, maxPosition: 11 },
    { clef: "tenor", minPosition: -1, maxPosition: 11 },
  ],
};

export function getInstrumentSuggestion(
  instrument: InstrumentId,
  clef: ClefId,
): InstrumentRangeSuggestion | null {
  return (
    INSTRUMENT_SUGGESTIONS[instrument]?.find((item) => item.clef === clef) ??
    null
  );
}

export interface RangePreset {
  readonly id: string;
  readonly label: string;
  readonly minPosition: number;
  readonly maxPosition: number;
}

export const RANGE_PRESETS: readonly RangePreset[] = [
  {
    id: "staff",
    label: "Pentagrama",
    minPosition: 0,
    maxPosition: 8,
  },
  {
    id: "one-ledger",
    label: "Hasta 1 adicional",
    minPosition: -2,
    maxPosition: 10,
  },
  {
    id: "two-ledgers",
    label: "Hasta 2 adicionales",
    minPosition: -4,
    maxPosition: 12,
  },
  {
    id: "wide",
    label: "Rango amplio",
    minPosition: STAFF_MIN_POSITION,
    maxPosition: STAFF_MAX_POSITION,
  },
];

export function isDifficulty(value: unknown): value is Difficulty {
  return value === "easy" || value === "normal" || value === "expert";
}

export function isInstrumentId(value: unknown): value is InstrumentId {
  return (
    value === "none" ||
    value === "violin" ||
    value === "viola" ||
    value === "cello"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Normaliza cualquier entrada (incluida configuración corrupta de LocalStorage)
 * a una configuración válida. Garantiza al menos tres posiciones distintas
 * en el rango para que la bolsa aleatoria nunca dependa de una sola nota.
 */
export function normalizeFreeSettings(input: unknown): FreePracticeSettings {
  if (!isRecord(input)) return { ...DEFAULT_FREE_PRACTICE_SETTINGS };

  const includeLedgerLines =
    typeof input.includeLedgerLines === "boolean"
      ? input.includeLedgerLines
      : DEFAULT_FREE_PRACTICE_SETTINGS.includeLedgerLines;
  const includeAccidentals =
    typeof input.includeAccidentals === "boolean"
      ? input.includeAccidentals
      : DEFAULT_FREE_PRACTICE_SETTINGS.includeAccidentals;
  const difficulty = isDifficulty(input.difficulty)
    ? input.difficulty
    : DEFAULT_FREE_PRACTICE_SETTINGS.difficulty;
  const instrument = isInstrumentId(input.instrument)
    ? input.instrument
    : DEFAULT_FREE_PRACTICE_SETTINGS.instrument;
  const answerMethod = isAnswerMethod(input.answerMethod)
    ? input.answerMethod
    : DEFAULT_FREE_PRACTICE_SETTINGS.answerMethod;

  const lowerBound = includeLedgerLines ? STAFF_MIN_POSITION : 0;
  const upperBound = includeLedgerLines ? STAFF_MAX_POSITION : 8;

  let minPosition =
    typeof input.minPosition === "number" && Number.isFinite(input.minPosition)
      ? Math.trunc(input.minPosition)
      : DEFAULT_FREE_PRACTICE_SETTINGS.minPosition;
  let maxPosition =
    typeof input.maxPosition === "number" && Number.isFinite(input.maxPosition)
      ? Math.trunc(input.maxPosition)
      : DEFAULT_FREE_PRACTICE_SETTINGS.maxPosition;

  minPosition = clamp(minPosition, lowerBound, upperBound);
  maxPosition = clamp(maxPosition, lowerBound, upperBound);
  if (minPosition > maxPosition) {
    [minPosition, maxPosition] = [maxPosition, minPosition];
  }

  if (maxPosition - minPosition < 2) {
    if (!includeLedgerLines) {
      minPosition = 0;
      maxPosition = 8;
    } else if (minPosition + 2 <= upperBound) {
      maxPosition = minPosition + 2;
    } else {
      minPosition = maxPosition - 2;
    }
  }

  return {
    instrument,
    minPosition,
    maxPosition,
    includeLedgerLines,
    includeAccidentals,
    difficulty,
    answerMethod,
  };
}

/**
 * Regla de ejercicio para la práctica libre. Las posiciones usan el mismo
 * índice en cualquier clave: el rango es relativo al pentagrama, no absoluto.
 */
export function buildFreePracticeRule(
  settings: FreePracticeSettings,
): NoteNameRule {
  const positions: number[] = [];
  for (let position = settings.minPosition; position <= settings.maxPosition; position += 1) {
    if (settings.includeLedgerLines || isWithinStaff(position)) {
      positions.push(position);
    }
  }

  return {
    kind: "note-name",
    positions,
    includeAccidentals: settings.includeAccidentals,
    optionCount: OPTION_COUNTS[settings.difficulty],
  };
}
