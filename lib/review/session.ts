import { OPTION_COUNTS, type FreePracticeSettings } from "../practice/settings";
import { getStaffPosition } from "../music/staff";
import type { ClefId } from "../music/types";
import type { ExerciseCandidate } from "../exercises/types";
import type { SessionConfig, WeightedCandidate } from "../exercises/session";
import {
  getPendingReviewEntries,
  REVIEW_QUESTION_COUNT,
  reviewWeight,
  type ReviewState,
} from "./review";

export type ReviewGroup = "note-name" | "staff-location";

export const REVIEW_GROUPS: readonly ReviewGroup[] = [
  "note-name",
  "staff-location",
];

export interface ReviewPoolItem {
  readonly candidate: ExerciseCandidate;
  readonly weight: number;
}

/** Construye la bolsa ponderada de una clave y un grupo de repaso. */
export function buildReviewCandidatePool(
  clef: ClefId,
  review: ReviewState,
  group: ReviewGroup,
): ReviewPoolItem[] {
  const pool: ReviewPoolItem[] = [];

  for (const pending of getPendingReviewEntries(review, clef)) {
    if (pending.parsed.kind !== group) continue;

    let candidate: ExerciseCandidate;
    if (pending.parsed.kind === "note-name") {
      candidate = {
        kind: "note-name",
        key: pending.key,
        pitch: pending.parsed.pitch,
        position: getStaffPosition(clef, pending.parsed.pitch),
      };
    } else {
      candidate = {
        kind: "staff-location",
        key: pending.key,
        position: pending.parsed.position,
      };
    }

    pool.push({
      candidate,
      weight: reviewWeight(pending.entry),
    });
  }

  return pool;
}

/**
 * Configuración de una sesión de repaso de 10 preguntas. Devuelve null si no
 * quedan fallos pendientes en ese grupo.
 */
export function buildReviewSessionConfig(
  clef: ClefId,
  review: ReviewState,
  settings: FreePracticeSettings,
  group: ReviewGroup,
): SessionConfig | null {
  const pool = buildReviewCandidatePool(clef, review, group);
  if (pool.length === 0) return null;

  const positions = [
    ...new Set(pool.map((item) => item.candidate.position)),
  ].sort((a, b) => a - b);

  const weightedCandidates: WeightedCandidate[] = pool.map((item) => ({
    candidate: item.candidate,
    weight: item.weight,
  }));

  if (group === "staff-location") {
    return {
      clef,
      rule: {
        kind: "staff-location",
        positions,
      },
      totalQuestions: REVIEW_QUESTION_COUNT,
      passThreshold: null,
      weightedCandidates,
    };
  }

  const includeAccidentals = pool.some(
    (item) =>
      item.candidate.kind === "note-name" &&
      item.candidate.pitch.accidental !== 0,
  );

  return {
    clef,
    rule: {
      kind: "note-name",
      positions,
      includeAccidentals,
      optionCount: OPTION_COUNTS[settings.difficulty],
    },
    totalQuestions: REVIEW_QUESTION_COUNT,
    passThreshold: null,
    weightedCandidates,
  };
}

export function getReviewGroupLabel(group: ReviewGroup): string {
  return group === "note-name" ? "Repaso de notas" : "Líneas y espacios";
}

export function getReviewGroupActionLabel(group: ReviewGroup): string {
  return group === "note-name" ? "Repasar notas" : "Repasar líneas y espacios";
}
