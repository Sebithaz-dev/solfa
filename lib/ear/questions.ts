import { shuffle, type Rng } from "../exercises/rng";
import type { AnswerOption } from "../exercises/types";
import {
  OPTION_COUNTS,
  type Difficulty,
} from "../practice/settings";
import type { EarMode, EarTrainingSettings } from "./settings";
import {
  getEarTonality,
  getNoteLabelForSpelling,
  getTonalityReferenceMidi,
  type EarTonality,
} from "./tonalities";

/** Do central (C4): referencia para escuchar y punto de partida de las notas. */
export const REFERENCE_MIDI = 60;

export interface EarNoteTarget {
  readonly id: string;
  readonly label: string;
  readonly pitchClass: number;
  readonly midi: number;
  readonly tip: string;
}

/**
 * Nombres canónicos con sostenidos para las 12 clases de altura. Evitamos
 * duplicar enarmónicos (Fa♯ y Sol♭) como opciones distintas porque suenan
 * exactamente igual.
 */
export const EAR_NOTE_TARGETS: readonly EarNoteTarget[] = [
  {
    id: "C",
    label: "Do",
    pitchClass: 0,
    midi: 60,
    tip: "Do central (C4) es el punto de partida de la octava.",
  },
  {
    id: "C#",
    label: "Do♯",
    pitchClass: 1,
    midi: 61,
    tip: "Do♯ está medio tono por encima de Do.",
  },
  {
    id: "D",
    label: "Re",
    pitchClass: 2,
    midi: 62,
    tip: "Re está a un tono de Do.",
  },
  {
    id: "D#",
    label: "Re♯",
    pitchClass: 3,
    midi: 63,
    tip: "Re♯ está medio tono por encima de Re.",
  },
  {
    id: "E",
    label: "Mi",
    pitchClass: 4,
    midi: 64,
    tip: "Mi está a dos tonos de Do.",
  },
  {
    id: "F",
    label: "Fa",
    pitchClass: 5,
    midi: 65,
    tip: "Fa está un semitono por encima de Mi.",
  },
  {
    id: "F#",
    label: "Fa♯",
    pitchClass: 6,
    midi: 66,
    tip: "Fa♯ está medio tono por encima de Fa.",
  },
  {
    id: "G",
    label: "Sol",
    pitchClass: 7,
    midi: 67,
    tip: "Sol está a tres tonos y medio de Do.",
  },
  {
    id: "G#",
    label: "Sol♯",
    pitchClass: 8,
    midi: 68,
    tip: "Sol♯ está medio tono por encima de Sol.",
  },
  {
    id: "A",
    label: "La",
    pitchClass: 9,
    midi: 69,
    tip: "La está a cuatro tonos y medio de Do.",
  },
  {
    id: "A#",
    label: "La♯",
    pitchClass: 10,
    midi: 70,
    tip: "La♯ está medio tono por encima de La.",
  },
  {
    id: "B",
    label: "Si",
    pitchClass: 11,
    midi: 71,
    tip: "Si está a un semitono de Do agudo.",
  },
];

export interface EarInterval {
  readonly id: string;
  readonly label: string;
  readonly semitones: number;
  readonly tip: string;
}

export const EAR_INTERVALS: readonly EarInterval[] = [
  {
    id: "m2",
    label: "2.ª menor",
    semitones: 1,
    tip: "La 2.ª menor es la distancia más pequeña: 1 semitono.",
  },
  {
    id: "M2",
    label: "2.ª mayor",
    semitones: 2,
    tip: "La 2.ª mayor abarca 2 semitonos, como Do–Re.",
  },
  {
    id: "m3",
    label: "3.ª menor",
    semitones: 3,
    tip: "La 3.ª menor abarca 3 semitonos, como Do–Mi♭.",
  },
  {
    id: "M3",
    label: "3.ª mayor",
    semitones: 4,
    tip: "La 3.ª mayor abarca 4 semitonos, como Do–Mi.",
  },
  {
    id: "P4",
    label: "4.ª justa",
    semitones: 5,
    tip: "La 4.ª justa abarca 5 semitonos, como Do–Fa.",
  },
  {
    id: "TT",
    label: "Tritono",
    semitones: 6,
    tip: "El tritono abarca 6 semitonos: justo la mitad de una octava.",
  },
  {
    id: "P5",
    label: "5.ª justa",
    semitones: 7,
    tip: "La 5.ª justa abarca 7 semitonos, como Do–Sol.",
  },
  {
    id: "m6",
    label: "6.ª menor",
    semitones: 8,
    tip: "La 6.ª menor abarca 8 semitonos, como Do–La♭.",
  },
  {
    id: "M6",
    label: "6.ª mayor",
    semitones: 9,
    tip: "La 6.ª mayor abarca 9 semitonos, como Do–La.",
  },
  {
    id: "m7",
    label: "7.ª menor",
    semitones: 10,
    tip: "La 7.ª menor abarca 10 semitonos, como Do–Si♭.",
  },
  {
    id: "M7",
    label: "7.ª mayor",
    semitones: 11,
    tip: "La 7.ª mayor abarca 11 semitonos, como Do–Si.",
  },
  {
    id: "P8",
    label: "8.ª justa",
    semitones: 12,
    tip: "La 8.ª justa abarca 12 semitonos: una octava completa.",
  },
];

/** Intervalos disponibles según la dificultad. */
export const INTERVAL_POOL_IDS: Readonly<
  Record<Difficulty, readonly string[]>
