import { CLEF_IDS, isClefId } from "../music/clefs";
import type { ClefId } from "../music/types";
import { LEVEL_IDS, LEVELS, type LevelId } from "../levels/definitions";
import {
  DEFAULT_FREE_PRACTICE_SETTINGS,
  normalizeFreeSettings,
  type FreePracticeSettings,
} from "../practice/settings";
import {
  DEFAULT_EAR_SETTINGS,
  normalizeEarSettings,
  type EarTrainingSettings,
} from "../ear/settings";
import {
  createEmptyReviewState,
  sanitizeReviewState,
  type ReviewState,
} from "../review/review";
import {
  DEFAULT_RHYTHM_SETTINGS,
  normalizeRhythmSettings,
  type RhythmSettings,
} from "../rhythm/settings";
import {
  getRhythmLevel,
  RHYTHM_LEVEL_IDS,
  type RhythmLevelId,
} from "../rhythm/levels";
import {
  createEmptyRhythmReviewState,
  sanitizeRhythmReviewState,
  type RhythmReviewEntries,
} from "../rhythm/review";

export const STORAGE_KEY = "solfa:v1";
export const SCHEMA_VERSION = 1 as const;

export type ThemePreference = "system" | "light" | "dark";

export interface Preferences {
  readonly theme: ThemePreference;
  readonly lastClef: ClefId;
  readonly freePractice: FreePracticeSettings;
  readonly earTraining: EarTrainingSettings;
  readonly rhythm: RhythmSettings;
}

export interface LevelProgress {
  readonly attempts: number;
  readonly bestCorrect: number;
  readonly passed: boolean;
  readonly lastPlayedAt: number | null;
}

export type LevelProgressMap = Record<
  ClefId,
  Partial<Record<LevelId, LevelProgress>>
>;

export type RhythmLevelProgressMap = Partial<
  Record<RhythmLevelId, LevelProgress>
>;

export interface StatsState {
  readonly totalAnswered: number;
  readonly totalCorrect: number;
  readonly totalIncorrect: number;
  readonly bestStreak: number;
}

export interface PersistedState {
  readonly version: typeof SCHEMA_VERSION;
  readonly preferences: Preferences;
  readonly progress: {
    readonly levels: LevelProgressMap;
    readonly rhythmLevels: RhythmLevelProgressMap;
  };
  readonly stats: StatsState;
  /** Estadísticas del entrenamiento auditivo, separadas de la lectura. */
  readonly earStats: StatsState;
  /** Estadísticas del modo ritmo, separadas de lectura y oído. */
  readonly rhythmStats: StatsState;
  /** Libro de fallos por clave para el repaso adaptativo. */
  readonly review: ReviewState;
  /** Libro de fallos de figuras, compases y patrones rítmicos. */
  readonly rhythmReview: RhythmReviewEntries;
}

export function createEmptyLevelProgress(): LevelProgressMap {
  return {
    treble: {},
    alto: {},
    tenor: {},
    bass: {},
  };
}

