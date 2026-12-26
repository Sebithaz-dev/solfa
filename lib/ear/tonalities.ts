export type TonalityMode = "major" | "minor";
export type TonalitySpelling = "sharp" | "flat";

export interface EarTonality {
  readonly id: string;
  readonly mode: TonalityMode;
  readonly tonicPc: number;
  /** Nombre de la tónica tal como se muestra en la referencia. */
  readonly tonicLabel: string;
  /** Nombre completo de la tonalidad, p. ej. «Sol mayor». */
  readonly label: string;
  /** Armadura en notación abreviada, p. ej. «1♯» o «Sin alteraciones». */
  readonly signatureLabel: string;
  /** Grafía de las notas alteradas: sostenidos o bemoles. */
  readonly spelling: TonalitySpelling;
}

/**
 * Las 24 tonalidades del círculo de quintas: 12 mayores y sus 12 menores
 * relativas, ordenadas por número de alteraciones alrededor del círculo.
 * En el punto de seis alteraciones se muestran juntas las dos grafías
 * enarmónicas (Fa♯/Sol♭ mayor y Re♯/Mi♭ menor).
 */
const TONALITY_DEFINITIONS = [
  {
    id: "C-major",
    mode: "major",
    tonicPc: 0,
    tonicLabel: "Do",
    label: "Do mayor",
    signatureLabel: "Sin alteraciones",
    spelling: "sharp",
  },
  {
    id: "A-minor",
    mode: "minor",
    tonicPc: 9,
    tonicLabel: "La",
    label: "La menor",
    signatureLabel: "Sin alteraciones",
    spelling: "sharp",
  },
  {
    id: "G-major",
    mode: "major",
    tonicPc: 7,
    tonicLabel: "Sol",
    label: "Sol mayor",
    signatureLabel: "1♯",
    spelling: "sharp",
  },
  {
    id: "E-minor",
    mode: "minor",
    tonicPc: 4,
    tonicLabel: "Mi",
    label: "Mi menor",
    signatureLabel: "1♯",
    spelling: "sharp",
  },
  {
    id: "D-major",
    mode: "major",
    tonicPc: 2,
    tonicLabel: "Re",
    label: "Re mayor",
    signatureLabel: "2♯",
    spelling: "sharp",
  },
  {
    id: "B-minor",
    mode: "minor",
    tonicPc: 11,
    tonicLabel: "Si",
    label: "Si menor",
    signatureLabel: "2♯",
    spelling: "sharp",
  },
  {
    id: "A-major",
    mode: "major",
    tonicPc: 9,
    tonicLabel: "La",
    label: "La mayor",
    signatureLabel: "3♯",
    spelling: "sharp",
  },
  {
    id: "F#-minor",
    mode: "minor",
    tonicPc: 6,
    tonicLabel: "Fa♯",
    label: "Fa♯ menor",
    signatureLabel: "3♯",
    spelling: "sharp",
  },
  {
    id: "E-major",
    mode: "major",
    tonicPc: 4,
    tonicLabel: "Mi",
    label: "Mi mayor",
    signatureLabel: "4♯",
    spelling: "sharp",
  },
  {
    id: "C#-minor",
    mode: "minor",
    tonicPc: 1,
    tonicLabel: "Do♯",
    label: "Do♯ menor",
    signatureLabel: "4♯",
    spelling: "sharp",
  },
  {
    id: "B-major",
    mode: "major",
    tonicPc: 11,
    tonicLabel: "Si",
    label: "Si mayor",
    signatureLabel: "5♯",
    spelling: "sharp",
  },
  {
    id: "G#-minor",
    mode: "minor",
    tonicPc: 8,
    tonicLabel: "Sol♯",
    label: "Sol♯ menor",
    signatureLabel: "5♯",
    spelling: "sharp",
  },
  {
    id: "F#-major",
    mode: "major",
    tonicPc: 6,
    tonicLabel: "Fa♯",
    label: "Fa♯ / Sol♭ mayor",
    signatureLabel: "6♯ / 6♭",
    spelling: "sharp",
  },
  {
    id: "D#-minor",
    mode: "minor",
    tonicPc: 3,
    tonicLabel: "Re♯",
    label: "Re♯ / Mi♭ menor",
    signatureLabel: "6♯ / 6♭",
    spelling: "sharp",
  },
  {
    id: "Db-major",
    mode: "major",
    tonicPc: 1,
    tonicLabel: "Re♭",
    label: "Re♭ mayor",
    signatureLabel: "5♭",
    spelling: "flat",
  },
  {
    id: "Bb-minor",
    mode: "minor",
    tonicPc: 10,
    tonicLabel: "Si♭",
    label: "Si♭ menor",
    signatureLabel: "5♭",
    spelling: "flat",
  },
  {
    id: "Ab-major",
    mode: "major",
    tonicPc: 8,
    tonicLabel: "La♭",
    label: "La♭ mayor",
    signatureLabel: "4♭",
    spelling: "flat",
  },
  {
    id: "F-minor",
    mode: "minor",
    tonicPc: 5,
    tonicLabel: "Fa",
    label: "Fa menor",
    signatureLabel: "4♭",
    spelling: "flat",
  },
  {
    id: "Eb-major",
    mode: "major",
    tonicPc: 3,
    tonicLabel: "Mi♭",
    label: "Mi♭ mayor",
    signatureLabel: "3♭",
    spelling: "flat",
  },
  {
    id: "C-minor",
    mode: "minor",
    tonicPc: 0,
    tonicLabel: "Do",
    label: "Do menor",
    signatureLabel: "3♭",
    spelling: "flat",
  },
  {
    id: "Bb-major",
    mode: "major",
    tonicPc: 10,
    tonicLabel: "Si♭",
    label: "Si♭ mayor",
    signatureLabel: "2♭",
    spelling: "flat",
  },
  {
    id: "G-minor",
    mode: "minor",
    tonicPc: 7,
    tonicLabel: "Sol",
    label: "Sol menor",
    signatureLabel: "2♭",
    spelling: "flat",
  },
  {
    id: "F-major",
    mode: "major",
    tonicPc: 5,
    tonicLabel: "Fa",
    label: "Fa mayor",
    signatureLabel: "1♭",
    spelling: "flat",
  },
  {
    id: "D-minor",
    mode: "minor",
    tonicPc: 2,
    tonicLabel: "Re",
    label: "Re menor",
    signatureLabel: "1♭",
    spelling: "flat",
  },
] as const satisfies readonly EarTonality[];