> = {
  easy: ["M2", "M3", "P4", "P5", "P8"],
  normal: ["M2", "m3", "M3", "P4", "P5", "M6", "P8"],
  expert: [
    "m2",
    "M2",
    "m3",
    "M3",
    "P4",
    "TT",
    "P5",
    "m6",
    "M6",
    "m7",
    "M7",
    "P8",
  ],
};

const NATURAL_PITCH_CLASSES = new Set([0, 2, 4, 5, 7, 9, 11]);

export type EarTarget = EarNoteTarget | EarInterval;

export function getEarNoteTargets(
  includeAccidentals: boolean,
): readonly EarNoteTarget[] {
  return includeAccidentals
    ? EAR_NOTE_TARGETS
    : EAR_NOTE_TARGETS.filter((target) =>
        NATURAL_PITCH_CLASSES.has(target.pitchClass),
      );
}

export function getEarPitchClassLabel(
  pitchClass: number,
  tonality: EarTonality,
): string {
  return getNoteLabelForSpelling(pitchClass, tonality.spelling);
}

/** Consejo breve de una nota relativo a la tónica de la tonalidad elegida. */
export function getEarNoteTip(
  target: EarNoteTarget,
  tonality: EarTonality,
  label: string,
): string {
  const offset = target.midi - getTonalityReferenceMidi(tonality.id);
  if (offset === 0) {
    return `${label} es la tónica: suena igual que la referencia.`;
  }
  const distance = Math.abs(offset);
  const semitones = distance === 1 ? "semitono" : "semitonos";
  const direction = offset > 0 ? "por encima" : "por debajo";
  return `${label} suena ${distance} ${semitones} ${direction} de ${tonality.tonicLabel}, la referencia.`;
}

function localizeNoteTargets(
  pool: readonly EarNoteTarget[],
  tonality: EarTonality,
): readonly EarNoteTarget[] {
  return pool.map((target) => {
    const label = getEarPitchClassLabel(target.pitchClass, tonality);
    return {
      ...target,
      label,
      tip: getEarNoteTip(target, tonality, label),
    };
  });
}

export function getEarIntervals(
  difficulty: Difficulty,
): readonly EarInterval[] {
  return INTERVAL_POOL_IDS[difficulty].map((id) => {
    const interval = EAR_INTERVALS.find((item) => item.id === id);
    if (!interval) {
      throw new Error(`Intervalo desconocido: ${id}`);
    }
    return interval;
  });
}

export function getEarTargets(
  settings: EarTrainingSettings,
): readonly EarTarget[] {
  return settings.mode === "note"
    ? getEarNoteTargets(settings.includeAccidentals)
    : getEarIntervals(settings.difficulty);
}

interface EarQuestionBase {
  readonly key: string;
  readonly prompt: string;
  readonly notes: readonly number[];
  readonly options: readonly AnswerOption[];
  readonly correctAnswerId: string;
  readonly correctLabel: string;
}

export interface EarNoteQuestion extends EarQuestionBase {
  readonly kind: "ear-note";
  readonly mode: EarMode;
  readonly target: EarNoteTarget;
  readonly notes: readonly [number];
}

export interface EarIntervalQuestion extends EarQuestionBase {
  readonly kind: "ear-interval";
  readonly mode: EarMode;
  readonly interval: EarInterval;
  readonly notes: readonly [number, number];
}

export type EarQuestion = EarNoteQuestion | EarIntervalQuestion;

function pickOptions<T extends { readonly id: string; readonly label: string }>(
  pool: readonly T[],
  target: T,
  optionCount: number,
  rng: Rng,
): AnswerOption[] {
  const distractors = shuffle(
    pool.filter((item) => item.id !== target.id),
    rng,
  ).slice(0, optionCount - 1);
  if (distractors.length < optionCount - 1) {
    throw new Error("No hay suficientes opciones para esta pregunta de oído");
  }
  return shuffle([target, ...distractors], rng).map((item) => ({
    id: item.id,
    label: item.label,
  }));
}

export function createEarQuestion(
  settings: EarTrainingSettings,
  targetId: string,
  rng: Rng,
  key: string,
): EarQuestion {
  const optionCount = OPTION_COUNTS[settings.difficulty];

  if (settings.mode === "note") {
    const tonality = getEarTonality(settings.tonality);
    const pool = localizeNoteTargets(
      getEarNoteTargets(settings.includeAccidentals),
      tonality,
    );
    const target = pool.find((item) => item.id === targetId);
    if (!target) {
      throw new Error(`Nota desconocida para el modo de oído: ${targetId}`);
    }
    return {
      kind: "ear-note",
      mode: "note",
      key,
      prompt: "¿Qué nota suena?",
      target,
      notes: [target.midi],
      options: pickOptions(pool, target, optionCount, rng),
      correctAnswerId: target.id,
      correctLabel: target.label,
    };
  }

  const pool = getEarIntervals(settings.difficulty);
  const interval = pool.find((item) => item.id === targetId);
  if (!interval) {
    throw new Error(`Intervalo desconocido para el modo de oído: ${targetId}`);
  }
  const rootMidi = REFERENCE_MIDI + Math.min(4, Math.floor(rng() * 5));
  return {
    kind: "ear-interval",
    mode: "interval",
    key,
    prompt: "¿Qué intervalo suena?",
    interval,
    notes: [rootMidi, rootMidi + interval.semitones],
    options: pickOptions(pool, interval, optionCount, rng),
    correctAnswerId: interval.id,
    correctLabel: interval.label,
  };
}
