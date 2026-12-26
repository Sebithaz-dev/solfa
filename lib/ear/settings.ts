import {
  isDifficulty,
  type Difficulty,
} from "../practice/settings";

export type EarMode = "note" | "interval";

export interface EarTrainingSettings {
  readonly mode: EarMode;
  readonly includeAccidentals: boolean;
  readonly difficulty: Difficulty;
}

export const DEFAULT_EAR_SETTINGS: EarTrainingSettings = {
  mode: "note",
  includeAccidentals: false,
  difficulty: "normal",
};

export const EAR_MODE_OPTIONS: readonly {
  readonly value: EarMode;
  readonly label: string;
  readonly hint: string;
}[] = [
  {
    value: "note",
    label: "Reconocer notas",
    hint: "Suena una nota y eliges su nombre.",
  },
  {
    value: "interval",
    label: "Reconocer intervalos",
    hint: "Suenan dos notas seguidas y eliges la distancia.",
  },
];

export function isEarMode(value: unknown): value is EarMode {
  return value === "note" || value === "interval";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Normaliza ajustes de oído ausentes o corruptos sin perder los válidos. */
export function normalizeEarSettings(input: unknown): EarTrainingSettings {
  if (!isRecord(input)) return { ...DEFAULT_EAR_SETTINGS };

  return {
    mode: isEarMode(input.mode)
      ? input.mode
      : DEFAULT_EAR_SETTINGS.mode,
    includeAccidentals:
      typeof input.includeAccidentals === "boolean"
        ? input.includeAccidentals
        : DEFAULT_EAR_SETTINGS.includeAccidentals,
    difficulty: isDifficulty(input.difficulty)
      ? input.difficulty
      : DEFAULT_EAR_SETTINGS.difficulty,
  };
}
