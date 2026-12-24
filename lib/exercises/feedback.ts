import { describeStaffPosition } from "../music/staff";
import type { Exercise } from "./types";

export interface ExerciseFeedback {
  readonly tone: "correct" | "incorrect";
  readonly title: string;
  readonly detail: string;
  readonly tip: string | null;
}

export function getFeedback(
  exercise: Exercise,
  wasCorrect: boolean,
): ExerciseFeedback {
  const correctOption = exercise.options.find(
    (option) => option.id === exercise.correctAnswerId,
  );
  const correctLabel = correctOption?.label ?? "";
  const placement = describeStaffPosition(exercise.position);

  if (exercise.kind === "staff-location") {
    return {
      tone: wasCorrect ? "correct" : "incorrect",
      title: wasCorrect ? "¡Muy bien!" : "Casi",
      detail: `La nota está en ${placement}.`,
      tip: wasCorrect
        ? null
        : "Las líneas se cuentan de abajo hacia arriba y los espacios quedan entre ellas.",
    };
  }

  let tip: string | null = null;
  if (exercise.pitch.accidental === 1) {
    tip = "El sostenido (♯) sube la nota medio tono.";
  } else if (exercise.pitch.accidental === -1) {
    tip = "El bemol (♭) baja la nota medio tono.";
  } else if (!wasCorrect) {
    tip =
      exercise.position < 0 || exercise.position > 8
        ? "Las líneas adicionales prolongan el pentagrama hacia arriba o hacia abajo."
        : "Fíjate en si la nota está atravesada por una línea o queda entre dos líneas.";
  }

  return {
    tone: wasCorrect ? "correct" : "incorrect",
    title: wasCorrect ? "¡Muy bien!" : "Casi",
    detail: wasCorrect
      ? `Es ${correctLabel}, en ${placement}.`
      : `La nota correcta era ${correctLabel}, en ${placement}.`,
    tip,
  };
}
