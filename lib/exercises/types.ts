import type { ClefId, Pitch } from "../music/types";

export interface AnswerOption {
  readonly id: string;
  readonly label: string;
}

export interface NoteNameRule {
  readonly kind: "note-name";
  readonly positions: readonly number[];
  readonly includeAccidentals: boolean;
  readonly optionCount: number;
}

export interface StaffLocationRule {
  readonly kind: "staff-location";
  readonly positions: readonly number[];
}

export type ExerciseRule = NoteNameRule | StaffLocationRule;

export interface NoteNameCandidate {
  readonly kind: "note-name";
  readonly key: string;
  readonly pitch: Pitch;
  readonly position: number;
}

export interface StaffLocationCandidate {
  readonly kind: "staff-location";
  readonly key: string;
  readonly position: number;
}

export type ExerciseCandidate = NoteNameCandidate | StaffLocationCandidate;

interface ExerciseBase {
  readonly id: string;
  readonly clef: ClefId;
  /** Clave estable del candidato (nota o posición) para el libro de fallos. */
  readonly candidateKey: string;
  readonly position: number;
  readonly prompt: string;
  readonly options: readonly AnswerOption[];
  readonly correctAnswerId: string;
}

export interface NoteNameExercise extends ExerciseBase {
  readonly kind: "note-name";
  readonly pitch: Pitch;
}

export interface StaffLocationExercise extends ExerciseBase {
  readonly kind: "staff-location";
}

export type Exercise = NoteNameExercise | StaffLocationExercise;

export interface SessionStats {
  readonly answered: number;
  readonly correct: number;
  readonly incorrect: number;
  readonly streak: number;
  readonly bestStreak: number;
}
