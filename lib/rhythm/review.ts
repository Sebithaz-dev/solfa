import {
  formatDurationLabel,
  getFigure,
  getTimeSignature,
  isFigureId,
  isTimeSignatureId,
  type FigureId,
  type TimeSignatureId,
} from "./figures";

export const RHYTHM_REVIEW_MASTERY_STREAK = 2;
export const RHYTHM_REVIEW_QUESTION_COUNT = 10;
const MAX_FAILURES = 9999;

export interface RhythmReviewEntry {
  readonly failures: number;
  readonly consecutiveCorrect: number;
}

export interface RhythmReviewOutcome {
  readonly key: string;
  readonly correct: boolean;
}

export type RhythmReviewEntries = Readonly<Record<string, RhythmReviewEntry>>;

export type ParsedRhythmReviewKey =
  | { readonly kind: "figure"; readonly figureId: FigureId }
  | {
      readonly kind: "complete";
      readonly timeSignature: TimeSignatureId;
      readonly figureId: FigureId;
    }
  | { readonly kind: "meter"; readonly timeSignature: TimeSignatureId };

export interface PendingRhythmReviewEntry {
  readonly key: string;
  readonly entry: RhythmReviewEntry;
  readonly parsed: ParsedRhythmReviewKey;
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

function parseFigure(key: string): ParsedRhythmReviewKey | null {
  if (!key.startsWith("fig:")) return null;
  const figureId = key.slice(4);
  if (!isFigureId(figureId) || `fig:${figureId}` !== key) return null;
  return { kind: "figure", figureId };
}

function parseComplete(key: string): ParsedRhythmReviewKey | null {
  if (!key.startsWith("complete:")) return null;
  const rest = key.slice("complete:".length);
  const separator = rest.indexOf(":");
  if (separator < 0) return null;
  const timeSignature = rest.slice(0, separator);
  const figureId = rest.slice(separator + 1);
  if (!isTimeSignatureId(timeSignature) || !isFigureId(figureId)) return null;
  if (`complete:${timeSignature}:${figureId}` !== key) return null;
  return { kind: "complete", timeSignature, figureId };
}

function parseMeter(key: string): ParsedRhythmReviewKey | null {
  if (!key.startsWith("meter:")) return null;
  const timeSignature = key.slice("meter:".length);
  if (!isTimeSignatureId(timeSignature) || `meter:${timeSignature}` !== key) {
    return null;
  }
  return { kind: "meter", timeSignature };
}

/** Interpreta una clave del libro de fallos rítmico; null si no es válida. */
export function parseRhythmReviewKey(
  key: string,
): ParsedRhythmReviewKey | null {
  return parseFigure(key) ?? parseComplete(key) ?? parseMeter(key);
}

export function isRhythmReviewKey(key: string): boolean {
  return parseRhythmReviewKey(key) !== null;
}

export function figureReviewKey(figureId: FigureId): string {
  return `fig:${figureId}`;
}

export function completeReviewKey(
  timeSignature: TimeSignatureId,
  figureId: FigureId,
): string {
  return `complete:${timeSignature}:${figureId}`;
}

export function meterReviewKey(timeSignature: TimeSignatureId): string {
  return `meter:${timeSignature}`;
}

export function createEmptyRhythmReviewState(): RhythmReviewEntries {
  return {};
}

/** Sanea el libro de fallos rítmico; descarta claves y entradas inválidas. */
export function sanitizeRhythmReviewState(
  raw: unknown,
): RhythmReviewEntries {
  if (!isRecord(raw)) return {};
  const entries: Record<string, RhythmReviewEntry> = {};

  for (const [key, value] of Object.entries(raw)) {
    if (!parseRhythmReviewKey(key) || !isRecord(value)) continue;
    const failures = positiveInteger(value.failures);
    if (failures === null) continue;
    const consecutiveCorrect = nonNegativeInteger(value.consecutiveCorrect);
    if (consecutiveCorrect >= RHYTHM_REVIEW_MASTERY_STREAK) continue;

    entries[key] = {
      failures: Math.min(failures, MAX_FAILURES),
      consecutiveCorrect,
    };
  }

  return entries;
}

/**
 * Registra un resultado en el repaso rítmico: un fallo crea o refuerza la
 * entrada y los aciertos seguidos la retiran tras dos consecutivos.
 */
export function recordRhythmReviewResult(
  state: RhythmReviewEntries,
  key: string,
  correct: boolean,
): RhythmReviewEntries {
  if (!isRhythmReviewKey(key)) return state;
  const existing = state[key];

  if (correct) {
    if (!existing) return state;
    const consecutiveCorrect = existing.consecutiveCorrect + 1;
    if (consecutiveCorrect >= RHYTHM_REVIEW_MASTERY_STREAK) {
      const remaining = { ...state };
      delete remaining[key];
      return remaining;
    }
    return {
      ...state,
      [key]: { failures: existing.failures, consecutiveCorrect },
    };
  }

  return {
    ...state,
    [key]: {
      failures: Math.min((existing?.failures ?? 0) + 1, MAX_FAILURES),
      consecutiveCorrect: 0,
    },
  };
}

/** Entradas pendientes, de mayor a menor prioridad. */
export function getPendingRhythmReviewEntries(
  state: RhythmReviewEntries,
): PendingRhythmReviewEntry[] {
  const pending: PendingRhythmReviewEntry[] = [];
  for (const [key, entry] of Object.entries(state)) {
    const parsed = parseRhythmReviewKey(key);
    if (parsed) pending.push({ key, entry, parsed });
  }
  return pending.sort(
    (a, b) =>
      b.entry.failures - a.entry.failures || a.key.localeCompare(b.key),
  );
}

export function rhythmReviewWeight(entry: RhythmReviewEntry): number {
  return entry.failures * entry.failures + 1;
}

export interface RhythmReviewEntryView {
  readonly key: string;
  readonly title: string;
  readonly description: string;
  readonly failures: number;
}

export function describeRhythmReviewEntry(
  pending: PendingRhythmReviewEntry,
): RhythmReviewEntryView {
  const { parsed, entry, key } = pending;
  if (parsed.kind === "figure") {
    const figure = getFigure(parsed.figureId);
    return {
      key,
      title: figure.name,
      description: `${figure.isRest ? "Reconocer el silencio" : "Reconocer la figura"} · ${formatDurationLabel(figure.ticks)}`,
      failures: entry.failures,
    };
  }
  if (parsed.kind === "complete") {
    const figure = getFigure(parsed.figureId);
    const meter = getTimeSignature(parsed.timeSignature);
    return {
      key,
      title: `${figure.name} para ${meter.id}`,
      description: `Completar un compás de ${meter.id} (${meter.description.toLowerCase()})`,
      failures: entry.failures,
    };
  }
  const meter = getTimeSignature(parsed.timeSignature);
  return {
    key,
    title: `Compás ${meter.id}`,
    description: `Reconocer el compás · ${meter.description}`,
    failures: entry.failures,
  };
}

export function getPendingRhythmReviewViews(
  state: RhythmReviewEntries,
): RhythmReviewEntryView[] {
  return getPendingRhythmReviewEntries(state).map(describeRhythmReviewEntry);
}
