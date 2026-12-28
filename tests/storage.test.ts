import { describe, expect, it } from "vitest";
import {
  createDefaultState,
  parsePersistedState,
  SCHEMA_VERSION,
  serializePersistedState,
  STORAGE_KEY,
  type PersistedState,
} from "@/lib/storage/schema";

describe("persistencia local versionada", () => {
  it("usa una clave versionada y devuelve valores por defecto sin datos", () => {
    expect(STORAGE_KEY).toBe("solfa:v1");
    expect(SCHEMA_VERSION).toBe(1);
    const state = parsePersistedState(null);
    expect(state).toEqual(createDefaultState());
    expect(state.preferences.theme).toBe("system");
    expect(state.preferences.lastClef).toBe("treble");
    expect(state.preferences.freePractice.includeAccidentals).toBe(false);
    expect(state.preferences.freePractice.includeLedgerLines).toBe(false);
    expect(state.preferences.earTraining).toEqual({
      mode: "note",
      difficulty: "normal",
      tonality: "C-major",
    });
    expect(state.preferences.rhythm).toEqual({
      answerMode: "tap",
      toleranceMs: 180,
      bpm: 72,
      timeSignature: "4/4",
      measures: 1,
      difficulty: "easy",
    });
    expect(state.progress.rhythmLevels).toEqual({});
    expect(state.earStats).toEqual({
      totalAnswered: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      bestStreak: 0,
    });
    expect(state.rhythmStats).toEqual({
      totalAnswered: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      bestStreak: 0,
    });
    expect(state.rhythmReview).toEqual({});
  });

  it("cae en los valores por defecto ante JSON corrupto o versión desconocida", () => {
    expect(parsePersistedState("{no es json")).toEqual(createDefaultState());
    expect(parsePersistedState("null")).toEqual(createDefaultState());
    expect(parsePersistedState(JSON.stringify({ version: 99 }))).toEqual(
      createDefaultState(),
    );
  });

  it("sanea preferencias inválidas sin romper la aplicación", () => {
    const state = parsePersistedState(
      JSON.stringify({
        version: 1,
        preferences: {
          theme: "neón",
          lastClef: "soprano",
          freePractice: {
            instrument: "theremin",
            difficulty: "imposible",
            includeLedgerLines: false,
            includeAccidentals: "sí",
            minPosition: -99,
            maxPosition: 99,
          },
          earTraining: {
            mode: "acorde",
            includeAccidentals: "sí",
            difficulty: "imposible",
          },
          rhythm: {
            answerMode: "golpear",
            toleranceMs: 50,
            bpm: 999,
            timeSignature: "7/8",
            measures: 9,
            difficulty: "imposible",
          },
        },
        progress: "corrupto",
        stats: { totalAnswered: -5, totalCorrect: "muchos" },
        earStats: { totalAnswered: -3, totalCorrect: "muchos" },
        rhythmStats: { totalAnswered: -4, totalCorrect: "muchos" },
        rhythmReview: {
          "fig:quarter": { failures: 0, consecutiveCorrect: 0 },
          "fig:inventada": { failures: 2, consecutiveCorrect: 0 },
          "meter:4/4": "corrupto",
        },
      }),
    );

    expect(state.preferences.theme).toBe("system");
    expect(state.preferences.lastClef).toBe("treble");
    expect(state.preferences.freePractice.includeAccidentals).toBe(false);
    expect(state.preferences.freePractice.includeLedgerLines).toBe(false);
    expect(state.preferences.freePractice.minPosition).toBe(0);
    expect(state.preferences.freePractice.maxPosition).toBe(8);
    expect(state.preferences.earTraining).toEqual({
      mode: "note",
      difficulty: "normal",
      tonality: "C-major",
    });
    expect(state.progress.levels.treble).toEqual({});
    expect(state.progress.rhythmLevels).toEqual({});
    expect(state.preferences.rhythm).toEqual({
      answerMode: "tap",
      toleranceMs: 180,
      bpm: 140,
      timeSignature: "4/4",
      measures: 1,
      difficulty: "easy",
    });
    expect(state.stats).toEqual({
      totalAnswered: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      bestStreak: 0,
    });
    expect(state.earStats).toEqual({
      totalAnswered: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      bestStreak: 0,
    });
    expect(state.rhythmStats).toEqual({
      totalAnswered: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      bestStreak: 0,
    });
    expect(state.rhythmReview).toEqual({});
  });

  it("conserva y sanea el progreso y las estadísticas válidas", () => {
    const stored = {
      version: 1,
      preferences: {
        theme: "dark",
        lastClef: "bass",
        freePractice: {
          instrument: "cello",
          difficulty: "expert",
          includeLedgerLines: true,
          includeAccidentals: true,
          minPosition: -4,
          maxPosition: 12,
        },
        earTraining: {
          mode: "interval",
          includeAccidentals: true,
          difficulty: "expert",
        },
        rhythm: {
          answerMode: "choices",
          toleranceMs: 280,
          bpm: 96,
          timeSignature: "6/8",
          measures: 2,
          difficulty: "challenging",
        },
      },
      progress: {
        levels: {
          bass: {
            "2": {
              attempts: 3,
              bestCorrect: 99,
              passed: true,
              lastPlayedAt: 1700000000000,
            },
            "3": { attempts: 0, bestCorrect: 0, passed: false },
            "99": { attempts: 2, bestCorrect: 2, passed: false },
          },
          tenor: {
            "1": { attempts: -2, bestCorrect: -1, passed: false },
          },
          invalid: {
            "1": { attempts: 2, bestCorrect: 1, passed: false },
          },
        },
        rhythmLevels: {
          "1": {
            attempts: 2,
            bestCorrect: 99,
            passed: true,
            lastPlayedAt: 1700000000100,
          },
          "2": { attempts: 0, bestCorrect: 0, passed: false },
          "99": { attempts: 1, bestCorrect: 1, passed: false },
        },
      },
      stats: {
        totalAnswered: 12,
        totalCorrect: 10,
        totalIncorrect: 2,
        bestStreak: 99,
      },
      earStats: {
        totalAnswered: 7,
        totalCorrect: 5,
        totalIncorrect: 2,
        bestStreak: 99,
      },
      rhythmStats: {
        totalAnswered: 9,
        totalCorrect: 6,
        totalIncorrect: 3,
        bestStreak: 99,
      },
      rhythmReview: {
        "fig:quarter": { failures: 3, consecutiveCorrect: 1 },
        "complete:4/4:half": { failures: 1, consecutiveCorrect: 0 },
        "meter:6/8": { failures: 2, consecutiveCorrect: 2 },
        "clave:inventada": { failures: 1, consecutiveCorrect: 0 },
      },
    };

    const state = parsePersistedState(JSON.stringify(stored));
    expect(state.preferences.theme).toBe("dark");
    expect(state.preferences.lastClef).toBe("bass");
    expect(state.preferences.freePractice).toEqual({
      ...stored.preferences.freePractice,
      answerMethod: "choices",
    });
    expect(state.progress.levels.bass["2"]).toEqual({
      attempts: 3,
      bestCorrect: 10,
      passed: true,
      lastPlayedAt: 1700000000000,
    });
    expect(state.progress.levels.bass["3"]).toBeUndefined();
    expect("99" in state.progress.levels.bass).toBe(false);
    expect(state.progress.levels.tenor).toEqual({});
    expect(state.progress.levels.alto).toEqual({});
    expect(state.stats).toEqual({
      totalAnswered: 12,
      totalCorrect: 10,
      totalIncorrect: 2,
      bestStreak: 10,
    });
    expect(state.preferences.earTraining).toEqual({
      mode: "interval",
      difficulty: "expert",
      tonality: "C-major",
    });
    expect(state.earStats).toEqual({
      totalAnswered: 7,
      totalCorrect: 5,
      totalIncorrect: 2,
      bestStreak: 5,
    });
    expect(state.preferences.rhythm).toEqual({
      answerMode: "choices",
      toleranceMs: 280,
      bpm: 96,
      timeSignature: "6/8",
      measures: 2,
      difficulty: "challenging",
    });
    expect(state.progress.rhythmLevels["1"]).toEqual({
      attempts: 2,
      bestCorrect: 10,
      passed: true,
      lastPlayedAt: 1700000000100,
    });
    expect(state.progress.rhythmLevels["2"]).toBeUndefined();
    expect("99" in state.progress.rhythmLevels).toBe(false);
    expect(state.rhythmStats).toEqual({
      totalAnswered: 9,
      totalCorrect: 6,
      totalIncorrect: 3,
      bestStreak: 6,
    });
    expect(state.rhythmReview).toEqual({
      "fig:quarter": { failures: 3, consecutiveCorrect: 1 },
      "complete:4/4:half": { failures: 1, consecutiveCorrect: 0 },
    });
  });

  it("serializa y vuelve a leer un estado completo sin pérdida", () => {
    const state: PersistedState = {
      ...createDefaultState(),
      preferences: {
        theme: "light",
        lastClef: "alto",
        freePractice: {
          instrument: "viola",
          difficulty: "normal",
          includeLedgerLines: true,
          includeAccidentals: false,
          minPosition: -2,
          maxPosition: 10,
          answerMethod: "choices",
        },
        earTraining: {
          mode: "interval",
          difficulty: "expert",
          tonality: "G-major",
        },
        rhythm: {
          answerMode: "tap",
          toleranceMs: 100,
          bpm: 120,
          timeSignature: "3/4",
          measures: 2,
          difficulty: "normal",
        },
      },
      progress: {
        levels: {
          treble: {},
          alto: {
            "1": { attempts: 1, bestCorrect: 9, passed: true, lastPlayedAt: 123 },
          },
          tenor: {},
          bass: {},
        },
        rhythmLevels: {
          "3": { attempts: 4, bestCorrect: 8, passed: true, lastPlayedAt: 456 },
        },
      },
      stats: {
        totalAnswered: 10,
        totalCorrect: 9,
        totalIncorrect: 1,
        bestStreak: 9,
      },
      earStats: {
        totalAnswered: 15,
        totalCorrect: 11,
        totalIncorrect: 4,
        bestStreak: 5,
      },
      rhythmStats: {
        totalAnswered: 22,
        totalCorrect: 17,
        totalIncorrect: 5,
        bestStreak: 8,
      },
      review: {
        treble: {},
        alto: {},
        tenor: {},
        bass: {
          "pitch:G2": { failures: 2, consecutiveCorrect: 1 },
        },
      },
      rhythmReview: {
        "fig:eighth": { failures: 1, consecutiveCorrect: 0 },
        "complete:6/8:dotted-quarter": { failures: 2, consecutiveCorrect: 1 },
      },
    };

    const roundTrip = parsePersistedState(serializePersistedState(state));
    expect(roundTrip).toEqual(state);
  });

  it("conserva el estado actual de solfa:v1 sin review, sin answerMethod y con datos antiguos", () => {
    const legacy = {
      version: 1,
      preferences: {
        theme: "light",
        lastClef: "treble",
        freePractice: {
          instrument: "none",
          difficulty: "normal",
          includeLedgerLines: false,
          includeAccidentals: false,
          minPosition: 0,
          maxPosition: 8,
        },
      },
      progress: { levels: { treble: {}, alto: {}, tenor: {}, bass: {} } },
      stats: {
        totalAnswered: 4,
        totalCorrect: 3,
        totalIncorrect: 1,
        bestStreak: 2,
      },
    };
    const state = parsePersistedState(JSON.stringify(legacy));
    expect(state.stats.totalAnswered).toBe(4);
    expect(state.preferences.freePractice.answerMethod).toBe("choices");
    expect(state.preferences.earTraining).toEqual({
      mode: "note",
      difficulty: "normal",
      tonality: "C-major",
    });
    expect(state.earStats).toEqual({
      totalAnswered: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      bestStreak: 0,
    });
    expect(state.review).toEqual({
      treble: {},
      alto: {},
      tenor: {},
      bass: {},
    });
    expect(state.progress.rhythmLevels).toEqual({});
    expect(state.preferences.rhythm).toEqual({
      answerMode: "tap",
      toleranceMs: 180,
      bpm: 72,
      timeSignature: "4/4",
      measures: 1,
      difficulty: "easy",
    });
    expect(state.rhythmStats).toEqual({
      totalAnswered: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      bestStreak: 0,
    });
    expect(state.rhythmReview).toEqual({});
  });

  it("conserva el método de teclado y su rango sin recortarlo a una octava", () => {
    const state = parsePersistedState(
      JSON.stringify({
        version: 1,
        preferences: {
          theme: "light",
          lastClef: "treble",
          freePractice: {
            instrument: "violin",
            difficulty: "normal",
            includeLedgerLines: true,
            includeAccidentals: true,
            minPosition: -4,
            maxPosition: 12,
            answerMethod: "keyboard",
          },
        },
      }),
    );
    expect(state.preferences.freePractice.answerMethod).toBe("keyboard");
    expect(state.preferences.freePractice.minPosition).toBe(-4);
    expect(state.preferences.freePractice.maxPosition).toBe(12);
    expect(state.preferences.freePractice.includeAccidentals).toBe(true);
  });

  it("descarta un método de respuesta desconocido y vuelve a opciones", () => {
    const state = parsePersistedState(
      JSON.stringify({
        version: 1,
        preferences: { freePractice: { answerMethod: "guitarra" } },
      }),
    );
    expect(state.preferences.freePractice.answerMethod).toBe("choices");
  });
});
