/**
 * Dominio de figuras rítmicas y compases de SolFa.
 *
 * Las duraciones se miden en «ticks» con la negra = 4 ticks (resolución de
 * semicorchea). Así los patrones y las sumas de compás son siempre exactos.
 */

export const FIGURE_IDS = [
  "whole",
  "dotted-half",
  "half",
  "dotted-quarter",
  "quarter",
  "eighth",
  "sixteenth",
  "whole-rest",
  "half-rest",
  "quarter-rest",
  "eighth-rest",
] as const;

export type FigureId = (typeof FIGURE_IDS)[number];

export interface RhythmFigure {
  readonly id: FigureId;
  /** Nombre en singular, tal y como se muestra en la interfaz. */
  readonly name: string;
  /** Versión corta para listas y opciones compactas. */
  readonly shortName: string;
  /** Duración en ticks (negra = 4). */
  readonly ticks: number;
  readonly isRest: boolean;
  readonly dotted: boolean;
  /** Duración para VexFlow sin el puntillo: w, h, q, 8 o 16. */
  readonly vexDuration: "w" | "h" | "q" | "8" | "16";
  readonly vexDots: 0 | 1;
  readonly description: string;
}

export const FIGURES: readonly RhythmFigure[] = [
  {
    id: "whole",
    name: "Redonda",
    shortName: "redonda",
    ticks: 16,
    isRest: false,
    dotted: false,
    vexDuration: "w",
    vexDots: 0,
    description:
      "Es la figura con forma de óvalo sin plica. Dura cuatro pulsos de negra.",
  },
  {
    id: "dotted-half",
    name: "Blanca con puntillo",
    shortName: "blanca con puntillo",
    ticks: 12,
    isRest: false,
    dotted: true,
    vexDuration: "h",
    vexDots: 1,
    description:
      "El puntillo añade la mitad de la duración de la figura: dos pulsos de blanca más uno, en total tres.",
  },
  {
    id: "half",
    name: "Blanca",
    shortName: "blanca",
    ticks: 8,
    isRest: false,
    dotted: false,
    vexDuration: "h",
    vexDots: 0,
    description:
      "Tiene la cabeza blanca y una plica. Dura dos pulsos de negra.",
  },
  {
    id: "dotted-quarter",
    name: "Negra con puntillo",
    shortName: "negra con puntillo",
    ticks: 6,
    isRest: false,
    dotted: true,
    vexDuration: "q",
    vexDots: 1,
    description:
      "Una negra (un pulso) más la mitad de su valor (medio pulso): en total, un pulso y medio.",
  },
  {
    id: "quarter",
    name: "Negra",
    shortName: "negra",
    ticks: 4,
    isRest: false,
    dotted: false,
    vexDuration: "q",
    vexDots: 0,
    description:
      "Tiene la cabeza rellena y una plica. Es la figura que sirve de referencia: dura un pulso.",
  },
  {
    id: "eighth",
    name: "Corchea",
    shortName: "corchea",
    ticks: 2,
    isRest: false,
    dotted: false,
    vexDuration: "8",
    vexDots: 0,
    description:
      "La cabeza rellena lleva un gancho o se une con una barra. Dura medio pulso.",
  },
  {
    id: "sixteenth",
    name: "Semicorchea",
    shortName: "semicorchea",
    ticks: 1,
    isRest: false,
    dotted: false,
    vexDuration: "16",
    vexDots: 0,
    description:
      "Lleva dos ganchos o dos barras. Dura un cuarto de pulso.",
  },
  {
    id: "whole-rest",
    name: "Silencio de redonda",
    shortName: "silencio de redonda",
    ticks: 16,
    isRest: true,
    dotted: false,
    vexDuration: "w",
    vexDots: 0,
    description:
      "Es un rectángulo colgado de la cuarta línea. Dura cuatro pulsos de silencio.",
  },
  {
    id: "half-rest",
    name: "Silencio de blanca",
    shortName: "silencio de blanca",
    ticks: 8,
    isRest: true,
    dotted: false,
    vexDuration: "h",
    vexDots: 0,
    description:
      "Es un rectángulo apoyado sobre la tercera línea. Dura dos pulsos de silencio.",
  },
  {
    id: "quarter-rest",
    name: "Silencio de negra",
    shortName: "silencio de negra",
    ticks: 4,
    isRest: true,
    dotted: false,
    vexDuration: "q",
    vexDots: 0,
    description:
      "Tiene forma parecida a una ese inclinada. Dura un pulso de silencio.",
  },
  {
    id: "eighth-rest",
    name: "Silencio de corchea",
    shortName: "silencio de corchea",
    ticks: 2,
    isRest: true,
    dotted: false,
    vexDuration: "8",
    vexDots: 0,
    description:
      "Lleva un gancho como la corchea y dura medio pulso de silencio.",
  },
];

