import type { Rng } from "../exercises/rng";
import type { SessionStats } from "../exercises/types";
import { createWeightedPicker, type WeightedPicker } from "../exercises/weightedPicker";
import {
  generateRhythmQuestion,
  generateRhythmReviewQuestion,
  getRhythmLevel,
  RHYTHM_LEVELS,
  rhythmReviewKeysFromState,
  type RhythmLevelDefinition,
  type RhythmLevelId,
  type RhythmQuestion,
  type RhythmWeightedKey,
} from "./levels";
import {
  RHYTHM_REVIEW_QUESTION_COUNT,
  type RhythmReviewEntries,
} from "./review";

export interface RhythmQuizConfig {
  readonly mode: "level" | "review";
  readonly levelId?: RhythmLevelId;
  readonly totalQuestions: number;
  readonly passThreshold: number | null;
  readonly weightedKeys?: readonly RhythmWeightedKey[];
}

export interface RhythmQuizState {
  readonly config: RhythmQuizConfig;
  readonly question: RhythmQuestion;
  readonly selectedAnswerId: string | null;
  readonly wasCorrect: boolean | null;
  readonly stats: SessionStats;
  readonly questionNumber: number;
  readonly finished: boolean;
  readonly passed: boolean | null;
  readonly rng: Rng;
  readonly counter: number;
  readonly level: RhythmLevelDefinition | null;
  readonly picker: WeightedPicker<RhythmWeightedKey> | null;
}

const EMPTY_QUIZ_STATS: SessionStats = {
  answered: 0,
  correct: 0,
  incorrect: 0,
  streak: 0,
  bestStreak: 0,
};

function nextQuestion(
  state: Pick<
    RhythmQuizState,
    "config" | "picker" | "rng" | "counter" | "level"
  >,
): { question: RhythmQuestion; counter: number } {
  const counter = state.counter + 1;
  if (state.config.mode === "review" && state.picker) {
    const picked = state.picker.next();
    const question = generateRhythmReviewQuestion(
      picked.key,
      state.rng,
      counter,
    );
    if (question) return { question, counter };
    const fallbackLevel = RHYTHM_LEVELS[RHYTHM_LEVELS.length - 1];
    return {
      question: generateRhythmQuestion(
        fallbackLevel,
        state.rng,
        counter,
        "review",
      ),
      counter,
    };
  }

  const level =
    state.level ??
    (state.config.levelId ? getRhythmLevel(state.config.levelId) : undefined) ??
    RHYTHM_LEVELS[0];
  return {
    question: generateRhythmQuestion(level, state.rng, counter),
    counter,
  };
}

export function createLevelQuizConfig(
  level: RhythmLevelDefinition,
): RhythmQuizConfig {
  return {
    mode: "level",
    levelId: level.id,
    totalQuestions: level.questionCount,
    passThreshold: level.passThreshold,
  };
}

export function createReviewQuizConfig(
  entries: RhythmReviewEntries,
): RhythmQuizConfig | null {
  if (Object.keys(entries).length === 0) return null;
  return {
    mode: "review",
    totalQuestions: RHYTHM_REVIEW_QUESTION_COUNT,
    passThreshold: null,
    weightedKeys: rhythmReviewKeysFromState(entries),
  };
}

export function createRhythmQuizSession(
  config: RhythmQuizConfig,
  rng: Rng,
): RhythmQuizState {
  if (!Number.isInteger(config.totalQuestions) || config.totalQuestions < 1) {
    throw new Error("totalQuestions debe ser un entero positivo");
  }
  if (
    config.passThreshold !== null &&
    (!Number.isInteger(config.passThreshold) ||
      config.passThreshold < 0 ||
      config.passThreshold > config.totalQuestions)
  ) {
    throw new Error("Umbral de aprobación inválido");
  }

  const level =
    config.mode === "level" && config.levelId
      ? (getRhythmLevel(config.levelId) ?? RHYTHM_LEVELS[0])
      : null;

  let picker: WeightedPicker<RhythmWeightedKey> | null = null;
  if (config.mode === "review") {
    if (!config.weightedKeys || config.weightedKeys.length === 0) {
      throw new Error("No hay claves pendientes para el repaso");
    }
    picker = createWeightedPicker(
      config.weightedKeys.map((entry) => ({
        item: { key: entry.key, weight: entry.weight },
        weight: entry.weight,
      })),
      rng,
      (item) => item.key,
    );
  }

  const base = { config, picker, rng, counter: 0, level };
  const first = nextQuestion(base);

  return {
    config,
    question: first.question,
    selectedAnswerId: null,
    wasCorrect: null,
    stats: EMPTY_QUIZ_STATS,
    questionNumber: 1,
    finished: false,
    passed: null,
    rng,
    counter: first.counter,
    level,
    picker,
  };
}

export function submitRhythmQuizAnswer(
  state: RhythmQuizState,
  answerId: string,
): RhythmQuizState {
  if (state.finished || state.selectedAnswerId !== null) return state;
  const wasCorrect = answerId === state.question.correctAnswerId;
  const streak = wasCorrect ? state.stats.streak + 1 : 0;
  const stats: SessionStats = {
    answered: state.stats.answered + 1,
    correct: state.stats.correct + (wasCorrect ? 1 : 0),
    incorrect: state.stats.incorrect + (wasCorrect ? 0 : 1),
    streak,
    bestStreak: Math.max(state.stats.bestStreak, streak),
  };
  return {
    ...state,
    selectedAnswerId: answerId,
    wasCorrect,
    stats,
  };
}

export function finishRhythmQuizSession(
  state: RhythmQuizState,
): RhythmQuizState {
  if (state.finished) return state;
  const passed =
    state.config.passThreshold === null
      ? null
      : state.stats.correct >= state.config.passThreshold;
  return { ...state, finished: true, passed };
}

export function advanceRhythmQuizSession(
  state: RhythmQuizState,
): RhythmQuizState {
  if (state.finished || state.selectedAnswerId === null) return state;
  if (state.questionNumber >= state.config.totalQuestions) {
    return finishRhythmQuizSession(state);
  }
  const next = nextQuestion(state);
  return {
    ...state,
    question: next.question,
    counter: next.counter,
    selectedAnswerId: null,
    wasCorrect: null,
    questionNumber: state.questionNumber + 1,
  };
}
