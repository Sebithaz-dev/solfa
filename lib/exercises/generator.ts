import {
  answerKeyForPitch,
  answerLabel,
  getAnswerKeys,
} from "../music/pitch";
import {
  getLineNumber,
  getSpaceNumber,
  getStaffPosition,
  isLinePosition,
} from "../music/staff";
import type { ClefId } from "../music/types";
import { shuffle, type Rng } from "./rng";
import type {
  AnswerOption,
  Exercise,
  ExerciseCandidate,
  ExerciseRule,
  NoteNameRule,
} from "./types";

function buildNoteNameOptions(
  rule: NoteNameRule,
  correctKey: string,
  rng: Rng,
): AnswerOption[] {
  const pool = getAnswerKeys(rule.includeAccidentals).filter(
    (key) => key !== correctKey,
  );
  const distractors = shuffle(pool, rng).slice(0, rule.optionCount - 1);
  return shuffle([correctKey, ...distractors], rng).map((key) => ({
    id: key,
    label: answerLabel(key),
  }));
}

function buildStaffLocationOptions(
  position: number,
  rng: Rng,
): { prompt: string; options: AnswerOption[]; correctAnswerId: string } {
  if (isLinePosition(position)) {
    const lineNumber = getLineNumber(position);
    const options = shuffle(
      [1, 2, 3, 4, 5].map((number) => ({
        id: `line-${number}`,
        label: `Línea ${number}`,
      })),
      rng,
    );
    return {
      prompt: "¿En qué línea está la nota?",
      options,
      correctAnswerId: `line-${lineNumber}`,
    };
  }

  const spaceNumber = getSpaceNumber(position);
  const options = shuffle(
    [1, 2, 3, 4].map((number) => ({
      id: `space-${number}`,
      label: `Espacio ${number}`,
    })),
    rng,
  );
  return {
    prompt: "¿En qué espacio está la nota?",
    options,
    correctAnswerId: `space-${spaceNumber}`,
  };
}

export function createExercise(
  clef: ClefId,
  rule: ExerciseRule,
  candidate: ExerciseCandidate,
  rng: Rng,
  id: string,
): Exercise {
  if (rule.kind !== candidate.kind) {
    throw new Error("El candidato no corresponde al tipo de ejercicio");
  }

  if (rule.kind === "staff-location" && candidate.kind === "staff-location") {
    const built = buildStaffLocationOptions(candidate.position, rng);
    return {
      id,
      kind: "staff-location",
      clef,
      candidateKey: candidate.key,
      position: candidate.position,
      prompt: built.prompt,
      options: built.options,
      correctAnswerId: built.correctAnswerId,
    };
  }

  if (rule.kind !== "note-name" || candidate.kind !== "note-name") {
    throw new Error("Combinación de regla y candidato no soportada");
  }

  const correctKey = answerKeyForPitch(candidate.pitch);
  const options = buildNoteNameOptions(rule, correctKey, rng);
  return {
    id,
    kind: "note-name",
    clef,
    candidateKey: candidate.key,
    pitch: candidate.pitch,
    position: getStaffPosition(clef, candidate.pitch),
    prompt: "¿Qué nota es?",
    options,
    correctAnswerId: correctKey,
  };
}
