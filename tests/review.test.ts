import { describe, expect, it } from "vitest";
import { createWeightedPicker } from "@/lib/exercises/weightedPicker";
import { createSeededRng } from "@/lib/exercises/rng";
import {
  advanceSession,
  createSession,
  submitAnswer,
  type SessionConfig,
} from "@/lib/exercises/session";
import {
  getPendingReviewEntries,
  getReviewGroupCounts,
  isReviewCandidateKey,
  parseReviewCandidateKey,
  recordReviewResult,
  reviewWeight,
  sanitizeReviewState,
  createEmptyReviewState,
  REVIEW_MASTERY_STREAK,
  REVIEW_QUESTION_COUNT,
} from "@/lib/review/review";
import {
  buildReviewCandidatePool,
  buildReviewSessionConfig,
} from "@/lib/review/session";
import {
  describeReviewEntry,
  sortReviewEntryViews,
} from "@/lib/review/view";
import { parsePersistedState, serializePersistedState, createDefaultState } from "@/lib/storage/schema";
import { DEFAULT_FREE_PRACTICE_SETTINGS, normalizeFreeSettings } from "@/lib/practice/settings";

const G4 = "pitch:G4";
const E4 = "pitch:E4";

function failTwice(state = createEmptyReviewState()) {
  let next = recordReviewResult(state, "treble", G4, false);
  next = recordReviewResult(next, "treble", G4, false);
  return next;
}

describe("libro de fallos del repaso", () => {
  it("registra fallos, suma prioridad y reinicia los aciertos seguidos", () => {
    let state = createEmptyReviewState();
    state = recordReviewResult(state, "treble", G4, false);
    expect(state.treble[G4]).toEqual({ failures: 1, consecutiveCorrect: 0 });

    state = recordReviewResult(state, "treble", G4, true);
    expect(state.treble[G4]).toEqual({ failures: 1, consecutiveCorrect: 1 });

    state = recordReviewResult(state, "treble", G4, false);
    expect(state.treble[G4]).toEqual({ failures: 2, consecutiveCorrect: 0 });
  });

  it("saca una nota del repaso tras dos aciertos consecutivos", () => {
    let state = failTwice();
    state = recordReviewResult(state, "treble", G4, true);
    expect(getPendingReviewEntries(state, "treble")).toHaveLength(1);

    state = recordReviewResult(state, "treble", G4, true);
    expect(REVIEW_MASTERY_STREAK).toBe(2);
    expect(state.treble[G4]).toBeUndefined();
    expect(getPendingReviewEntries(state, "treble")).toHaveLength(0);
  });

  it("no crea entradas al acertar notas que no estaban en el libro", () => {
    const state = createEmptyReviewState();
    expect(recordReviewResult(state, "treble", G4, true)).toBe(state);
    expect(recordReviewResult(state, "treble", "pitch:invalida", false)).toBe(state);
    expect(
      recordReviewResult(state, "clave-rara" as "treble", G4, false),
    ).toBe(state);
  });

  it("aísla los fallos por clave", () => {
    const state = recordReviewResult(
      createEmptyReviewState(),
      "treble",
      G4,
      false,
    );
    expect(getPendingReviewEntries(state, "treble")).toHaveLength(1);
    expect(getPendingReviewEntries(state, "bass")).toHaveLength(0);
    expect(getPendingReviewEntries(state, "alto")).toHaveLength(0);
    expect(getPendingReviewEntries(state, "tenor")).toHaveLength(0);
  });

  it("pondera más las notas con más fallos", () => {
    const one = { failures: 1, consecutiveCorrect: 0 };
    const four = { failures: 4, consecutiveCorrect: 0 };
    expect(reviewWeight(four)).toBeGreaterThan(reviewWeight(one));
  });

  it("sanea entradas corruptas y descarta claves inválidas o ya dominadas", () => {
    const state = sanitizeReviewState({
      treble: {
        [G4]: { failures: 3, consecutiveCorrect: 1 },
        [E4]: { failures: 2, consecutiveCorrect: 2 },
        "pitch:E#4": { failures: 5, consecutiveCorrect: 0 },
        "pitch:C99": { failures: 2, consecutiveCorrect: 0 },
        "pos:1": { failures: 0, consecutiveCorrect: 0 },
        "pos:9": { failures: 2, consecutiveCorrect: 0 },
        "pos:4": { failures: "muchos", consecutiveCorrect: 0 },
        "pitch:A4": "corrupto",
      },
      bass: "corrupto",
      alto: {
        "pos:3": { failures: 2, consecutiveCorrect: 0 },
      },
    });

    expect(state.treble).toEqual({
      [G4]: { failures: 3, consecutiveCorrect: 1 },
    });
    expect(state.alto).toEqual({
      "pos:3": { failures: 2, consecutiveCorrect: 0 },
    });
    expect(state.tenor).toEqual({});
    expect(sanitizeReviewState(null)).toEqual(createEmptyReviewState());
  });

  it("valida y parsea las claves de candidato", () => {
    expect(parseReviewCandidateKey(G4)).toEqual({
      kind: "note-name",
      pitch: { step: "G", octave: 4, accidental: 0 },
    });
    expect(parseReviewCandidateKey("pitch:F#4")).toEqual({
      kind: "note-name",
      pitch: { step: "F", octave: 4, accidental: 1 },
    });
    expect(parseReviewCandidateKey("pos:4")).toEqual({
      kind: "staff-location",
      position: 4,
    });
    for (const invalid of [
      "pitch:E#4",
      "pitch:C04",
      "pitch:H4",
      "pos:9",
      "pos:-1",
      "pos:01",
      "otra:C4",
    ]) {
      expect(isReviewCandidateKey(invalid), invalid).toBe(false);
    }
  });
});

