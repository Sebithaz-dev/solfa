import { shuffle, type Rng } from "../exercises/rng";
import type { ExerciseFeedback } from "../exercises/feedback";
import type { AnswerOption } from "../exercises/types";
import {
  FIGURE_IDS,
  FIGURES,
  formatDurationLabel,
  getFigure,
  getTimeSignature,
  TIME_SIGNATURES,
  type FigureId,
  type TimeSignatureId,
} from "./figures";
import {
  fillMeasureTicks,
  generatePatternFromPool,
  type RhythmPattern,
} from "./patterns";
import {
  completeReviewKey,
  figureReviewKey,
  meterReviewKey,
  parseRhythmReviewKey,
  type RhythmReviewEntries,
} from "./review";

export const RHYTHM_LEVEL_IDS = ["1", "2", "3", "4", "5", "6"] as const;

export type RhythmLevelId = (typeof RHYTHM_LEVEL_IDS)[number];

export type RhythmQuestionKind =
  | "figure-name"
  | "figure-value"
  | "complete-measure"
  | "identify-meter";

export interface RhythmLevelDefinition {
  readonly id: RhythmLevelId;
  readonly number: number;
  readonly title: string;
  readonly summary: string;
  readonly explanation: string;
  readonly questionCount: number;
  readonly passThreshold: number;
  readonly kinds: readonly RhythmQuestionKind[];
  readonly figures: readonly FigureId[];
  readonly meters: readonly TimeSignatureId[];
}

export const RHYTHM_LEVELS: readonly RhythmLevelDefinition[] = [
  {
    id: "1",
    number: 1,
    title: "Figuras básicas",
    summary: "Reconoce redonda, blanca, negra y corchea.",
    explanation:
      "Empieza por las cuatro figuras con sonido más habituales. Fíjate en si la cabeza es blanca o rellena, si tiene plica y si lleva gancho. La negra dura un pulso y sirve de referencia para las demás.",
    questionCount: 10,
    passThreshold: 8,
    kinds: ["figure-name", "figure-value"],
    figures: ["whole", "half", "quarter", "eighth"],
    meters: ["4/4"],
  },
  {
    id: "2",
    number: 2,
    title: "Silencios",
    summary: "Aprende a leer y valorar los silencios.",
    explanation:
      "Los silencios indican cuánto tiempo se deja de sonar. Cada silencio dura lo mismo que su figura equivalente: el silencio de negra dura un pulso, el de blanca dos, el de redonda cuatro y el de corchea medio pulso.",
    questionCount: 10,
    passThreshold: 8,
    kinds: ["figure-name", "figure-value"],
    figures: [
      "whole-rest",
      "half-rest",
      "quarter-rest",
      "eighth-rest",
      "quarter",
      "half",
    ],
    meters: ["4/4"],
  },
  {
    id: "3",
    number: 3,
    title: "Puntillos y corcheas",
    summary: "Suma duraciones con puntillo y figuras rápidas.",
    explanation:
      "Un puntillo añade a la figura la mitad de su duración. Una blanca con puntillo dura tres pulsos y una negra con puntillo, un pulso y medio. También aparecen semicorcheas, que duran un cuarto de pulso.",
    questionCount: 10,
    passThreshold: 8,
    kinds: ["figure-name", "figure-value", "complete-measure"],
    figures: [
      "whole",
      "dotted-half",
      "half",
      "dotted-quarter",
      "quarter",
      "eighth",
      "sixteenth",
    ],
    meters: ["4/4", "3/4"],
  },
  {
    id: "4",
    number: 4,
    title: "Completa el compás",
    summary: "Calcula qué figura falta en 2/4, 3/4 o 4/4.",
    explanation:
      "Cada compás tiene una duración fija: dos pulsos en 2/4, tres en 3/4 y cuatro en 4/4. Suma las figuras que ya están escritas y elige la que completa el compás exactamente.",
    questionCount: 10,
    passThreshold: 8,
    kinds: ["complete-measure", "identify-meter"],
    figures: [
      "whole",
      "dotted-half",
      "half",
      "dotted-quarter",
      "quarter",
      "eighth",
      "quarter-rest",
      "eighth-rest",
    ],
    meters: ["2/4", "3/4", "4/4"],
  },
  {
    id: "5",
    number: 5,
    title: "El compás de 6/8",
    summary: "Practica compases de seis corcheas.",
    explanation:
      "El compás de 6/8 contiene seis corcheas, habitualmente agrupadas en dos tiempos de tres corcheas cada uno. Fíjate en que tres corcheas duran lo mismo que una negra con puntillo.",
    questionCount: 10,
    passThreshold: 8,
    kinds: ["complete-measure", "identify-meter", "figure-name"],
    figures: [
      "dotted-half",
      "dotted-quarter",
      "half",
      "quarter",
      "eighth",
      "quarter-rest",
      "eighth-rest",
    ],
    meters: ["6/8", "3/4", "4/4"],
  },
  {
    id: "6",
    number: 6,
    title: "Lectura rítmica",
    summary: "Mezcla figuras, silencios y todos los compases.",
    explanation:
      "El reto final combina todo lo anterior: reconocer figuras y silencios, completar compases de 2/4, 3/4, 4/4 y 6/8 e identificar el compás de un patrón. Puedes repetirlo tantas veces como quieras.",
    questionCount: 10,
    passThreshold: 8,
    kinds: [
      "figure-name",
      "figure-value",
      "complete-measure",
      "identify-meter",
    ],
    figures: [...FIGURE_IDS],
    meters: [...TIME_SIGNATURES.map((meter) => meter.id)],
  },
];