export function createDefaultState(): PersistedState {
  return {
    version: SCHEMA_VERSION,
    preferences: {
      theme: "system",
      lastClef: "treble",
      freePractice: { ...DEFAULT_FREE_PRACTICE_SETTINGS },
      earTraining: { ...DEFAULT_EAR_SETTINGS },
      rhythm: { ...DEFAULT_RHYTHM_SETTINGS },
    },
    progress: {
      levels: createEmptyLevelProgress(),
      rhythmLevels: {},
    },
    stats: {
      totalAnswered: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      bestStreak: 0,
    },
    earStats: {
      totalAnswered: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      bestStreak: 0,
    },
    rhythmStats: {
      totalAnswered: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      bestStreak: 0,
    },
    review: createEmptyReviewState(),
    rhythmReview: createEmptyRhythmReviewState(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonNegativeInteger(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.trunc(value)
    : fallback;
}

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

function sanitizeLevels(raw: unknown): LevelProgressMap {
  const levels = createEmptyLevelProgress();
  if (!isRecord(raw)) return levels;

  for (const clef of CLEF_IDS) {
    const rawForClef = raw[clef];
    if (!isRecord(rawForClef)) continue;

    for (const levelId of LEVEL_IDS) {
      const entry = rawForClef[levelId];
      if (!isRecord(entry)) continue;

      const level = LEVELS.find((item) => item.id === levelId);
      if (!level) continue;

      const passed = entry.passed === true;
      let attempts = nonNegativeInteger(entry.attempts);
      if (passed && attempts === 0) attempts = 1;
      const bestCorrect = Math.min(
        level.questionCount,
        nonNegativeInteger(entry.bestCorrect),
      );
      const lastPlayedAt =
        typeof entry.lastPlayedAt === "number" &&
        Number.isFinite(entry.lastPlayedAt)
          ? entry.lastPlayedAt
          : null;

      if (attempts === 0 && bestCorrect === 0 && !passed) continue;

      levels[clef][levelId] = {
        attempts,
        bestCorrect,
        passed,
        lastPlayedAt,
      };
    }
  }

  return levels;
}

function sanitizeRhythmLevels(raw: unknown): RhythmLevelProgressMap {
  const levels: RhythmLevelProgressMap = {};
  if (!isRecord(raw)) return levels;

  for (const levelId of RHYTHM_LEVEL_IDS) {
    const entry = raw[levelId];
    if (!isRecord(entry)) continue;
    const level = getRhythmLevel(levelId);
    if (!level) continue;

    const passed = entry.passed === true;
    let attempts = nonNegativeInteger(entry.attempts);
    if (passed && attempts === 0) attempts = 1;
    const bestCorrect = Math.min(
      level.questionCount,
      nonNegativeInteger(entry.bestCorrect),
    );
    const lastPlayedAt =
      typeof entry.lastPlayedAt === "number" &&
      Number.isFinite(entry.lastPlayedAt)
        ? entry.lastPlayedAt
        : null;

    if (attempts === 0 && bestCorrect === 0 && !passed) continue;
    levels[levelId] = { attempts, bestCorrect, passed, lastPlayedAt };
  }

  return levels;
}

function sanitizeStats(raw: unknown): StatsState {
  const source = isRecord(raw) ? raw : {};
  const totalCorrect = nonNegativeInteger(source.totalCorrect);
  const totalIncorrect = nonNegativeInteger(source.totalIncorrect);
  const answeredSum = totalCorrect + totalIncorrect;
  const totalAnswered = Math.max(
    nonNegativeInteger(source.totalAnswered),
    answeredSum,
  );
  const bestStreak = Math.min(
    nonNegativeInteger(source.bestStreak),
    totalCorrect,
  );

  return {
    totalAnswered,
    totalCorrect,
    totalIncorrect,
    bestStreak,
  };
}

/**
 * Convierte el JSON almacenado en un estado válido. Cualquier dato ausente o
 * corrupto cae en los valores por defecto sin lanzar errores.
 */
export function parsePersistedState(raw: string | null): PersistedState {
  const fallback = createDefaultState();
  if (!raw) return fallback;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return fallback;
  }

  if (!isRecord(parsed) || parsed.version !== SCHEMA_VERSION) {
    return fallback;
  }

  const rawPreferences = isRecord(parsed.preferences)
    ? parsed.preferences
    : {};
  const theme = isThemePreference(rawPreferences.theme)
    ? rawPreferences.theme
    : fallback.preferences.theme;
  const lastClef = isClefId(rawPreferences.lastClef)
    ? rawPreferences.lastClef
    : fallback.preferences.lastClef;

  const rawProgress = isRecord(parsed.progress) ? parsed.progress : {};
  const rawStats = parsed.stats;

  return {
    version: SCHEMA_VERSION,
    preferences: {
      theme,
      lastClef,
      freePractice: normalizeFreeSettings(rawPreferences.freePractice),
      earTraining: normalizeEarSettings(rawPreferences.earTraining),
      rhythm: normalizeRhythmSettings(rawPreferences.rhythm),
    },
    progress: {
      levels: sanitizeLevels(rawProgress.levels),
      rhythmLevels: sanitizeRhythmLevels(rawProgress.rhythmLevels),
    },
    stats: sanitizeStats(rawStats),
    earStats: sanitizeStats(parsed.earStats),
    rhythmStats: sanitizeStats(parsed.rhythmStats),
    review: sanitizeReviewState(parsed.review),
    rhythmReview: sanitizeRhythmReviewState(parsed.rhythmReview),
  };
}

export function serializePersistedState(state: PersistedState): string {
  return JSON.stringify(state);
}
