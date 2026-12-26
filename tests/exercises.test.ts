import { describe, expect, it } from "vitest";
import { createBalancedPicker } from "@/lib/exercises/balancedPicker";
import { buildCandidates } from "@/lib/exercises/candidates";
import { getFeedback } from "@/lib/exercises/feedback";
import { createExercise } from "@/lib/exercises/generator";
import { createSeededRng } from "@/lib/exercises/rng";
import {
  advanceSession,
  createSession,
  finishSession,
  submitAnswer,
  type SessionConfig,
  type SessionState,
} from "@/lib/exercises/session";
import type { NoteNameRule } from "@/lib/exercises/types";
import { LEVELS, getLevel, getNextLevel } from "@/lib/levels/definitions";
import { ALLOWED_ACCIDENTALS, getAnswerKeys } from "@/lib/music/pitch";
import { getLedgerPositions, getStaffPosition } from "@/lib/music/staff";
import {
  buildFreePracticeRule,
  DEFAULT_FREE_PRACTICE_SETTINGS,
  getInstrumentSuggestion,
  normalizeFreeSettings,
} from "@/lib/practice/settings";
import { formatAccuracy } from "@/lib/stats/format";

describe("bolsa aleatoria equilibrada", () => {
  it("recorre todos los candidatos antes de repetir y no repite al cambiar de bolsa", () => {
    const items = ["A", "B", "C", "D", "E"];
    const picker = createBalancedPicker(items, createSeededRng(42), (item) => item);
    expect(picker.size).toBe(5);
    expect(picker.remaining()).toBe(5);

    const sequence: string[] = [];
    for (let index = 0; index < 100; index += 1) {
      sequence.push(picker.next());
    }

    for (let start = 0; start < sequence.length; start += items.length) {
      const block = sequence.slice(start, start + items.length);
      expect(new Set(block).size).toBe(items.length);
    }
    for (let index = 1; index < sequence.length; index += 1) {
      expect(sequence[index]).not.toBe(sequence[index - 1]);
    }
  });

  it("falla con una lista vacía o con claves duplicadas", () => {
    expect(() => createBalancedPicker([], Math.random, String)).toThrow();
    expect(() =>
      createBalancedPicker(["A", "A"], Math.random, (item) => item),
    ).toThrow();
  });
});