export const TOTAL_RHYTHM_LEVELS = RHYTHM_LEVELS.length;

export function isRhythmLevelId(value: unknown): value is RhythmLevelId {
  return (
    typeof value === "string" &&
    (RHYTHM_LEVEL_IDS as readonly string[]).includes(value)
  );
}

export function getRhythmLevel(
  id: string,
): RhythmLevelDefinition | undefined {
  return RHYTHM_LEVELS.find((level) => level.id === id);
}

export function getNextRhythmLevel(
  id: RhythmLevelId,
): RhythmLevelDefinition | null {
  const index = RHYTHM_LEVELS.findIndex((level) => level.id === id);
  return index >= 0 && index < RHYTHM_LEVELS.length - 1
    ? RHYTHM_LEVELS[index + 1]
    : null;
}

export interface RhythmQuestion {
  readonly id: string;
  readonly kind: RhythmQuestionKind;
  readonly prompt: string;
  readonly figures: readonly FigureId[];
  /** Compás dibujado en el pentagrama; null si no debe mostrarse. */
  readonly timeSignature: TimeSignatureId | null;
  /** Duración de referencia del compás para dibujar las barras. */
  readonly measureTicks: number | null;
  /** Indica que después de las figuras dibujadas falta una figura. */
  readonly placeholder: boolean;
  readonly options: readonly AnswerOption[];
  readonly correctAnswerId: string;
  readonly correctLabel: string;
  readonly explanation: string;
  readonly reviewKey: string | null;
}

function pickDistinctTicks(
  excludeTicks: number,
  count: number,
  rng: Rng,
): number[] {
  const ticks = [
    ...new Set(
      FIGURES.map((figure) => figure.ticks).filter(
        (value) => value !== excludeTicks,
      ),
    ),
  ];
  return shuffle(ticks, rng).slice(0, count);
}

function buildFigureNameQuestion(
  figureId: FigureId,
  pool: readonly FigureId[],
  rng: Rng,
  id: string,
): RhythmQuestion {
  const figure = getFigure(figureId);
  const poolIds = pool.filter((item) => item !== figureId);
  const fallbackIds = FIGURE_IDS.filter(
    (item) => item !== figureId && !poolIds.includes(item),
  );
  const distractors = [
    ...shuffle(poolIds, rng),
    ...shuffle(fallbackIds, rng),
  ].slice(0, 3);
  const options = shuffle(
    [figureId, ...distractors].map((item) => ({
      id: item,
      label: getFigure(item).name,
    })),
    rng,
  );

  return {
    id,
    kind: "figure-name",
    prompt: figure.isRest ? "¿Qué silencio es?" : "¿Qué figura es?",
    figures: [figureId],
    timeSignature: null,
    measureTicks: figure.ticks,
    placeholder: false,
    options,
    correctAnswerId: figureId,
    correctLabel: figure.name,
    explanation: figure.description,
    reviewKey: figureReviewKey(figureId),
  };
}

