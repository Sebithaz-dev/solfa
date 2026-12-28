import {
  isTimeSignatureId,
  type TimeSignatureId,
} from "./figures";
import type { TapDifficulty } from "./patterns";

export type RhythmAnswerMode = "tap" | "choices";

export interface RhythmSettings {
  readonly answerMode: RhythmAnswerMode;
  /** Tolerancia de acierto al pulsar, en milisegundos. */
  readonly toleranceMs: number;
  /** Pulsos por minuto (negra en compases /4, corchea en 6/8). */
  readonly bpm: number;
  readonly timeSignature: TimeSignatureId;
  readonly measures: 1 | 2;
  readonly difficulty: TapDifficulty;
}

export const DEFAULT_RHYTHM_SETTINGS: RhythmSettings = {
  answerMode: "tap",
  toleranceMs: 180,
  bpm: 72,
  timeSignature: "4/4",
  measures: 1,
  difficulty: "easy",
};

export const RHYTHM_ANSWER_MODE_OPTIONS: readonly {
  readonly value: RhythmAnswerMode;
  readonly label: string;
  readonly hint: string;
}[] = [
  {
    value: "tap",
    label: "Pulsar a tempo",
    hint: "Sigue el metrónomo y toca una vez por cada figura. Los silencios no se tocan.",
  },
  {
    value: "choices",
    label: "Opción múltiple",
    hint: "Sin pulsar: lee el patrón y elige la secuencia de figuras correcta.",
  },
];

export const RHYTHM_TOLERANCE_OPTIONS: readonly {
  readonly value: number;
  readonly label: string;
  readonly hint: string;
}[] = [
  {
    value: 100,
    label: "Estricta",
    hint: "±0,10 s · para afinar el pulso",
  },
  {
    value: 180,
    label: "Normal",
    hint: "±0,18 s · equilibrio entre exigencia y comodidad",
  },
  {
    value: 280,
    label: "Amplia",
    hint: "±0,28 s · más margen en pantalla táctil",
  },
];

export const RHYTHM_DIFFICULTY_OPTIONS: readonly {
  readonly value: TapDifficulty;
  readonly label: string;
  readonly hint: string;
}[] = [
  {
    value: "easy",
    label: "Fácil",
    hint: "Negras, blancas, puntillos sencillos y silencios básicos",
  },
  {
    value: "normal",
    label: "Normal",
    hint: "Incluye corcheas y más combinaciones de figuras",
  },
  {
    value: "challenging",
    label: "Reto",
    hint: "Semicorcheas, figuras con puntillo y silencios variados",
  },
];

export const RHYTHM_BPM_MIN = 45;
export const RHYTHM_BPM_MAX = 140;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clampBpm(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_RHYTHM_SETTINGS.bpm;
  }
  return Math.min(
    RHYTHM_BPM_MAX,
    Math.max(RHYTHM_BPM_MIN, Math.round(value)),
  );
}

function isTolerance(value: number): boolean {
  return RHYTHM_TOLERANCE_OPTIONS.some((option) => option.value === value);
}

/** Normaliza ajustes de ritmo ausentes o corruptos sin perder los válidos. */
export function normalizeRhythmSettings(
  input: unknown,
): RhythmSettings {
  if (!isRecord(input)) return { ...DEFAULT_RHYTHM_SETTINGS };

  const answerMode: RhythmAnswerMode =
    input.answerMode === "tap" || input.answerMode === "choices"
      ? input.answerMode
      : DEFAULT_RHYTHM_SETTINGS.answerMode;
  const toleranceMs =
    typeof input.toleranceMs === "number" && isTolerance(input.toleranceMs)
      ? input.toleranceMs
      : DEFAULT_RHYTHM_SETTINGS.toleranceMs;
  const timeSignature = isTimeSignatureId(input.timeSignature)
    ? input.timeSignature
    : DEFAULT_RHYTHM_SETTINGS.timeSignature;
  const measures = input.measures === 2 ? 2 : 1;
  const difficulty: TapDifficulty =
    input.difficulty === "easy" ||
    input.difficulty === "normal" ||
    input.difficulty === "challenging"
      ? input.difficulty
      : DEFAULT_RHYTHM_SETTINGS.difficulty;

  return {
    answerMode,
    toleranceMs,
    bpm: clampBpm(input.bpm),
    timeSignature,
    measures,
    difficulty,
  };
}
