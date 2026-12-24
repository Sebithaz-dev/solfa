import type { ClefId } from "../music/types";
import { createBalancedPicker } from "./balancedPicker";
import { buildCandidates } from "./candidates";
import { createExercise } from "./generator";
import type { Rng } from "./rng";
import type {
  Exercise,
  ExerciseCandidate,
  ExerciseRule,
  SessionStats,
} from "./types";
import { createWeightedPicker } from "./weightedPicker";

export interface WeightedCandidate {
  readonly candidate: ExerciseCandidate;
  readonly weight: number;
}

export interface ExercisePicker<T> {
  readonly size: number;
  next(): T;
}

export interface SessionConfig {
  readonly clef: ClefId;
  readonly rule: ExerciseRule;
  /** Número total de preguntas; null = práctica libre ilimitada. */
  readonly totalQuestions: number | null;
  /** Aciertos mínimos para aprobar; null = sin condición de aprobación. */
  readonly passThreshold: number | null;
  /**
   * Candidatos concretos con pesos para el repaso adaptativo. Si se omite,
   * la sesión usa la bolsa equilibrada normal sobre toda la regla.
   */
  readonly weightedCandidates?: readonly WeightedCandidate[];
}

export interface SessionState {
  readonly config: SessionConfig;
  readonly exercise: Exercise;
  readonly selectedAnswerId: string | null;
  readonly wasCorrect: boolean | null;
  readonly stats: SessionStats;
  readonly questionNumber: number;
  readonly finished: boolean;
  readonly passed: boolean | null;
  readonly picker: ExercisePicker<ExerciseCandidate>;
  readonly rng: Rng;
  readonly counter: number;
}

export const EMPTY_SESSION_STATS: SessionStats = {
  answered: 0,
  correct: 0,
  incorrect: 0,
  streak: 0,
  bestStreak: 0,
};

function nextExercise(
  state: Pick<SessionState, "config" | "picker" | "rng" | "counter">,
): { exercise: Exercise; counter: number } {
  const candidate = state.picker.next();
  const counter = state.counter + 1;
  const exercise = createExercise(
    state.config.clef,
    state.config.rule,
    candidate,
    state.rng,
    `${state.config.clef}-${counter}`,
  );
  return { exercise, counter };
}

export function createSession(config: SessionConfig, rng: Rng): SessionState {
  if (
    config.totalQuestions !== null &&
    (!Number.isInteger(config.totalQuestions) || config.totalQuestions < 1)
  ) {
    throw new Error("totalQuestions debe ser un entero positivo o null");
  }
  if (config.totalQuestions === null && config.passThreshold !== null) {
    throw new Error("Una sesión ilimitada no puede tener umbral de aprobación");
  }
  if (
    config.passThreshold !== null &&
    (!Number.isInteger(config.passThreshold) ||
      config.passThreshold < 0 ||
      (config.totalQuestions !== null &&
        config.passThreshold > config.totalQuestions))
  ) {
    throw new Error("Umbral de aprobación inválido");
  }

  let picker: ExercisePicker<ExerciseCandidate>;
  if (config.weightedCandidates !== undefined) {
    if (config.weightedCandidates.length === 0) {
      throw new Error("No hay candidatos pendientes para el repaso");
    }
    const weightedPicker = createWeightedPicker(
      config.weightedCandidates.map((entry) => ({
        item: entry.candidate,
        weight: entry.weight,
      })),
      rng,
      (candidate) => candidate.key,
    );
    picker = weightedPicker;
  } else {
    const candidates = buildCandidates(config.clef, config.rule);
    picker = createBalancedPicker(candidates, rng, (item) => item.key);
  }
  const base = { config, picker, rng, counter: 0 };
  const first = nextExercise(base);

  return {
    config,
    exercise: first.exercise,
    selectedAnswerId: null,
    wasCorrect: null,
    stats: EMPTY_SESSION_STATS,
    questionNumber: 1,
    finished: false,
    passed: null,
    picker,
    rng,
    counter: first.counter,
  };
}

/** Registra una respuesta; si la pregunta ya fue respondida, no hace nada. */
export function submitAnswer(
  state: SessionState,
  answerId: string,
): SessionState {
  if (state.finished || state.selectedAnswerId !== null) return state;

  const wasCorrect = answerId === state.exercise.correctAnswerId;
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

export function finishSession(state: SessionState): SessionState {
  if (state.finished) return state;
  const passed =
    state.config.passThreshold === null
      ? null
      : state.stats.correct >= state.config.passThreshold;
  return { ...state, finished: true, passed };
}

/**
 * Pasa a la siguiente pregunta o finaliza si se alcanzó el total. Solo debe
 * llamarse após responder la pregunta actual.
 */
export function advanceSession(state: SessionState): SessionState {
  if (state.finished || state.selectedAnswerId === null) return state;

  const { totalQuestions } = state.config;
  if (totalQuestions !== null && state.questionNumber >= totalQuestions) {
    return finishSession(state);
  }

  const next = nextExercise(state);
  return {
    ...state,
    exercise: next.exercise,
    counter: next.counter,
    selectedAnswerId: null,
    wasCorrect: null,
    questionNumber: state.questionNumber + 1,
  };
}
