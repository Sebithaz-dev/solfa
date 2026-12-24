import type { ExerciseRule } from "../exercises/types";

export const LEVEL_IDS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
] as const;

export type LevelId = (typeof LEVEL_IDS)[number];

export interface LevelDefinition {
  readonly id: LevelId;
  readonly number: number;
  readonly title: string;
  readonly summary: string;
  readonly explanation: string;
  readonly questionCount: number;
  readonly passThreshold: number;
  readonly rule: ExerciseRule;
}

export const LEVELS: readonly LevelDefinition[] = [
  {
    id: "1",
    number: 1,
    title: "El pentagrama",
    summary: "Aprende a distinguir líneas y espacios.",
    explanation:
      "El pentagrama tiene cinco líneas y cuatro espacios que se cuentan de abajo hacia arriba. Aquí no necesitas saber todavía el nombre de las notas: solo reconocer si la nota está en una línea o en un espacio y cuál es su número.",
    questionCount: 10,
    passThreshold: 8,
    rule: {
      kind: "staff-location",
      positions: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    },
  },
  {
    id: "2",
    number: 2,
    title: "Primeras notas",
    summary: "Identifica las notas en las posiciones centrales.",
    explanation:
      "Empezamos por cinco posiciones sencillas del centro del pentagrama. Fíjate en si la nota está sobre una línea o entre dos líneas y relaciónala con su nombre.",
    questionCount: 10,
    passThreshold: 8,
    rule: {
      kind: "note-name",
      positions: [2, 3, 4, 5, 6],
      includeAccidentals: false,
      optionCount: 3,
    },
  },
  {
    id: "3",
    number: 3,
    title: "Toda la clave",
    summary: "Lee todas las notas naturales dentro del pentagrama.",
    explanation:
      "Ahora practicarás con las nueve posiciones del pentagrama, desde la primera línea hasta la quinta. Todavía sin líneas adicionales ni alteraciones.",
    questionCount: 10,
    passThreshold: 8,
    rule: {
      kind: "note-name",
      positions: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      includeAccidentals: false,
      optionCount: 4,
    },
  },
  {
    id: "4",
    number: 4,
    title: "Más allá del pentagrama",
    summary: "Incorpora las primeras notas con línea adicional.",
    explanation:
      "Algunas notas quedan fuera del pentagrama y necesitan una línea adicional para indicar su altura. Aquí aparecen hasta la primera línea adicional por arriba y por abajo, además de las posiciones del pentagrama.",
    questionCount: 10,
    passThreshold: 8,
    rule: {
      kind: "note-name",
      positions: [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      includeAccidentals: false,
      optionCount: 4,
    },
  },
  {
    id: "5",
    number: 5,
    title: "Líneas adicionales",
    summary: "Practica notas que necesitan una o dos líneas adicionales.",
    explanation:
      "Las líneas adicionales son pequeñas prolongaciones de las líneas del pentagrama. En este nivel todas las notas están fuera de él y necesitan una o dos líneas adicionales, hacia arriba o hacia abajo.",
    questionCount: 10,
    passThreshold: 8,
    rule: {
      kind: "note-name",
      positions: [-4, -3, -2, 10, 11, 12],
      includeAccidentals: false,
      optionCount: 4,
    },
  },
  {
    id: "6",
    number: 6,
    title: "Lectura combinada",
    summary: "Mezcla notas dentro y fuera del pentagrama.",
    explanation:
      "Volvemos a mezclar todas las posiciones anteriores: dentro del pentagrama, en los espacios exteriores y sobre líneas adicionales. El objetivo es leer sin esperar a que la nota esté siempre en el mismo sitio.",
    questionCount: 10,
    passThreshold: 8,
    rule: {
      kind: "note-name",
      positions: [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      includeAccidentals: false,
      optionCount: 5,
    },
  },
  {
    id: "7",
    number: 7,
    title: "Sostenidos y bemoles",
    summary: "Aprende a leer alteraciones accidentales.",
    explanation:
      "Un sostenido (♯) sube medio tono la nota y un bemol (♭) la baja. El símbolo se coloca a la izquierda de la nota, pero la nota sigue ocupando la misma línea o espacio. No hay armadura: cada alteración afecta solo a la nota señalada.",
    questionCount: 10,
    passThreshold: 8,
    rule: {
      kind: "note-name",
      positions: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      includeAccidentals: true,
      optionCount: 4,
    },
  },
  {
    id: "8",
    number: 8,
    title: "Lectura completa",
    summary: "Combina líneas adicionales y alteraciones.",
    explanation:
      "El reto final reúne todo lo aprendido: notas en cualquier posición, líneas adicionales y alteraciones ocasionales. Tómatelo como una práctica más: puedes repetirlo tantas veces como quieras.",
    questionCount: 10,
    passThreshold: 8,
    rule: {
      kind: "note-name",
      positions: [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      includeAccidentals: true,
      optionCount: 6,
    },
  },
];

export const TOTAL_LEVELS = LEVELS.length;

export function isLevelId(value: unknown): value is LevelId {
  return (
    typeof value === "string" &&
    (LEVEL_IDS as readonly string[]).includes(value)
  );
}

export function getLevel(id: string): LevelDefinition | undefined {
  return LEVELS.find((level) => level.id === id);
}

export function getNextLevel(id: LevelId): LevelDefinition | null {
  const index = LEVELS.findIndex((level) => level.id === id);
  return index >= 0 && index < LEVELS.length - 1 ? LEVELS[index + 1] : null;
}

export function formatLevelOrdinal(level: LevelDefinition): string {
  return `Nivel ${level.number} de ${TOTAL_LEVELS}`;
}