describe("presentación y sesión de repaso", () => {
  const settings = normalizeFreeSettings({
    ...DEFAULT_FREE_PRACTICE_SETTINGS,
    includeAccidentals: true,
    difficulty: "easy",
  });

  it("describe notas y posiciones con su nombre, lugar y fallos", () => {
    const review = failTwice(
      recordReviewResult(createEmptyReviewState(), "treble", "pos:0", false),
    );
    const pending = getPendingReviewEntries(review, "treble");
    const views = pending.map((entry) => describeReviewEntry("treble", entry));
    const sorted = sortReviewEntryViews(views);

    expect(sorted[0]).toMatchObject({
      title: "Línea 1",
      position: 0,
      failures: 1,
    });
    expect(sorted[0].description).toContain("1.ª línea");
    expect(sorted[1]).toMatchObject({
      title: "Sol (G4)",
      position: 2,
      failures: 2,
    });
    expect(sorted[1].description).toContain("2.ª línea");

    expect(getReviewGroupCounts(review, "treble")).toEqual({
      notes: 1,
      staffLocations: 1,
      total: 2,
    });
  });

  it("separa los fallos de notas y los de líneas y espacios", () => {
    let review = failTwice();
    review = recordReviewResult(review, "treble", "pos:1", false);
    review = recordReviewResult(review, "treble", "pos:1", false);
    review = recordReviewResult(review, "treble", "pitch:F#4", false);

    const notePool = buildReviewCandidatePool("treble", review, "note-name");
    const staffPool = buildReviewCandidatePool(
      "treble",
      review,
      "staff-location",
    );

    expect(notePool.map((item) => item.candidate.key)).toEqual(
      expect.arrayContaining([G4, "pitch:F#4"]),
    );
    expect(notePool.every((item) => item.candidate.kind === "note-name")).toBe(
      true,
    );
    expect(staffPool).toHaveLength(1);
    expect(staffPool[0].candidate).toMatchObject({
      kind: "staff-location",
      key: "pos:1",
      position: 1,
    });
    expect(staffPool[0].weight).toBeGreaterThan(1);
  });

  it("devuelve null cuando no hay fallos en el grupo pedido", () => {
    const review = failTwice();
    expect(
      buildReviewSessionConfig(
        "treble",
        review,
        settings,
        "staff-location",
      ),
    ).toBeNull();
    expect(
      buildReviewSessionConfig(
        "bass",
        review,
        settings,
        "note-name",
      ),
    ).toBeNull();
  });

  it("construye una sesión de 10 preguntas con las opciones de práctica libre", () => {
    let review = failTwice();
    review = recordReviewResult(review, "treble", "pitch:F#4", false);

    const config = buildReviewSessionConfig(
      "treble",
      review,
      settings,
      "note-name",
    );
    expect(config).not.toBeNull();
    const sessionConfig = config as SessionConfig;

    expect(sessionConfig.totalQuestions).toBe(REVIEW_QUESTION_COUNT);
    expect(sessionConfig.passThreshold).toBeNull();
    expect(sessionConfig.rule).toMatchObject({
      kind: "note-name",
      includeAccidentals: true,
      optionCount: 3,
    });
    expect(sessionConfig.weightedCandidates?.every((item) => item.weight > 0)).toBe(true);
    expect(
      sessionConfig.weightedCandidates?.find(
        (item) => item.candidate.key === G4,
      )?.weight,
    ).toBe(reviewWeight(review.treble[G4]));
    expect(sessionConfig.weightedCandidates).toHaveLength(2);
  });

  it("solo usa notas naturales como opciones si no hay alteraciones pendientes", () => {
    const config = buildReviewSessionConfig(
      "treble",
      failTwice(),
      settings,
      "note-name",
    );
    expect(config?.rule).toMatchObject({
      kind: "note-name",
      includeAccidentals: false,
      optionCount: 3,
    });
  });

  it("genera una sesión ponderada que no sale de la bolsa de fallos", () => {
    let review = failTwice();
    review = recordReviewResult(review, "treble", "pitch:F#4", false);
    const config = buildReviewSessionConfig(
      "treble",
      review,
      settings,
      "note-name",
    )!;

    let state = createSession(config, createSeededRng(123));
    const seen: string[] = [];
    for (let index = 0; index < REVIEW_QUESTION_COUNT; index += 1) {
      expect(["pitch:G4", "pitch:F#4"]).toContain(state.exercise.candidateKey);
      seen.push(state.exercise.candidateKey);
      state = submitAnswer(state, state.exercise.correctAnswerId);
      state = advanceSession(state);
    }

    expect(state.finished).toBe(true);
    expect(state.stats.answered).toBe(REVIEW_QUESTION_COUNT);
    expect(state.passed).toBeNull();
    for (let index = 1; index < seen.length; index += 1) {
      expect(seen[index]).not.toBe(seen[index - 1]);
    }
  });

  it("exige al menos un candidato con peso válido", () => {
    const rng = createSeededRng(1);
    expect(() => createWeightedPicker([], rng, String)).toThrow();
    expect(() =>
      createWeightedPicker(
        [
          { item: "A", weight: 1 },
          { item: "A", weight: 2 },
        ],
        rng,
        (item) => item,
      ),
    ).toThrow();
    expect(() =>
      createWeightedPicker([{ item: "A", weight: 0 }], rng, (item) => item),
    ).toThrow();
  });
});

