import {
  ALLOWED_ACCIDENTALS,
  getAnswerKeys,
  pitchId,
} from "../music/pitch";
import {
  getPitchAtPosition,
  STAFF_MAX_POSITION,
  STAFF_MIN_POSITION,
} from "../music/staff";
import type { ClefId, Pitch } from "../music/types";
import type { ExerciseCandidate, ExerciseRule } from "./types";

function normalizePositions(positions: readonly number[]): number[] {
  const unique = new Set<number>();
  for (const position of positions) {
    if (
      Number.isInteger(position) &&
      position >= STAFF_MIN_POSITION &&
      position <= STAFF_MAX_POSITION
    ) {
      unique.add(position);
    }
  }
  return [...unique].sort((a, b) => a - b);
}

/**
 * Universo de estímulos válidos para una regla y una clave. Cada candidato
 * representa una nota escrita concreta (posición + alteración) o una posición
 * del pentagrama, según el tipo de ejercicio.
 */
export function buildCandidates(
  clef: ClefId,
  rule: ExerciseRule,
): ExerciseCandidate[] {
  const positions = normalizePositions(rule.positions);
  if (positions.length === 0) {
    throw new Error("La regla no contiene posiciones válidas");
  }

  if (rule.kind === "staff-location") {
    return positions.map((position) => ({
      kind: "staff-location",
      key: `pos:${position}`,
      position,
    }));
  }

  const answerPoolSize = getAnswerKeys(rule.includeAccidentals).length;
  if (
    !Number.isInteger(rule.optionCount) ||
    rule.optionCount < 2 ||
    rule.optionCount > answerPoolSize
  ) {
    throw new Error(
      `Número de opciones inválido (${rule.optionCount}); máximo ${answerPoolSize}`,
    );
  }

  const candidates: ExerciseCandidate[] = [];
  for (const position of positions) {
    const natural = getPitchAtPosition(clef, position, 0);
    const accidentals = rule.includeAccidentals
      ? ALLOWED_ACCIDENTALS[natural.step]
      : ([0] as const);

    for (const accidental of accidentals) {
      const pitch: Pitch = { ...natural, accidental };
      candidates.push({
        kind: "note-name",
        key: `pitch:${pitchId(pitch)}`,
        pitch,
        position,
      });
    }
  }
  return candidates;
}