const FIGURES_BY_ID: Readonly<Record<FigureId, RhythmFigure>> = Object.fromEntries(
  FIGURES.map((figure) => [figure.id, figure]),
) as Record<FigureId, RhythmFigure>;

export function isFigureId(value: unknown): value is FigureId {
  return (
    typeof value === "string" &&
    (FIGURE_IDS as readonly string[]).includes(value)
  );
}

export function getFigure(id: FigureId): RhythmFigure {
  return FIGURES_BY_ID[id];
}

/** Duración en ticks (negra = 4) de una figura. */
export function figureTicks(id: FigureId): number {
  return FIGURES_BY_ID[id].ticks;
}

/** Duración en ticks del patrón completo. */
export function totalTicks(figures: readonly FigureId[]): number {
  return figures.reduce((sum, id) => sum + figureTicks(id), 0);
}

/** Convierte pulsos (negra = 1) a ticks. */
export function pulsesToTicks(pulses: number): number {
  return Math.round(pulses * 4);
}

/** Convierte ticks a pulsos (negra = 1). */
export function ticksToPulses(ticks: number): number {
  return ticks / 4;
}

/** Etiqueta legible de una duración en ticks («1 pulso», «½ pulso»...). */
export function formatDurationLabel(ticks: number): string {
  if (ticks === 16) return "4 pulsos";
  if (ticks === 12) return "3 pulsos";
  if (ticks === 8) return "2 pulsos";
  if (ticks === 6) return "1½ pulsos";
  if (ticks === 4) return "1 pulso";
  if (ticks === 2) return "½ pulso";
  if (ticks === 1) return "¼ de pulso";
  const pulses = ticks / 4;
  return `${Number.isInteger(pulses) ? pulses : pulses.toFixed(2)} pulsos`;
}

export const TIME_SIGNATURE_IDS = ["2/4", "3/4", "4/4", "6/8"] as const;

export type TimeSignatureId = (typeof TIME_SIGNATURE_IDS)[number];

export interface TimeSignatureInfo {
  readonly id: TimeSignatureId;
  readonly numerator: number;
  readonly denominator: number;
  /** Duración del compás en ticks (negra = 4). */
  readonly measureTicks: number;
  /** Duración de cada pulso del metrónomo en ticks. */
  readonly beatTicks: number;
  /** Nombre del tipo de pulso. */
  readonly pulseName: string;
  readonly description: string;
  /** Acentos del metrónomo dentro del compás (índices de pulso). */
  readonly accents: readonly number[];
}

export const TIME_SIGNATURES: readonly TimeSignatureInfo[] = [
  {
    id: "2/4",
    numerator: 2,
    denominator: 4,
    measureTicks: 8,
    beatTicks: 4,
    pulseName: "negra",
    description: "Dos pulsos de negra por compás.",
    accents: [0],
  },
  {
    id: "3/4",
    numerator: 3,
    denominator: 4,
    measureTicks: 12,
    beatTicks: 4,
    pulseName: "negra",
    description: "Tres pulsos de negra por compás.",
    accents: [0],
  },
  {
    id: "4/4",
    numerator: 4,
    denominator: 4,
    measureTicks: 16,
    beatTicks: 4,
    pulseName: "negra",
    description: "Cuatro pulsos de negra por compás.",
    accents: [0],
  },
  {
    id: "6/8",
    numerator: 6,
    denominator: 8,
    measureTicks: 12,
    beatTicks: 2,
    pulseName: "corchea",
    description:
      "Seis corcheas por compás, agrupadas habitualmente en dos tiempos de tres corcheas.",
    accents: [0, 3],
  },
];

const TIME_SIGNATURES_BY_ID: Readonly<
  Record<TimeSignatureId, TimeSignatureInfo>
> = Object.fromEntries(
  TIME_SIGNATURES.map((meter) => [meter.id, meter]),
) as Record<TimeSignatureId, TimeSignatureInfo>;

export function isTimeSignatureId(value: unknown): value is TimeSignatureId {
  return (
    typeof value === "string" &&
    (TIME_SIGNATURE_IDS as readonly string[]).includes(value)
  );
}

export function getTimeSignature(id: TimeSignatureId): TimeSignatureInfo {
  return TIME_SIGNATURES_BY_ID[id];
}

/** Segundos por tick a un tempo dado (BPM del pulso indicado por el compás). */
export function secondsPerTick(
  bpm: number,
  timeSignature: TimeSignatureId,
): number {
  const meter = getTimeSignature(timeSignature);
  const safeBpm = Number.isFinite(bpm) && bpm > 0 ? bpm : 80;
  const beatSeconds = 60 / safeBpm;
  return beatSeconds / meter.beatTicks;
}

export function secondsPerPulse(bpm: number): number {
  const safeBpm = Number.isFinite(bpm) && bpm > 0 ? bpm : 80;
  return 60 / safeBpm;
}