describe("bolsa ponderada", () => {
  it("favorece los elementos con más peso sin repetir de inmediato", () => {
    const rng = createSeededRng(77);
    const picker = createWeightedPicker(
      [
        { item: "facil", weight: 1 },
        { item: "medio", weight: 4 },
        { item: "dificil", weight: 9 },
      ],
      rng,
      (item) => item,
    );

    const counts: Record<string, number> = {
      facil: 0,
      medio: 0,
      dificil: 0,
    };
    let previous: string | null = null;
    for (let index = 0; index < 1000; index += 1) {
      const next = picker.next();
      counts[next] += 1;
      expect(next).not.toBe(previous);
      previous = next;
    }
    expect(counts.dificil).toBeGreaterThan(counts.medio);
    expect(counts.medio).toBeGreaterThan(counts.facil * 2);
    expect(counts.facil).toBeGreaterThan(0);
  });

  it("evita la repetición inmediata incluso con pesos extremos", () => {
    const rng = createSeededRng(5);
    const picker = createWeightedPicker(
      [
        { item: "A", weight: 1000 },
        { item: "B", weight: 1 },
      ],
      rng,
      (item) => item,
    );
    let previous: string | null = null;
    let alternated = false;
    for (let index = 0; index < 50; index += 1) {
      const next = picker.next();
      expect(next).not.toBe(previous);
      if (previous === "A" && next === "B") alternated = true;
      previous = next;
    }
    expect(alternated).toBe(true);
  });
});

describe("persistencia del libro de fallos", () => {
  it("carga datos anteriores sin review con el libro vacío", () => {
    const state = parsePersistedState(
      JSON.stringify({
        version: 1,
        preferences: createDefaultState().preferences,
        progress: { levels: {} },
        stats: { totalAnswered: 1, totalCorrect: 1, totalIncorrect: 0, bestStreak: 1 },
      }),
    );
    expect(state.review).toEqual(createEmptyReviewState());
  });

  it("sanea el review al cargar y lo conserva en el guardado", () => {
    const state = parsePersistedState(
      JSON.stringify({
        ...createDefaultState(),
        review: {
          treble: {
            [G4]: { failures: 2, consecutiveCorrect: 1 },
            "pos:2": { failures: 2, consecutiveCorrect: 2 },
          },
          bass: {
            [E4]: null,
          },
        },
      }),
    );
    expect(state.review.treble).toEqual({
      [G4]: { failures: 2, consecutiveCorrect: 1 },
    });
    expect(state.review.bass).toEqual({});
    expect(
      parsePersistedState(serializePersistedState(state)).review,
    ).toEqual(state.review);
  });
});
