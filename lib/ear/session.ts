import { createBalancedPicker } from "../exercises/balancedPicker";
import type { Rng } from "../exercises/rng";
import type { SessionStats } from "../exercises/types";
import {
  createEarQuestion,
  getEarTargets,
  type EarQuestion,
  type EarTarget,
} from "./questions";
import type { EarTrainingSettings } from "./settings";

export interface EarSessionState {
  readonly settings: EarTrainingSettings;
  readonly question: EarQuestion;
  readonly selectedAnswerId: string | null;
  readonly wasCorrect: boolean | null;
  readonly stats: SessionStats;
  readonly questionNumber: number;
  readonly finished: boolean;
  readonly picker: EarTargetPicker;
  readonly rng: Rng;
  readonly counter: number;
}

type EarTargetPicker = ReturnType<typeof createEarPicker>;

function createEarPicker(settings: EarTrainingSettings, rng: Rng) {
  return createBalancedPicker(getEarTargets(settings), rng, (target) => target.id);
}

function nextEarQuestion(
  settings: EarTrainingSettings,
  picker: EarTargetPicker,
  rng: Rng,
  counter: number,
): { question: EarQuestion; counter: number } {
  const target: EarTarget = picker.next();
  const nextCounter = counter + 1;
  const question = createEarQuestion(
    settings,
    target.id,
    rng,
    `${settings.mode}-${nextCounter}`,
  );
  return { question, counter: nextCounter };
}

export function createEarSession(
  settings: EarTrainingSettings,
  rng: Rng,
): EarSessionState {
  const picker = createEarPicker(settings, rng);
  const first = nextEarQuestion(settings, picker, rng, 0);
  return {
    settings,
    question: first.question,
    selectedAnswerId: null,
    wasCorrect: null,
    stats: {
      answered: 0,
      correct: 0,
      incorrect: 0,
      streak: 0,
      bestStreak: 0,
    },
    questionNumber: 1,
    finished: false,
    picker,
    rng,
    counter: first.counter,
  };
}

/** Registra una respuesta; si la pregunta ya fue respondida, no hace nada. */
export function submitEarAnswer(
  state: EarSessionState,
  answerId: string,
): EarSessionState {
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

/** Pasa a la siguiente pregunta; solo debe llamarse tras responder. */
export function advanceEarSession(state: EarSessionState): EarSessionState {
  if (state.finished || state.selectedAnswerId === null) return state;

  const next = nextEarQuestion(
    state.settings,
    state.picker,
    state.rng,
    state.counter,
  );
  return {
    ...state,
    question: next.question,
    counter: next.counter,
    selectedAnswerId: null,
    wasCorrect: null,
    questionNumber: state.questionNumber + 1,
  };
}

export function finishEarSession(state: EarSessionState): EarSessionState {
  if (state.finished) return state;
  return { ...state, finished: true };
}
