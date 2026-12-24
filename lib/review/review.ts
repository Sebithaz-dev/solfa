import { CLEF_IDS, isClefId } from "../music/clefs";
import { ALLOWED_ACCIDENTALS, pitchId } from "../music/pitch";
import { isWithinStaff } from "../music/staff";
import type { Accidental, ClefId, Pitch, Step } from "../music/types";

export const REVIEW_MASTERY_STREAK = 2;
export const REVIEW_QUESTION_COUNT = 10;
const MAX_FAILURES = 9999;
const MAX_OCTAVE = 9;
const MIN_OCTAVE = -1;

export interface ReviewEntry {
  readonly failures: number;
  readonly consecutiveCorrect: number;
}

export type ReviewEntries = Readonly<Record<string, ReviewEntry>>;

export type ReviewState = Readonly<Record<ClefId, ReviewEntries>>;

export type ParsedReviewKey =
  | {
      readonly kind: "note-name";
      readonly pitch: Pitch;
    }
  | {
      readonly kind: "staff-location";
      readonly position: number;
    };

export interface PendingReviewEntry {
  readonly key: string;
  readonly entry: ReviewEntry;
  readonly parsed: ParsedReviewKey;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function positiveInteger(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const integer = Math.trunc(value);
  return integer >= 1 ? integer : null;
}

function nonNegativeInteger(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.trunc(value)
    : 0;
}

const PITCH_KEY_PATTERN = /^pitch:([A-G])([#b]?)(-?\d+)$/;
const POSITION_KEY_PATTERN = /^pos:(-?\d+)$/;

/**
 * Interpreta una clave de candidato del libro de fallos. Devuelve null ante
 * cualquier valor que no corresponda a una nota o posición válida de SolFa.
 */
export function parseReviewCandidateKey(key: string): ParsedReviewKey | null {
  const pitchMatch = PITCH_KEY_PATTERN.exec(key);
  if (pitchMatch) {
    const step = pitchMatch[1] as Step;
    const accidentalSuffix = pitchMatch[2];
    const accidental: Accidental =
      accidentalSuffix === "#" ? 1 : accidentalSuffix === "b" ? -1 : 0;
    const octave = Number(pitchMatch[3]);
    if (
      !Number.isInteger(octave) ||
      octave < MIN_OCTAVE ||
      octave > MAX_OCTAVE ||
      !ALLOWED_ACCIDENTALS[step].includes(accidental)
    ) {
      return null;
    }

    const pitch: Pitch = { step, octave, accidental };
    if (`pitch:${pitchId(pitch)}` !== key) return null;
    return { kind: "note-name", pitch };
  }

  const positionMatch = POSITION_KEY_PATTERN.exec(key);
  if (positionMatch) {
    const position = Number(positionMatch[1]);
    if (
      !Number.isInteger(position) ||
      !isWithinStaff(position) ||
      `pos:${position}` !== key
    ) {
      return null;
    }
    return { kind: "staff-location", position };
  }

  return null;
}

export function isReviewCandidateKey(key: string): boolean {
  return parseReviewCandidateKey(key) !== null;
}

export function createEmptyReviewState(): ReviewState {
  return {
    treble: {},
    alto: {},
    tenor: {},
    bass: {},
  };
}

/**
 * Sanea el libro de fallos almacenado: descarta claves inválidas, entradas
 * corruptas y notas que ya estaban dominadas. Un estado ausente o antiguo
 * equivale a un libro vacío.
 */
export function sanitizeReviewState(raw: unknown): ReviewState {
  const state = createEmptyReviewState();
  if (!isRecord(raw)) return state;

  const sanitized: Partial<Record<ClefId, ReviewEntries>> = {};
  for (const clef of CLEF_IDS) {
    const rawForClef = raw[clef];
    const entries: Record<string, ReviewEntry> = {};
    if (isRecord(rawForClef)) {
      for (const [key, value] of Object.entries(rawForClef)) {
        if (!parseReviewCandidateKey(key) || !isRecord(value)) continue;
        const failures = positiveInteger(value.failures);
        if (failures === null) continue;

        const consecutiveCorrect = nonNegativeInteger(
          value.consecutiveCorrect,
        );
        if (consecutiveCorrect >= REVIEW_MASTERY_STREAK) continue;

        entries[key] = {
          failures: Math.min(failures, MAX_FAILURES),
          consecutiveCorrect,
        };
      }
    }
    sanitized[clef] = entries;
  }

  return { ...state, ...sanitized };
}

/**
 * Registra un resultado en el libro de fallos:
 * - Un fallo crea la entrada o suma un fallo y reinicia los aciertos seguidos.
 * - Un acierto solo afecta a entradas pendientes; a los dos aciertos seguidos
 *   la nota sale del repaso.
 */
export function recordReviewResult(
  state: ReviewState,
  clef: ClefId,
  candidateKey: string,
  correct: boolean,
): ReviewState {
  if (!isClefId(clef) || !isReviewCandidateKey(candidateKey)) return state;

  const entries = state[clef];
  const existing = entries[candidateKey];

  if (correct) {
    if (!existing) return state;

    const consecutiveCorrect = existing.consecutiveCorrect + 1;
    if (consecutiveCorrect >= REVIEW_MASTERY_STREAK) {
      const remaining = { ...entries };
      delete remaining[candidateKey];
      return { ...state, [clef]: remaining };
    }

    return {
      ...state,
      [clef]: {
        ...entries,
        [candidateKey]: {
          failures: existing.failures,
          consecutiveCorrect,
        },
      },
    };
  }

  const failures = Math.min((existing?.failures ?? 0) + 1, MAX_FAILURES);
  return {
    ...state,
    [clef]: {
      ...entries,
      [candidateKey]: {
        failures,
        consecutiveCorrect: 0,
      },
    },
  };
}

/** Entradas pendientes de una clave, de mayor a menor prioridad. */
export function getPendingReviewEntries(
  state: ReviewState,
  clef: ClefId,
): PendingReviewEntry[] {
  const entries = state[clef];
  const pending: PendingReviewEntry[] = [];

  for (const [key, entry] of Object.entries(entries)) {
    const parsed = parseReviewCandidateKey(key);
    if (parsed) pending.push({ key, entry, parsed });
  }

  return pending.sort(
    (a, b) =>
      b.entry.failures - a.entry.failures || a.key.localeCompare(b.key),
  );
}

/** Peso de sorteo: cuantos más fallos acumula una nota, más sale. */
export function reviewWeight(entry: ReviewEntry): number {
  return entry.failures * entry.failures + 1;
}

export interface ReviewGroupCounts {
  readonly notes: number;
  readonly staffLocations: number;
  readonly total: number;
}

export function getReviewGroupCounts(
  state: ReviewState,
  clef: ClefId,
): ReviewGroupCounts {
  let notes = 0;
  let staffLocations = 0;

  for (const pending of getPendingReviewEntries(state, clef)) {
    if (pending.parsed.kind === "note-name") notes += 1;
    else staffLocations += 1;
  }

  return { notes, staffLocations, total: notes + staffLocations };
}