function buildFigureValueQuestion(
  figureId: FigureId,
  rng: Rng,
  id: string,
): RhythmQuestion {
  const figure = getFigure(figureId);
  const distractorTicks = pickDistinctTicks(figure.ticks, 3, rng);
  const ticks = shuffle([figure.ticks, ...distractorTicks], rng);
  const options = ticks.map((value) => ({
    id: `value:${value}`,
    label: formatDurationLabel(value),
  }));

  return {
    id,
    kind: "figure-value",
    prompt: "¿Cuántos pulsos dura?",
    figures: [figureId],
    timeSignature: null,
    measureTicks: figure.ticks,
    placeholder: false,
    options,
    correctAnswerId: `value:${figure.ticks}`,
    correctLabel: formatDurationLabel(figure.ticks),
    explanation: `«${figure.name}» dura ${formatDurationLabel(figure.ticks)} (negra = 1 pulso).`,
    reviewKey: figureReviewKey(figureId),
  };
}

function buildCompleteMeasureQuestion(
  timeSignature: TimeSignatureId,
  fillerId: FigureId,
  pool: readonly FigureId[],
  rng: Rng,
  id: string,
): RhythmQuestion | null {
  const meter = getTimeSignature(timeSignature);
  const filler = getFigure(fillerId);
  const remaining = meter.measureTicks - filler.ticks;
  if (remaining <= 0) return null;

  const existing = fillMeasureTicks(remaining, pool, rng);
  if (!existing || existing.length === 0) return null;

  const distractorFigures = shuffle(
    FIGURES.filter(
      (figure) =>
        figure.id !== filler.id && figure.ticks !== filler.ticks,
    ),
    rng,
  );
  const usedTicks = new Set<number>([filler.ticks]);
  const distractors: FigureId[] = [];
  for (const figure of distractorFigures) {
    if (usedTicks.has(figure.ticks)) continue;
    usedTicks.add(figure.ticks);
    distractors.push(figure.id);
    if (distractors.length === 3) break;
  }
  if (distractors.length < 2) return null;

  const options = shuffle(
    [filler.id, ...distractors].map((item) => ({
      id: item,
      label: getFigure(item).name,
    })),
    rng,
  );

  return {
    id,
    kind: "complete-measure",
    prompt: `¿Qué figura o silencio completa el compás de ${meter.id}?`,
    figures: existing,
    timeSignature: meter.id,
    measureTicks: meter.measureTicks,
    placeholder: true,
    options,
    correctAnswerId: filler.id,
    correctLabel: filler.name,
    explanation: `Faltan ${formatDurationLabel(remaining)} para completar el compás de ${meter.id}. «${filler.name}» dura ${formatDurationLabel(filler.ticks)}.`,
    reviewKey: completeReviewKey(meter.id, filler.id),
  };
}

function buildIdentifyMeterQuestion(
  timeSignature: TimeSignatureId,
  pool: readonly FigureId[],
  rng: Rng,
  id: string,
): RhythmQuestion | null {
  const meter = getTimeSignature(timeSignature);
  const pattern = generatePatternFromPool(
    timeSignature,
    1,
    pool,
    rng,
    2,
  );
  if (!pattern) return null;

  const otherMeters = shuffle(
    TIME_SIGNATURES.filter(
      (candidate) =>
        candidate.id !== meter.id &&
        candidate.measureTicks !== meter.measureTicks,
    ),
    rng,
  ).slice(0, 3);

  const options = shuffle(
    [meter, ...otherMeters].map((item) => ({
      id: item.id,
      label: item.id,
    })),
    rng,
  );

  return {
    id,
    kind: "identify-meter",
    prompt: "¿Qué compás corresponde a este patrón?",
    figures: pattern.figures,
    timeSignature: null,
    measureTicks: meter.measureTicks,
    placeholder: false,
    options,
    correctAnswerId: meter.id,
    correctLabel: meter.id,
    explanation: `${meter.description} En total, ${formatDurationLabel(meter.measureTicks)}.`,
    reviewKey: meterReviewKey(meter.id),
  };
}

