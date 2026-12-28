import { getTimeSignature, type TimeSignatureId } from "./figures";
import { patternOnsets, type RhythmPattern } from "./patterns";

export interface ClickEvent {
  /** Segundos desde el inicio de la cuenta atrás. */
  readonly offsetSeconds: number;
  readonly accent: boolean;
  readonly countIn: boolean;
}

export interface ClickSchedule {
  readonly events: readonly ClickEvent[];
  readonly patternStartSeconds: number;
  readonly patternDurationSeconds: number;
  readonly beatSeconds: number;
}

/**
 * Genera los clics del metrónomo: un compás de entrada y el pulso durante el
 * patrón. El acento marca el inicio de cada compás (y en 6/8 también el
 * segundo grupo de tres corcheas).
 */
export function buildClickSchedule(
  timeSignature: TimeSignatureId,
  bpm: number,
  measures: number,
  countInMeasures = 1,
): ClickSchedule {
  const meter = getTimeSignature(timeSignature);
  const safeBpm = Number.isFinite(bpm) && bpm > 0 ? bpm : 72;
  const beatSeconds = 60 / safeBpm;
  const safeMeasures = Math.max(1, Math.trunc(measures));
  const events: ClickEvent[] = [];

  for (let measure = 0; measure < countInMeasures; measure += 1) {
    for (let beat = 0; beat < meter.numerator; beat += 1) {
      const index = measure * meter.numerator + beat;
      events.push({
        offsetSeconds: index * beatSeconds,
        accent: meter.accents.includes(beat),
        countIn: true,
      });
    }
  }

  const patternStartSeconds = countInMeasures * meter.numerator * beatSeconds;
  for (let measure = 0; measure < safeMeasures; measure += 1) {
    for (let beat = 0; beat < meter.numerator; beat += 1) {
      const index = measure * meter.numerator + beat;
      events.push({
        offsetSeconds: patternStartSeconds + index * beatSeconds,
        accent: meter.accents.includes(beat),
        countIn: false,
      });
    }
  }

  return {
    events,
    patternStartSeconds,
    patternDurationSeconds: safeMeasures * meter.numerator * beatSeconds,
    beatSeconds,
  };
}

export interface ExpectedTap {
  readonly figureIndex: number;
  readonly offsetSeconds: number;
}

/** Instantes de ataque (sin silencios) relativos al inicio del patrón. */
export function expectedTapOffsets(
  pattern: RhythmPattern,
  bpm: number,
): ExpectedTap[] {
  const meter = getTimeSignature(pattern.timeSignature);
  const beatSeconds = 60 / (Number.isFinite(bpm) && bpm > 0 ? bpm : 72);
  const secondsPerTick = beatSeconds / meter.beatTicks;
  return patternOnsets(pattern)
    .map((onset, figureIndex) => ({ onset, figureIndex }))
    .filter(({ onset }) => !onset.isRest)
    .map(({ onset, figureIndex }) => ({
      figureIndex,
      offsetSeconds: onset.tick * secondsPerTick,
    }));
}

export type TapOnsetStatus = "on-time" | "early" | "late" | "missed";

export interface TapOnsetResult {
  readonly index: number;
  readonly expectedMs: number;
  readonly tapMs: number | null;
  /** Positivo = tarde, negativo = pronto. */
  readonly offsetMs: number | null;
  readonly status: TapOnsetStatus;
  readonly hit: boolean;
}

export interface TapEvaluation {
  readonly results: readonly TapOnsetResult[];
  readonly hits: number;
  readonly total: number;
  readonly extraTaps: number;
  readonly correct: boolean;
}

/**
 * Empareja las pulsaciones con los ataques esperados. Se priorizan los
 * emparejamientos más cercanos dentro de la tolerancia; las pulsaciones
 * sobrantes cuentan como extras y los ataques sin pulsación, como fallados.
 */
export function evaluateTapTiming(
  tapTimesMs: readonly number[],
  expectedTimesMs: readonly number[],
  toleranceMs: number,
): TapEvaluation {
  const tolerance = Math.max(1, toleranceMs);
  interface Pair {
    readonly tapIndex: number;
    readonly onsetIndex: number;
    readonly distance: number;
  }
  const pairs: Pair[] = [];

  tapTimesMs.forEach((tapMs, tapIndex) => {
    expectedTimesMs.forEach((expectedMs, onsetIndex) => {
      const distance = Math.abs(tapMs - expectedMs);
      if (distance <= tolerance) {
        pairs.push({ tapIndex, onsetIndex, distance });
      }
    });
  });
  pairs.sort((a, b) => a.distance - b.distance);

  const tapForOnset = new Map<number, number>();
  const usedTaps = new Set<number>();
  for (const pair of pairs) {
    if (usedTaps.has(pair.tapIndex)) continue;
    if (tapForOnset.has(pair.onsetIndex)) continue;
    tapForOnset.set(pair.onsetIndex, pair.tapIndex);
    usedTaps.add(pair.tapIndex);
  }

  let hits = 0;
  const results = expectedTimesMs.map((expectedMs, index): TapOnsetResult => {
    const tapIndex = tapForOnset.get(index);
    if (tapIndex === undefined) {
      return {
        index,
        expectedMs,
        tapMs: null,
        offsetMs: null,
        status: "missed",
        hit: false,
      };
    }
    const tapMs = tapTimesMs[tapIndex];
    const offsetMs = tapMs - expectedMs;
    const directionThreshold = Math.min(45, tolerance * 0.35);
    const status: TapOnsetStatus =
      offsetMs < -directionThreshold
        ? "early"
        : offsetMs > directionThreshold
          ? "late"
          : "on-time";
    hits += 1;
    return {
      index,
      expectedMs,
      tapMs,
      offsetMs,
      status,
      hit: true,
    };
  });

  const extraTaps = tapTimesMs.length - usedTaps.size;
  return {
    results,
    hits,
    total: expectedTimesMs.length,
    extraTaps,
    correct:
      expectedTimesMs.length > 0 &&
      hits === expectedTimesMs.length &&
      extraTaps === 0,
  };
}
