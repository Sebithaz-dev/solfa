export type TonalityMode = "major" | "minor";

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
  },
  {
    id: "A-minor",
    mode: "minor",
    tonicPc: 9,
    tonicLabel: "La",
    label: "La menor",
    signatureLabel: "Sin alteraciones",
  },
  {
    id: "G-major",
    mode: "major",
    tonicPc: 7,
    tonicLabel: "Sol",
    label: "Sol mayor",
    signatureLabel: "1♯",
  },
  {
    id: "E-minor",
    mode: "minor",
    tonicPc: 4,
    tonicLabel: "Mi",
    label: "Mi menor",
    signatureLabel: "1♯",
  },
  {
    id: "D-major",
    mode: "major",
    tonicPc: 2,
    tonicLabel: "Re",
    label: "Re mayor",
    signatureLabel: "2♯",
  },
  {
    id: "B-minor",
    mode: "minor",
    tonicPc: 11,
    tonicLabel: "Si",
    label: "Si menor",
    signatureLabel: "2♯",
  },
  {
    id: "A-major",
    mode: "major",
    tonicPc: 9,
    tonicLabel: "La",
    label: "La mayor",
    signatureLabel: "3♯",
  },
  {
    id: "F#-minor",
    mode: "minor",
    tonicPc: 6,
    tonicLabel: "Fa♯",
    label: "Fa♯ menor",
    signatureLabel: "3♯",
  },
  {
    id: "E-major",
    mode: "major",
    tonicPc: 4,
    tonicLabel: "Mi",
    label: "Mi mayor",
    signatureLabel: "4♯",
  },
  {
    id: "C#-minor",
    mode: "minor",
    tonicPc: 1,
    tonicLabel: "Do♯",
    label: "Do♯ menor",
    signatureLabel: "4♯",
  },
  {
    id: "B-major",
    mode: "major",
    tonicPc: 11,
    tonicLabel: "Si",
    label: "Si mayor",
    signatureLabel: "5♯",
  },
  {
    id: "G#-minor",
    mode: "minor",
    tonicPc: 8,
    tonicLabel: "Sol♯",
    label: "Sol♯ menor",
    signatureLabel: "5♯",
  },
  {
    id: "F#-major",
    mode: "major",
    tonicPc: 6,
    tonicLabel: "Fa♯",
    label: "Fa♯ / Sol♭ mayor",
    signatureLabel: "6♯ / 6♭",
  },
  {
    id: "D#-minor",
    mode: "minor",
    tonicPc: 3,
    tonicLabel: "Re♯",
    label: "Re♯ / Mi♭ menor",
    signatureLabel: "6♯ / 6♭",
  },
  {
    id: "Db-major",
    mode: "major",
    tonicPc: 1,
    tonicLabel: "Re♭",
    label: "Re♭ mayor",
    signatureLabel: "5♭",
  },
  {
    id: "Bb-minor",
    mode: "minor",
    tonicPc: 10,
    tonicLabel: "Si♭",
    label: "Si♭ menor",
    signatureLabel: "5♭",
  },
  {
    id: "Ab-major",
    mode: "major",
    tonicPc: 8,
    tonicLabel: "La♭",
    label: "La♭ mayor",
    signatureLabel: "4♭",
  },
  {
    id: "F-minor",
    mode: "minor",
    tonicPc: 5,
    tonicLabel: "Fa",
    label: "Fa menor",
    signatureLabel: "4♭",
  },
  {
    id: "Eb-major",
    mode: "major",
    tonicPc: 3,
    tonicLabel: "Mi♭",
    label: "Mi♭ mayor",
    signatureLabel: "3♭",
  },
  {
    id: "C-minor",
    mode: "minor",
    tonicPc: 0,
    tonicLabel: "Do",
    label: "Do menor",
    signatureLabel: "3♭",
  },
  {
    id: "Bb-major",
    mode: "major",
    tonicPc: 10,
    tonicLabel: "Si♭",
    label: "Si♭ mayor",
    signatureLabel: "2♭",
  },
  {
    id: "G-minor",
    mode: "minor",
    tonicPc: 7,
    tonicLabel: "Sol",
    label: "Sol menor",
    signatureLabel: "2♭",
  },
  {
    id: "F-major",
    mode: "major",
    tonicPc: 5,
    tonicLabel: "Fa",
    label: "Fa mayor",
    signatureLabel: "1♭",
  },
  {
    id: "D-minor",
    mode: "minor",
    tonicPc: 2,
    tonicLabel: "Re",
    label: "Re menor",
    signatureLabel: "1♭",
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

const LETTER_NAMES = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"] as const;
const LETTER_PITCH_CLASSES = [0, 2, 4, 5, 7, 9, 11] as const;
const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11] as const;
const MINOR_INTERVALS = [0, 2, 3, 5, 7, 8, 10] as const;

export interface EarScaleNote {
  /** Clase de altura (0 = Do, 1 = Do♯/Re♭, ...). */
  readonly pitchClass: number;
  /** Nombre correcto dentro de la escala, con su alteración si la lleva. */
  readonly label: string;
  /** Grado de la escala, de 0 (tónica) a 6. */
  readonly degree: number;
}

function getTonicLetter(tonicLabel: string): number {
  const letter = LETTER_NAMES.findIndex((name) =>
    tonicLabel.startsWith(name),
  );
  if (letter < 0) {
    throw new Error(`Tónica desconocida: ${tonicLabel}`);
  }
  return letter;
}

function getAccidentalOffset(
  targetPitchClass: number,
  naturalPitchClass: number,
): number {
  const offset = (targetPitchClass - naturalPitchClass + 12) % 12;
  return offset > 6 ? offset - 12 : offset;
}

/**
 * Escala diatónica de la tonalidad: mayor o menor natural. Cada grado usa su
 * letra correspondiente, de modo que Re mayor da Re Mi Fa♯ Sol La Si Do♯ y
 * Fa♯ mayor da Fa♯ Sol♯ La♯ Si Do♯ Re♯ Mi♯.
 */
export function getEarScale(tonality: EarTonality): readonly EarScaleNote[] {
  const tonicLetter = getTonicLetter(tonality.tonicLabel);
  const intervals =
    tonality.mode === "major" ? MAJOR_INTERVALS : MINOR_INTERVALS;

  return intervals.map((interval, degree) => {
    const letter = (tonicLetter + degree) % 7;
    const pitchClass = (tonality.tonicPc + interval) % 12;
    const accidental = getAccidentalOffset(
      pitchClass,
      LETTER_PITCH_CLASSES[letter],
    );
    const suffix =
      accidental > 0
        ? "♯".repeat(accidental)
        : accidental < 0
          ? "♭".repeat(-accidental)
          : "";
    return {
      pitchClass,
      label: `${LETTER_NAMES[letter]}${suffix}`,
      degree,
    };
  });
}

/**
 * Altura de la tónica de referencia, en la misma octava que las notas del
 * ejercicio (Do4 = 60). Así la tónica suena exactamente igual cuando es la
 * nota objetivo.
 */
export function getTonalityReferenceMidi(id: string): number {
  return 60 + getEarTonality(id).tonicPc;
}