function buildCompleteWithRandomMeter(
  level: RhythmLevelDefinition,
  rng: Rng,
  id: string,
): RhythmQuestion | null {
  const meters = shuffle(level.meters, rng);
  const pool = level.figures.filter((figureId) => {
    const figure = getFigure(figureId);
    return !figure.isRest || figure.ticks < 16;
  });

  for (const meterId of meters) {
    const meter = getTimeSignature(meterId);
    const fillers = shuffle(
      pool.filter((figureId) => figureTicksFor(figureId) < meter.measureTicks),
      rng,
    );
    for (const fillerId of fillers.slice(0, 4)) {
      const question = buildCompleteMeasureQuestion(
        meterId,
        fillerId,
        pool,
        rng,
        id,
      );
      if (question) return question;
    }
  }
  return null;
}

function figureTicksFor(id: FigureId): number {
  return getFigure(id).ticks;
}

/**
 * Genera una pregunta de nivel. Si un tipo no puede construirse con el grupo
 * de figuras del nivel, prueba con otro automáticamente.
 */
export function generateRhythmQuestion(
  level: RhythmLevelDefinition,
  rng: Rng,
  counter: number,
  idPrefix = "q",
): RhythmQuestion {
  const id = `${idPrefix}-${counter}`;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const kind =
      level.kinds[Math.floor(rng() * level.kinds.length)] ?? "figure-name";

    if (kind === "figure-name" || kind === "figure-value") {
      const figureId =
        level.figures[Math.floor(rng() * level.figures.length)] ?? "quarter";
      return kind === "figure-name"
        ? buildFigureNameQuestion(figureId, level.figures, rng, id)
        : buildFigureValueQuestion(figureId, rng, id);
    }

    if (kind === "complete-measure") {
      const question = buildCompleteWithRandomMeter(level, rng, id);
      if (question) return question;
    }

    if (kind === "identify-meter") {
      const meterId =
        level.meters[Math.floor(rng() * level.meters.length)] ?? "4/4";
      const question = buildIdentifyMeterQuestion(
        meterId,
        level.figures,
        rng,
        id,
      );
      if (question) return question;
    }
  }

  const fallbackFigure = level.figures[0] ?? "quarter";
  return buildFigureNameQuestion(fallbackFigure, level.figures, rng, id);
}

/**
 * Reconstruye una pregunta a partir de una clave del repaso adaptativo.
 * Devuelve null si la clave no se puede generar.
 */
export function generateRhythmReviewQuestion(
  key: string,
  rng: Rng,
  counter: number,
): RhythmQuestion | null {
  const parsed = parseRhythmReviewKey(key);
  if (!parsed) return null;
  const id = `review-${counter}`;

  if (parsed.kind === "figure") {
    return rng() < 0.5
      ? buildFigureNameQuestion(parsed.figureId, FIGURE_IDS, rng, id)
      : buildFigureValueQuestion(parsed.figureId, rng, id);
  }

  if (parsed.kind === "complete") {
    return buildCompleteMeasureQuestion(
      parsed.timeSignature,
      parsed.figureId,
      FIGURE_IDS,
      rng,
      id,
    );
  }

  return buildIdentifyMeterQuestion(
    parsed.timeSignature,
    FIGURE_IDS,
    rng,
    id,
  );
}

export interface RhythmWeightedKey {
  readonly key: string;
  readonly weight: number;
}

export function rhythmReviewKeysFromState(
  state: RhythmReviewEntries,
): RhythmWeightedKey[] {
  return Object.entries(state)
    .map(([key, entry]) => ({
      key,
      weight: entry.failures * entry.failures + 1,
    }))
    .sort((a, b) => b.weight - a.weight || a.key.localeCompare(b.key));
}

