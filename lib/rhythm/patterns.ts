import type { Rng } from "../exercises/rng";
import {
  FIGURE_IDS,
  figureTicks,
  getFigure,
  getTimeSignature,
  type FigureId,
  type TimeSignatureId,
} from "./figures";

export type TapDifficulty = "easy" | "normal" | "challenging";

export interface RhythmPattern {
  readonly timeSignature: TimeSignatureId;
  readonly measures: number;
  readonly figures: readonly FigureId[];
}

export interface PatternOnset {
  readonly figureId: FigureId;
  readonly tick: number;
  readonly isRest: boolean;
}

/** Suma de duraciones del patrón en ticks (negra = 4). */
export function patternTicks(pattern: RhythmPattern): number {
  return pattern.figures.reduce((sum, id) => sum + figureTicks(id), 0);
}

/**
 * Comprueba que el patrón llena exactamente sus compases y que ninguna figura
 * cruza una línea divisoria.
 */
export function isPatternComplete(pattern: RhythmPattern): boolean {
  if (
    !Number.isInteger(pattern.measures) ||
    pattern.measures < 1 ||
    pattern.figures.length === 0
  ) {
    return false;
  }

  const meter = getTimeSignature(pattern.timeSignature);
  const expected = meter.measureTicks * pattern.measures;
  let sum = 0;
  let measureIndex = 0;

  for (const id of pattern.figures) {
    sum += figureTicks(id);
    const measureEnd = meter.measureTicks * (measureIndex + 1);
    if (sum > measureEnd) return false;
    if (sum === measureEnd) measureIndex += 1;
  }

  return sum === expected && measureIndex === pattern.measures;
}

/** Reparte las figuras en compases (sin validar; los generadores lo garantizan). */
export function splitPatternMeasures(
  pattern: RhythmPattern,
): FigureId[][] {
  const meter = getTimeSignature(pattern.timeSignature);
  const measures: FigureId[][] = [];
  let current: FigureId[] = [];
  let sum = 0;

  for (const id of pattern.figures) {
    const ticks = figureTicks(id);
    if (sum > 0 && sum + ticks > meter.measureTicks) {
      measures.push(current);
      current = [];
      sum = 0;
    }
    current.push(id);
    sum += ticks;
    if (sum === meter.measureTicks) {
      measures.push(current);
      current = [];
      sum = 0;
    }
  }

  if (current.length > 0) measures.push(current);
  while (measures.length < pattern.measures) measures.push([]);
  return measures;
}

/** Posición de cada figura medida en ticks desde el inicio del patrón. */
export function patternOnsets(pattern: RhythmPattern): PatternOnset[] {
  const onsets: PatternOnset[] = [];
  let tick = 0;
  for (const id of pattern.figures) {
    const figure = getFigure(id);
    onsets.push({ figureId: id, tick, isRest: figure.isRest });
    tick += figure.ticks;
  }
  return onsets;
}

/** Ataques que hay que tocar (todas las figuras menos los silencios). */
export function patternAttacks(pattern: RhythmPattern): PatternOnset[] {
  return patternOnsets(pattern).filter((onset) => !onset.isRest);
}

export function describePatternSequence(
  figures: readonly FigureId[],
): string {
  return figures
    .map((id) => getFigure(id).shortName)
    .join(" · ");
}

const EASY_FIGURES: readonly FigureId[] = [
  "quarter",
  "dotted-quarter",
  "half",
  "dotted-half",
  "quarter-rest",
  "half-rest",
];

const NORMAL_FIGURES: readonly FigureId[] = [
  "quarter",
  "eighth",
  "dotted-quarter",
  "half",
  "dotted-half",
  "quarter-rest",
  "eighth-rest",
];

const CHALLENGING_FIGURES: readonly FigureId[] = [
  ...FIGURE_IDS,
];

function poolForDifficulty(difficulty: TapDifficulty): readonly FigureId[] {
  if (difficulty === "easy") return EASY_FIGURES;
  if (difficulty === "normal") return NORMAL_FIGURES;
  return CHALLENGING_FIGURES;
}

/** Rellena exactamente `remaining` ticks con figuras del grupo dado. */
export function fillMeasureTicks(
  remaining: number,
  pool: readonly FigureId[],
  rng: Rng,
): FigureId[] | null {
  const usable = pool.filter((id) => figureTicks(id) <= remaining);
  if (remaining === 0) return [];
  if (usable.length === 0) return null;

  for (let attempt = 0; attempt < 16; attempt += 1) {
    const picked = usable[Math.floor(rng() * usable.length)];
    const rest = fillMeasureTicks(
      remaining - figureTicks(picked),
      pool,
      rng,
    );
    if (rest) return [picked, ...rest];
  }
  return null;
}

/**
 * Genera un patrón completo usando un grupo concreto de figuras. Devuelve
 * null si el grupo no permite llenar los compases.
 */
export function generatePatternFromPool(
  timeSignature: TimeSignatureId,
  measures: number,
  pool: readonly FigureId[],
  rng: Rng,
  minAttacks = 1,
): RhythmPattern | null {
  const meter = getTimeSignature(timeSignature);
  const usable = pool.filter((id) => figureTicks(id) <= meter.measureTicks);
  if (usable.length === 0) return null;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const figures: FigureId[] = [];
    let ok = true;
    for (let measure = 0; measure < measures; measure += 1) {
      const filled = fillMeasureTicks(meter.measureTicks, usable, rng);
      if (!filled) {
        ok = false;
        break;
      }
      figures.push(...filled);
    }
    if (!ok) continue;

    const attacks = figures.filter((id) => !getFigure(id).isRest).length;
    if (attacks < minAttacks) continue;

    const pattern: RhythmPattern = { timeSignature, measures, figures };
    if (isPatternComplete(pattern)) return pattern;
  }
  return null;
}

function buildFallbackPattern(
  timeSignature: TimeSignatureId,
  measures: number,
): RhythmPattern {
  const meter = getTimeSignature(timeSignature);
  const figures: FigureId[] = [];
  for (let measure = 0; measure < measures; measure += 1) {
    if (meter.id === "6/8") {
      figures.push("dotted-quarter", "dotted-quarter");
    } else if (meter.id === "2/4") {
      figures.push("quarter", "quarter");
    } else if (meter.id === "3/4") {
      figures.push("quarter", "half");
    } else {
      figures.push("quarter", "quarter", "half");
    }
  }
  return { timeSignature, measures, figures };
}

/**
 * Genera un patrón rítmico completo para leer a tempo. Garantiza al menos dos
 * ataques (figuras que no son silencio) y evita resultados imposibles.
 */
export function generateTapPattern(
  timeSignature: TimeSignatureId,
  measures: number,
  difficulty: TapDifficulty,
  rng: Rng,
): RhythmPattern {
  const safeMeasures = measures === 2 ? 2 : 1;
  const pool = poolForDifficulty(difficulty);
  const pattern = generatePatternFromPool(
    timeSignature,
    safeMeasures,
    pool,
    rng,
    2,
  );
  return pattern ?? buildFallbackPattern(timeSignature, safeMeasures);
}

/** Patrón de una figura para la escuela o las preguntas de reconocimiento. */
export function singleFigurePattern(
  id: FigureId,
  timeSignature: TimeSignatureId,
): RhythmPattern {
  return {
    timeSignature,
    measures: 1,
    figures: [id],
  };
}