describe("candidatos y generación de ejercicios", () => {
  it("genera variantes naturales y alteradas idiomáticas al activar alteraciones", () => {
    const candidates = buildCandidates("treble", {
      kind: "note-name",
      positions: [0, 1, 2],
      includeAccidentals: true,
      optionCount: 4,
    });
    const pitches = candidates.flatMap((candidate) =>
      candidate.kind === "note-name" ? [candidate.pitch] : [],
    );
    expect(pitches.length).toBeGreaterThan(3);
    for (const pitch of pitches) {
      expect(ALLOWED_ACCIDENTALS[pitch.step]).toContain(pitch.accidental);
    }
    const keys = candidates.map((candidate) => candidate.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("sin alteraciones solo genera notas naturales", () => {
    const candidates = buildCandidates("bass", {
      kind: "note-name",
      positions: [0, 1, 2, 3, 4],
      includeAccidentals: false,
      optionCount: 4,
    });
    expect(candidates).toHaveLength(5);
    for (const candidate of candidates) {
      if (candidate.kind === "note-name") expect(candidate.pitch.accidental).toBe(0);
    }
  });

  it("construye opciones únicas, con la correcta incluida y en cantidad válida", () => {
    const rng = createSeededRng(7);
    const rules: NoteNameRule[] = [
      {
        kind: "note-name",
        positions: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        includeAccidentals: false,
        optionCount: 6,
      },
      {
        kind: "note-name",
        positions: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        includeAccidentals: true,
        optionCount: 6,
      },
    ];

    for (const rule of rules) {
      const candidates = buildCandidates("treble", rule);
      const picker = createBalancedPicker(candidates, rng, (item) => item.key);
      for (let index = 0; index < 80; index += 1) {
        const exercise = createExercise("treble", rule, picker.next(), rng, `ex-${index}`);
        expect(exercise.options).toHaveLength(rule.optionCount);
        expect(new Set(exercise.options.map((option) => option.id)).size).toBe(
          rule.optionCount,
        );
        expect(exercise.options.some((option) => option.id === exercise.correctAnswerId)).toBe(
          true,
        );
        expect(exercise.correctAnswerId).toBeTruthy();
        const validKeys = getAnswerKeys(rule.includeAccidentals);
        for (const option of exercise.options) {
          expect(validKeys).toContain(option.id);
        }
      }
    }
  });

  it("los ejercicios de líneas y espacios ofrecen las opciones correctas", () => {
    const rng = createSeededRng(11);
    const rule = { kind: "staff-location" as const, positions: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
    const candidates = buildCandidates("treble", rule);
    const picker = createBalancedPicker(candidates, rng, (item) => item.key);

    for (let index = 0; index < 30; index += 1) {
      const exercise = createExercise("treble", rule, picker.next(), rng, `loc-${index}`);
      if (exercise.position % 2 === 0) {
        expect(exercise.prompt).toBe("¿En qué línea está la nota?");
        expect(exercise.options).toHaveLength(5);
        expect(exercise.correctAnswerId).toBe(`line-${exercise.position / 2 + 1}`);
      } else {
        expect(exercise.prompt).toBe("¿En qué espacio está la nota?");
        expect(exercise.options).toHaveLength(4);
        expect(exercise.correctAnswerId).toBe(`space-${(exercise.position + 1) / 2}`);
      }
      expect(exercise.options.some((option) => option.id === exercise.correctAnswerId)).toBe(
        true,
      );
    }
  });

  it("sitúa cada nota generada en su posición real del pentagrama", () => {
    const rng = createSeededRng(13);
    const rule = LEVELS[7].rule;
    const candidates = buildCandidates("alto", rule);
    const picker = createBalancedPicker(candidates, rng, (item) => item.key);
    for (let index = 0; index < 100; index += 1) {
      const exercise = createExercise("alto", rule, picker.next(), rng, `p-${index}`);
      if (exercise.kind !== "note-name") throw new Error("Se esperaba nota");
      expect(exercise.position).toBe(getStaffPosition("alto", exercise.pitch));
      expect(exercise.options.find((o) => o.id === exercise.correctAnswerId)?.label).toBeTruthy();
    }
  });
});

describe("feedback", () => {
  it("indica siempre la nota correcta cuando se falla", () => {
    const rng = createSeededRng(19);
    const rule: NoteNameRule = {
      kind: "note-name",
      positions: [2],
      includeAccidentals: false,
      optionCount: 3,
    };
    const candidates = buildCandidates("treble", rule);
    const exercise = createExercise("treble", rule, candidates[0], rng, "f-1");
    const wrong = getFeedback(exercise, false);
    expect(wrong.tone).toBe("incorrect");
    expect(wrong.detail).toContain("La nota correcta era Sol");
    expect(wrong.detail).toContain("la 2.ª línea");
    expect(wrong.tip).toBeTruthy();

    const right = getFeedback(exercise, true);
    expect(right.tone).toBe("correct");
    expect(right.detail).toContain("Sol");
  });

  it("en líneas y espacios explica la posición correcta", () => {
    const rng = createSeededRng(23);
    const rule = { kind: "staff-location" as const, positions: [1] };
    const candidates = buildCandidates("treble", rule);
    const exercise = createExercise("treble", rule, candidates[0], rng, "f-2");
    const feedback = getFeedback(exercise, false);
    expect(feedback.detail).toBe("La nota está en el 1.er espacio.");
    expect(feedback.tip).toBeTruthy();
  });
});

describe("sesión, estadísticas y aprobación", () => {
  const rule: NoteNameRule = {
    kind: "note-name",
    positions: [0, 1, 2, 3, 4],
    includeAccidentals: false,
    optionCount: 4,
  };

  function levelConfig(): SessionConfig {
    return { clef: "treble", rule, totalQuestions: 10, passThreshold: 8 };
  }

  function runLevel(correctPattern: readonly boolean[]): SessionState {
    let state = createSession(levelConfig(), createSeededRng(99));
    for (let index = 0; index < correctPattern.length; index += 1) {
      const correct = correctPattern[index];
      const selected = correct
        ? state.exercise.correctAnswerId
        : state.exercise.options.find(
            (option) => option.id !== state.exercise.correctAnswerId,
          )!.id;
      state = submitAnswer(state, selected);
      state = advanceSession(state);
    }
    return state;
  }

  it("actualiza aciertos, errores, porcentaje y rachas", () => {
    let state = createSession(
      { clef: "treble", rule, totalQuestions: null, passThreshold: null },
      createSeededRng(5),
    );

    state = submitAnswer(state, state.exercise.correctAnswerId);
    expect(state.wasCorrect).toBe(true);
    expect(state.stats).toMatchObject({
      answered: 1,
      correct: 1,
      incorrect: 0,
      streak: 1,
      bestStreak: 1,
    });
    state = advanceSession(state);

    state = submitAnswer(state, state.exercise.correctAnswerId);
    state = advanceSession(state);
    expect(state.stats.streak).toBe(2);
    expect(state.stats.bestStreak).toBe(2);

    const wrongId = state.exercise.options.find(
      (option) => option.id !== state.exercise.correctAnswerId,
    )!.id;
    state = submitAnswer(state, wrongId);
    expect(state.wasCorrect).toBe(false);
    expect(state.stats).toMatchObject({
      answered: 3,
      correct: 2,
      incorrect: 1,
      streak: 0,
      bestStreak: 2,
    });
    expect(formatAccuracy(state.stats.correct, state.stats.answered)).toBe("67%");

    // Responder dos veces la misma pregunta no altera las estadísticas.
    const repeated = submitAnswer(state, state.exercise.correctAnswerId);
    expect(repeated).toBe(state);
  });

  it("no permite avanzar sin responder ni modificar una sesión terminada", () => {
    const state = createSession(
      { clef: "treble", rule, totalQuestions: null, passThreshold: null },
      createSeededRng(5),
    );
    expect(advanceSession(state)).toBe(state);
    const answered = submitAnswer(state, state.exercise.correctAnswerId);
    const finished = finishSession(answered);
    expect(finished.finished).toBe(true);
    expect(submitAnswer(finished, finished.exercise.correctAnswerId)).toBe(finished);
    expect(advanceSession(finished)).toBe(finished);
  });

  it("aprueba con 8 de 10 y suspende con 7 de 10", () => {
    const passed = runLevel([
      true, true, true, true, false, true, true, false, true, true,
    ]);
    expect(passed.finished).toBe(true);
    expect(passed.stats.correct).toBe(8);
    expect(passed.passed).toBe(true);

    const failed = runLevel([
      true, true, true, true, false, true, false, false, true, true,
    ]);
    expect(failed.finished).toBe(true);
    expect(failed.stats.correct).toBe(7);
    expect(failed.passed).toBe(false);
  });

  it("la práctica libre es ilimitada y no tiene aprobación", () => {
    let state = createSession(
      { clef: "bass", rule, totalQuestions: null, passThreshold: null },
      createSeededRng(31),
    );
    for (let index = 0; index < 25; index += 1) {
      state = submitAnswer(state, state.exercise.correctAnswerId);
      state = advanceSession(state);
    }
    expect(state.finished).toBe(false);
    expect(state.questionNumber).toBe(26);
    expect(state.stats.answered).toBe(25);
    const finished = finishSession(state);
    expect(finished.passed).toBeNull();
    expect(finished.finished).toBe(true);
  });

  it("rechaza configuraciones de sesión incoherentes", () => {
    expect(() =>
      createSession(
        { clef: "treble", rule, totalQuestions: null, passThreshold: 8 },
        Math.random,
      ),
    ).toThrow();
    expect(() =>
      createSession(
        { clef: "treble", rule, totalQuestions: 10, passThreshold: 11 },
        Math.random,
      ),
    ).toThrow();
  });
});

describe("definiciones de niveles", () => {
  it("contiene 8 niveles con 10 preguntas y aprobación en 8", () => {
    expect(LEVELS).toHaveLength(8);
    expect(LEVELS.map((level) => level.id)).toEqual(["1", "2", "3", "4", "5", "6", "7", "8"]);
    for (const level of LEVELS) {
      expect(level.questionCount).toBe(10);
      expect(level.passThreshold).toBe(8);
      expect(level.explanation.length).toBeGreaterThan(20);
      expect(level.summary.length).toBeGreaterThan(10);
    }
    expect(getLevel("3")?.title).toBe("Toda la clave");
    expect(getLevel("99")).toBeUndefined();
    expect(getNextLevel("1")?.id).toBe("2");
    expect(getNextLevel("8")).toBeNull();
  });

  it("el nivel 5 usa solo posiciones con líneas adicionales", () => {
    const rule = LEVELS[4].rule;
    expect(rule.kind).toBe("note-name");
    for (const position of rule.positions) {
      expect(getLedgerPositions(position).length).toBeGreaterThan(0);
    }
  });

  it("reserva las alteraciones para los niveles 7 y 8", () => {
    expect(LEVELS[0].rule).toMatchObject({ kind: "staff-location" });
    for (const level of LEVELS.slice(1, 6)) {
      expect(level.rule).toMatchObject({
        kind: "note-name",
        includeAccidentals: false,
      });
    }
    for (const level of LEVELS.slice(6)) {
      expect(level.rule).toMatchObject({
        kind: "note-name",
        includeAccidentals: true,
      });
    }
  });
});

describe("configuración de práctica libre", () => {
  it("normaliza entradas inválidas a valores seguros", () => {
    expect(normalizeFreeSettings(null)).toEqual(DEFAULT_FREE_PRACTICE_SETTINGS);
    expect(
      normalizeFreeSettings({
        instrument: "theremin",
        difficulty: "imposible",
        includeLedgerLines: "sí",
      }),
    ).toEqual(DEFAULT_FREE_PRACTICE_SETTINGS);
  });

  it("limita el rango al pentagrama cuando no se permiten líneas adicionales", () => {
    const settings = normalizeFreeSettings({
      instrument: "violin",
      difficulty: "easy",
      includeLedgerLines: false,
      includeAccidentals: true,
      minPosition: -4,
      maxPosition: 12,
    });
    expect(settings.minPosition).toBe(0);
    expect(settings.maxPosition).toBe(8);
    expect(settings.includeAccidentals).toBe(true);
    expect(settings.instrument).toBe("violin");
  });

  it("garantiza al menos tres posiciones en el rango", () => {
    const low = normalizeFreeSettings({
      includeLedgerLines: true,
      minPosition: -6,
      maxPosition: -6,
    });
    expect(low.minPosition).toBe(-6);
    expect(low.maxPosition).toBe(-4);

    const high = normalizeFreeSettings({
      includeLedgerLines: true,
      minPosition: 16,
      maxPosition: 16,
    });
    expect(high.minPosition).toBe(14);
    expect(high.maxPosition).toBe(16);
  });

  it("construye la regla de práctica libre con la dificultad y alteraciones elegidas", () => {
    const settings = {
      ...DEFAULT_FREE_PRACTICE_SETTINGS,
      includeAccidentals: true,
      difficulty: "expert" as const,
    };
    const rule = buildFreePracticeRule(settings);
    expect(rule.kind).toBe("note-name");
    expect(rule.positions).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(rule.includeAccidentals).toBe(true);
    expect(rule.optionCount).toBe(6);

    const withLedger = normalizeFreeSettings({
      includeLedgerLines: true,
      minPosition: -2,
      maxPosition: 10,
      difficulty: "easy",
    });
    expect(buildFreePracticeRule(withLedger).positions).toEqual([
      -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  });

  it("ofrece rangos sugeridos solo para combinaciones habituales", () => {
    expect(getInstrumentSuggestion("violin", "treble")).not.toBeNull();
    expect(getInstrumentSuggestion("violin", "bass")).toBeNull();
    expect(getInstrumentSuggestion("viola", "alto")).not.toBeNull();
    expect(getInstrumentSuggestion("cello", "bass")).not.toBeNull();
    expect(getInstrumentSuggestion("cello", "tenor")).not.toBeNull();
    expect(getInstrumentSuggestion("none", "treble")).toBeNull();
  });

  it("usa opciones de nota por defecto y sanea el método de respuesta", () => {
    expect(DEFAULT_FREE_PRACTICE_SETTINGS.answerMethod).toBe("choices");
    const legacy = normalizeFreeSettings({
      instrument: "violin",
      difficulty: "expert",
      includeLedgerLines: true,
      includeAccidentals: true,
      minPosition: -2,
      maxPosition: 10,
    });
    expect(legacy.answerMethod).toBe("choices");
    expect(legacy.minPosition).toBe(-2);
    expect(legacy.maxPosition).toBe(10);

    expect(
      normalizeFreeSettings({ answerMethod: "guitarra" }).answerMethod,
    ).toBe("choices");
  });

  it("conserva el rango elegido en modo teclado sin recortarlo a una octava", () => {
    const insideStaff = normalizeFreeSettings({
      ...DEFAULT_FREE_PRACTICE_SETTINGS,
      answerMethod: "keyboard",
      includeLedgerLines: false,
      minPosition: 2,
      maxPosition: 8,
    });
    expect(insideStaff.minPosition).toBe(2);
    expect(insideStaff.maxPosition).toBe(8);

    const withLedger = normalizeFreeSettings({
      ...DEFAULT_FREE_PRACTICE_SETTINGS,
      answerMethod: "keyboard",
      includeLedgerLines: true,
      minPosition: -4,
      maxPosition: 12,
    });
    expect(withLedger.minPosition).toBe(-4);
    expect(withLedger.maxPosition).toBe(12);
    expect(buildFreePracticeRule(withLedger).positions).toEqual([
      -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);

    const defaultRange = normalizeFreeSettings({
      ...DEFAULT_FREE_PRACTICE_SETTINGS,
      answerMethod: "keyboard",
    });
    expect(defaultRange.minPosition).toBe(0);
    expect(defaultRange.maxPosition).toBe(8);
  });
});