export function buildRhythmFeedback(
  question: RhythmQuestion,
  wasCorrect: boolean,
): ExerciseFeedback {
  const tips: Record<RhythmQuestionKind, string | null> = {
    "figure-name":
      "Fíjate en la forma de la cabeza y en si tiene plica, gancho o barras.",
    "figure-value":
      "Cuenta los pulsos: la negra dura 1 y el puntillo añade la mitad.",
    "complete-measure":
      "Suma lo que ya hay en el compás y compara con la duración total del compás.",
    "identify-meter":
      "Cuenta cuántos pulsos de negra (o corcheas) caben en el patrón.",
  };

  return {
    tone: wasCorrect ? "correct" : "incorrect",
    title: wasCorrect ? "¡Muy bien!" : "Casi",
    detail: wasCorrect
      ? question.explanation
      : `La respuesta correcta es «${question.correctLabel}». ${question.explanation}`,
    tip: wasCorrect ? null : tips[question.kind],
  };
}

/** Patrón visual que representa una pregunta (para dibujar con VexFlow). */
export function questionToPattern(
  question: RhythmQuestion,
): RhythmPattern | null {
  const meter = question.timeSignature
    ? getTimeSignature(question.timeSignature)
    : null;
  const measureTicks = question.measureTicks ?? meter?.measureTicks ?? 16;
  const figures = question.figures;
  if (figures.length === 0) return null;
  return {
    timeSignature: question.timeSignature ?? "4/4",
    measures: Math.max(1, Math.ceil(measureTicks / (meter?.measureTicks ?? measureTicks))),
    figures,
  };
}

/** Crea una pregunta de opción múltiple a partir de un patrón leído. */
export function buildPatternChoiceQuestion(
  pattern: RhythmPattern,
  rng: Rng,
  id: string,
): RhythmQuestion | null {
  const figures = pattern.figures;
  if (figures.length < 2) return null;

  const labelOf = (items: readonly FigureId[]): string =>
    items.map((item) => getFigure(item).shortName).join(" · ");

  const variants: FigureId[][] = [[...figures]];
  const swapIndex = figures.findIndex(
    (item, index) => index < figures.length - 1 && item !== figures[index + 1],
  );
  if (swapIndex >= 0) {
    const swapped = [...figures];
    [swapped[swapIndex], swapped[swapIndex + 1]] = [
      swapped[swapIndex + 1],
      swapped[swapIndex],
    ];
    variants.push(swapped);
  }

  const replacementCandidates = FIGURES.filter(
    (figure) =>
      !figures.includes(figure.id) &&
      figure.ticks !== getFigure(figures[0]).ticks,
  );
  for (const candidate of shuffle(replacementCandidates, rng).slice(0, 2)) {
    const replaced = [...figures];
    replaced[0] = candidate.id;
    variants.push(replaced);
  }

  const truncated = figures.slice(0, figures.length - 1);
  if (truncated.length >= 1 && truncated.length !== figures.length) {
    variants.push(truncated);
  }

  const seen = new Set<string>();
  const optionItems: { id: string; label: string; figures: FigureId[] }[] = [];
  for (const variant of variants) {
    const label = labelOf(variant);
    if (seen.has(label)) continue;
    seen.add(label);
    optionItems.push({
      id: `seq:${optionItems.length}`,
      label,
      figures: variant,
    });
    if (optionItems.length === 4) break;
  }
  if (optionItems.length < 2) return null;

  const shuffled = shuffle(optionItems, rng);
  const correct = shuffled.find(
    (item) => item.label === labelOf(figures),
  );
  if (!correct) return null;
  const firstAttack = figures.find((item) => !getFigure(item).isRest);

  return {
    id,
    kind: "identify-meter",
    prompt: "¿Qué secuencia de figuras muestra el patrón?",
    figures,
    timeSignature: pattern.timeSignature,
    measureTicks: getTimeSignature(pattern.timeSignature).measureTicks,
    placeholder: false,
    options: shuffled.map((item) => ({ id: item.id, label: item.label })),
    correctAnswerId: correct.id,
    correctLabel: labelOf(figures),
    explanation: `El patrón se lee de izquierda a derecha: ${labelOf(figures)}.`,
    reviewKey: firstAttack ? figureReviewKey(firstAttack) : null,
  };
}
