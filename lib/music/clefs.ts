import { makePitch } from "./pitch";
import type { ClefFamilyId, ClefId, Pitch } from "./types";

export interface ClefDefinition {
  readonly id: ClefId;
  readonly familyId: ClefFamilyId;
  readonly familyLabel: string;
  readonly positionLabel: string;
  /** Nombre completo para títulos y etiquetas accesibles. */
  readonly displayName: string;
  /** Nombre corto para badges y resúmenes. */
  readonly shortName: string;
  /** Nota natural que ocupa la primera línea (inferior) del pentagrama. */
  readonly bottomLine: Pitch;
}

export interface ClefFamilyDefinition {
  readonly id: ClefFamilyId;
  readonly label: string;
  readonly detail: string;
  readonly defaultClef: ClefId;
  readonly clefs: readonly ClefId[];
}

export const CLEF_IDS: readonly ClefId[] = ["treble", "alto", "tenor", "bass"];

export const CLEFS: Readonly<Record<ClefId, ClefDefinition>> = {
  treble: {
    id: "treble",
    familyId: "G",
    familyLabel: "Clave de Sol",
    positionLabel: "2.ª línea",
    displayName: "Clave de Sol",
    shortName: "Sol",
    bottomLine: makePitch("E", 4),
  },
  alto: {
    id: "alto",
    familyId: "C",
    familyLabel: "Clave de Do",
    positionLabel: "3.ª línea",
    displayName: "Clave de Do (alto)",
    shortName: "Do alto",
    bottomLine: makePitch("F", 3),
  },
  tenor: {
    id: "tenor",
    familyId: "C",
    familyLabel: "Clave de Do",
    positionLabel: "4.ª línea",
    displayName: "Clave de Do (tenor)",
    shortName: "Do tenor",
    bottomLine: makePitch("D", 3),
  },
  bass: {
    id: "bass",
    familyId: "F",
    familyLabel: "Clave de Fa",
    positionLabel: "4.ª línea",
    displayName: "Clave de Fa",
    shortName: "Fa",
    bottomLine: makePitch("G", 2),
  },
};

export const CLEF_FAMILIES: readonly ClefFamilyDefinition[] = [
  {
    id: "G",
    label: "Clave de Sol",
    detail: "2.ª línea",
    defaultClef: "treble",
    clefs: ["treble"],
  },
  {
    id: "C",
    label: "Clave de Do",
    detail: "Alto o tenor",
    defaultClef: "alto",
    clefs: ["alto", "tenor"],
  },
  {
    id: "F",
    label: "Clave de Fa",
    detail: "4.ª línea",
    defaultClef: "bass",
    clefs: ["bass"],
  },
];

export function isClefId(value: unknown): value is ClefId {
  return typeof value === "string" && (CLEF_IDS as readonly string[]).includes(value);
}

export function getClef(clef: ClefId): ClefDefinition {
  return CLEFS[clef];
}

export function getClefFamily(clef: ClefId): ClefFamilyDefinition {
  const family = CLEF_FAMILIES.find((item) => item.id === CLEFS[clef].familyId);
  if (!family) throw new Error(`Familia de clave desconocida para ${clef}`);
  return family;
}
