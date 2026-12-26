import type { ExerciseFeedback } from "../exercises/feedback";
import type { EarQuestion } from "./questions";

function intervalWithArticle(question: EarQuestion): string {
  if (question.kind !== "ear-interval") return "";
  return question.interval.id === "TT"
    ? "un tritono"
    : `una ${question.interval.label.toLowerCase()}`;
}

export function getEarFeedback(
  question: EarQuestion,
  wasCorrect: boolean,
): ExerciseFeedback {
  if (question.kind === "ear-note") {
    return {
      tone: wasCorrect ? "correct" : "incorrect",
      title: wasCorrect ? "¡Muy bien!" : "Casi",
      detail: wasCorrect
        ? `Era ${question.correctLabel}.`
        : `La nota correcta era ${question.correctLabel}.`,
      tip: wasCorrect ? null : question.target.tip,
    };
  }

  const semitones = question.interval.semitones;
  const semitoneLabel =
    semitones === 1 ? "1 semitono" : `${semitones} semitonos`;
  return {
    tone: wasCorrect ? "correct" : "incorrect",
    title: wasCorrect ? "¡Muy bien!" : "Casi",
    detail: wasCorrect
      ? `Era ${intervalWithArticle(question)} (${semitoneLabel}).`
      : `La respuesta correcta era ${intervalWithArticle(question)} (${semitoneLabel}).`,
    tip: wasCorrect ? null : question.interval.tip,
  };
}