export type EarTonalityId = (typeof TONALITY_DEFINITIONS)[number]["id"];

export const EAR_TONALITIES: readonly EarTonality[] = TONALITY_DEFINITIONS;

export const DEFAULT_EAR_TONALITY_ID: EarTonalityId = "C-major";

const TONALITIES_BY_ID = new Map<string, EarTonality>(
  EAR_TONALITIES.map((tonality) => [tonality.id, tonality]),
);

export function isEarTonalityId(value: unknown): value is EarTonalityId {
  return typeof value === "string" && TONALITIES_BY_ID.has(value);
}

export function getEarTonality(id: string): EarTonality {
  return (
    TONALITIES_BY_ID.get(id) ??
    (TONALITIES_BY_ID.get(DEFAULT_EAR_TONALITY_ID) as EarTonality)
  );
}

export function getTonalitiesByMode(
  mode: TonalityMode,
): readonly EarTonality[] {
  return EAR_TONALITIES.filter((tonality) => tonality.mode === mode);
}

/** Devuelve la tonalidad relativa (misma armadura, distinto modo). */
export function getRelativeTonality(tonality: EarTonality): EarTonality {
  const targetMode: TonalityMode =
    tonality.mode === "major" ? "minor" : "major";
  const targetPc =
    tonality.mode === "major"
      ? (tonality.tonicPc + 9) % 12
      : (tonality.tonicPc + 3) % 12;
  return (
    EAR_TONALITIES.find(
      (item) => item.mode === targetMode && item.tonicPc === targetPc,
    ) ?? getEarTonality(DEFAULT_EAR_TONALITY_ID)
  );
}

const SHARP_NOTE_LABELS = [
  "Do",
  "Do♯",
  "Re",
  "Re♯",
  "Mi",
  "Fa",
  "Fa♯",
  "Sol",
  "Sol♯",
  "La",
  "La♯",
  "Si",
] as const;

const FLAT_NOTE_LABELS = [
  "Do",
  "Re♭",
  "Re",
  "Mi♭",
  "Mi",
  "Fa",
  "Sol♭",
  "Sol",
  "La♭",
  "La",
  "Si♭",
  "Si",
] as const;

/** Nombre de una clase de altura según la grafía de la tonalidad. */
export function getNoteLabelForSpelling(
  pitchClass: number,
  spelling: TonalitySpelling,
): string {
  const index = ((pitchClass % 12) + 12) % 12;
  return spelling === "flat"
    ? FLAT_NOTE_LABELS[index]
    : SHARP_NOTE_LABELS[index];
}

/**
 * Altura de la tónica de referencia, en la misma octava que las notas del
 * ejercicio (Do4 = 60). Así la tónica suena exactamente igual cuando es la
 * nota objetivo.
 */
export function getTonalityReferenceMidi(id: string): number {
  return 60 + getEarTonality(id).tonicPc;
}
