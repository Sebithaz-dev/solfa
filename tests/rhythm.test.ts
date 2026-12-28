import { describe, expect, it } from "vitest";
import { createSeededRng } from "@/lib/exercises/rng";
import {
  FIGURE_IDS,
  FIGURES,
  formatDurationLabel,
  getFigure,
  getTimeSignature,
  isFigureId,
  isTimeSignatureId,
  secondsPerTick,
  TIME_SIGNATURE_IDS,
  TIME_SIGNATURES,
  totalTicks,
} from "@/lib/rhythm/figures";
import {
  buildPatternChoiceQuestion,
  generateRhythmQuestion,
  generateRhythmReviewQuestion,
  getRhythmLevel,
  RHYTHM_LEVELS,
  RHYTHM_LEVEL_IDS,
  rhythmReviewKeysFromState,
} from "@/lib/rhythm/levels";
import {
  describePatternSequence,
  generatePatternFromPool,
  generateTapPattern,
  isPatternComplete,
  patternAttacks,
  patternOnsets,
  patternTicks,
  splitPatternMeasures,
} from "@/lib/rhythm/patterns";
import {
  completeReviewKey,
  createEmptyRhythmReviewState,
  describeRhythmReviewEntry,
  figureReviewKey,
  getPendingRhythmReviewEntries,
  getPendingRhythmReviewViews,
  isRhythmReviewKey,
  meterReviewKey,
  parseRhythmReviewKey,
  recordRhythmReviewResult,
  RHYTHM_REVIEW_MASTERY_STREAK,
  sanitizeRhythmReviewState,
} from "@/lib/rhythm/review";
import {
  advanceRhythmQuizSession,
  createLevelQuizConfig,
  createReviewQuizConfig,
  createRhythmQuizSession,
  finishRhythmQuizSession,
  submitRhythmQuizAnswer,
} from "@/lib/rhythm/session";
import {
  DEFAULT_RHYTHM_SETTINGS,
  normalizeRhythmSettings,
} from "@/lib/rhythm/settings";
import {
  buildClickSchedule,
  evaluateTapTiming,
  expectedTapOffsets,
} from "@/lib/rhythm/timing";

describe("figuras y compases", () => {
  it("define once figuras con identificadores únicos y duraciones coherentes", () => {
    expect(FIGURES).toHaveLength(11);
    expect(new Set(FIGURE_IDS).size).toBe(FIGURE_IDS.length);
    expect(new Set(FIGURES.map((figure) => figure.id))).toEqual(
      new Set(FIGURE_IDS),
    );
    expect(getFigure("whole").ticks).toBe(16);
    expect(getFigure("dotted-half").ticks).toBe(12);
    expect(getFigure("half").ticks).toBe(8);
    expect(getFigure("dotted-quarter").ticks).toBe(6);
    expect(getFigure("quarter").ticks).toBe(4);
    expect(getFigure("eighth").ticks).toBe(2);
    expect(getFigure("sixteenth").ticks).toBe(1);
    expect(getFigure("whole-rest").ticks).toBe(16);
    expect(getFigure("whole-rest").isRest).toBe(true);
    expect(getFigure("quarter").isRest).toBe(false);
    expect(isFigureId("quarter")).toBe(true);
    expect(isFigureId("negra")).toBe(false);
  });

  it("formatea duraciones legibles en pulsos", () => {
    expect(formatDurationLabel(16)).toBe("4 pulsos");
    expect(formatDurationLabel(12)).toBe("3 pulsos");
    expect(formatDurationLabel(8)).toBe("2 pulsos");
    expect(formatDurationLabel(6)).toBe("1½ pulsos");
    expect(formatDurationLabel(4)).toBe("1 pulso");
    expect(formatDurationLabel(2)).toBe("½ pulso");
    expect(formatDurationLabel(1)).toBe("¼ de pulso");
    expect(totalTicks(["quarter", "half", "eighth"])).toBe(14);
  });

  it("modela compases con su duración exacta y acentos", () => {
    expect(TIME_SIGNATURES).toHaveLength(4);
    expect(getTimeSignature("2/4").measureTicks).toBe(8);
    expect(getTimeSignature("3/4").measureTicks).toBe(12);
    expect(getTimeSignature("4/4").measureTicks).toBe(16);
    const sixEight = getTimeSignature("6/8");
    expect(sixEight.measureTicks).toBe(12);
    expect(sixEight.beatTicks).toBe(2);
    expect(sixEight.accents).toEqual([0, 3]);
    expect(isTimeSignatureId("6/8")).toBe(true);
    expect(isTimeSignatureId("5/4")).toBe(false);
    expect(secondsPerTick(60, "4/4")).toBeCloseTo(0.25);
    expect(secondsPerTick(60, "6/8")).toBeCloseTo(0.5);
    expect(secondsPerTick(0, "4/4")).toBeGreaterThan(0);
  });
});

describe("patrones rítmicos", () => {
  it("valida patrones completos y detecta cruces de compás", () => {
    expect(
      isPatternComplete({
        timeSignature: "4/4",
        measures: 1,
        figures: ["half", "quarter", "quarter"],
      }),
    ).toBe(true);
    expect(
      isPatternComplete({
        timeSignature: "4/4",
        measures: 1,
        figures: ["half", "half"],
      }),
    ).toBe(true);
    expect(
      isPatternComplete({
        timeSignature: "4/4",
        measures: 2,
        figures: ["whole", "whole"],
      }),
    ).toBe(true);
    expect(
      isPatternComplete({
        timeSignature: "4/4",
        measures: 1,
        figures: ["quarter"],
      }),
    ).toBe(false);
    expect(
      isPatternComplete({
        timeSignature: "2/4",
        measures: 2,
        figures: ["half", "half", "half"],
      }),
    ).toBe(false);
    expect(
      isPatternComplete({
        timeSignature: "4/4",
        measures: 1,
        figures: [],
      }),
    ).toBe(false);
  });

  it("reparte figuras por compases y calcula ataques y silencios", () => {
    const pattern = {
      timeSignature: "4/4",
      measures: 2,
      figures: ["quarter", "quarter-rest", "half", "eighth", "eighth", "quarter", "half"],
    } as const;
    expect(patternTicks(pattern)).toBe(32);
    expect(splitPatternMeasures(pattern)).toEqual([
      ["quarter", "quarter-rest", "half"],
      ["eighth", "eighth", "quarter", "half"],
    ]);
    const onsets = patternOnsets(pattern);
    expect(onsets).toHaveLength(7);
    expect(onsets[1]).toEqual({
      figureId: "quarter-rest",
      tick: 4,
      isRest: true,
    });
    expect(onsets[2]?.tick).toBe(8);
    expect(patternAttacks(pattern)).toHaveLength(6);
    expect(describePatternSequence(["quarter", "eighth-rest", "half"])).toBe(
      "negra · silencio de corchea · blanca",
    );
  });

  it("genera patrones completos en todos los compases, dificultades y longitudes", () => {
    const difficulties = ["easy", "normal", "challenging"] as const;
    for (const meter of TIME_SIGNATURE_IDS) {
      for (const difficulty of difficulties) {
        for (const measures of [1, 2] as const) {
          const rng = createSeededRng(10 + measures);
          for (let index = 0; index < 12; index += 1) {
            const pattern = generateTapPattern(
              meter,
              measures,
              difficulty,
              rng,
            );
            expect(isPatternComplete(pattern)).toBe(true);
            expect(pattern.measures).toBe(measures);
            expect(patternAttacks(pattern).length).toBeGreaterThanOrEqual(2);
          }
        }
      }
    }
  });

  it("devuelve null si un grupo de figuras no puede llenar el compás", () => {
    const rng = createSeededRng(3);
    expect(
      generatePatternFromPool("2/4", 1, ["whole"], rng, 1),
    ).toBeNull();
    const generated = generatePatternFromPool(
      "2/4",
      1,
      ["quarter", "eighth"],
      rng,
      1,
    );
    expect(generated && isPatternComplete(generated)).toBe(true);
  });
});

describe("ajustes de ritmo", () => {
  it("normaliza ajustes ausentes o inválidos sin perder los válidos", () => {
    expect(normalizeRhythmSettings(null)).toEqual(DEFAULT_RHYTHM_SETTINGS);
    expect(normalizeRhythmSettings({})).toEqual(DEFAULT_RHYTHM_SETTINGS);
    expect(
      normalizeRhythmSettings({
        answerMode: "choices",
        toleranceMs: 280,
        bpm: 96,
        timeSignature: "6/8",
        measures: 2,
        difficulty: "challenging",
      }),
    ).toEqual({
      answerMode: "choices",
      toleranceMs: 280,
      bpm: 96,
      timeSignature: "6/8",
      measures: 2,
      difficulty: "challenging",
    });
    expect(
      normalizeRhythmSettings({
        answerMode: "otro",
        toleranceMs: 50,
        bpm: 999,
        timeSignature: "7/8",
        measures: 9,
        difficulty: "imposible",
      }),
    ).toEqual({
      answerMode: "tap",
      toleranceMs: 180,
      bpm: 140,
      timeSignature: "4/4",
      measures: 1,
      difficulty: "easy",
    });
    expect(normalizeRhythmSettings({ bpm: 10 }).bpm).toBe(45);
    expect(
      normalizeRhythmSettings({ answerMode: "choices", toleranceMs: 100 })
        .toleranceMs,
    ).toBe(100);
  });
});

describe("libro de fallos rítmico", () => {
  it("interpreta claves válidas y descarta inválidas", () => {
    expect(parseRhythmReviewKey("fig:quarter")).toEqual({
      kind: "figure",
      figureId: "quarter",
    });
    expect(parseRhythmReviewKey("complete:4/4:half")).toEqual({
      kind: "complete",
      timeSignature: "4/4",
      figureId: "half",
    });
    expect(parseRhythmReviewKey("meter:6/8")).toEqual({
      kind: "meter",
      timeSignature: "6/8",
    });
    expect(isRhythmReviewKey("fig:negra")).toBe(false);
    expect(isRhythmReviewKey("complete:5/4:half")).toBe(false);
    expect(isRhythmReviewKey("meter:4/4:extra")).toBe(false);
    expect(isRhythmReviewKey("otra:quarter")).toBe(false);
  });

  it("registra fallos y retira la entrada tras dos aciertos seguidos", () => {
    let state = createEmptyRhythmReviewState();
    const key = figureReviewKey("quarter");
    expect(recordRhythmReviewResult(state, "no-valida", false)).toBe(state);

    state = recordRhythmReviewResult(state, key, false);
    expect(state[key]).toEqual({ failures: 1, consecutiveCorrect: 0 });
    state = recordRhythmReviewResult(state, key, false);
    expect(state[key]).toEqual({ failures: 2, consecutiveCorrect: 0 });

    state = recordRhythmReviewResult(state, key, true);
    expect(state[key]).toEqual({ failures: 2, consecutiveCorrect: 1 });
    expect(RHYTHM_REVIEW_MASTERY_STREAK).toBe(2);

    state = recordRhythmReviewResult(state, key, true);
    expect(state[key]).toBeUndefined();

    state = recordRhythmReviewResult(state, key, true);
    expect(state).toEqual({});
  });

  it("ordena pendientes por fallos y describe cada tipo", () => {
    let state = createEmptyRhythmReviewState();
    state = recordRhythmReviewResult(state, figureReviewKey("quarter"), false);
    state = recordRhythmReviewResult(state, meterReviewKey("6/8"), false);
    state = recordRhythmReviewResult(state, meterReviewKey("6/8"), false);
    state = recordRhythmReviewResult(
      state,
      completeReviewKey("4/4", "half"),
      false,
    );

    const pending = getPendingRhythmReviewEntries(state);
    expect(pending.map((entry) => entry.key)).toEqual([
      "meter:6/8",
      "complete:4/4:half",
      "fig:quarter",
    ]);
    expect(pending.map((entry) => describeRhythmReviewEntry(entry).title)).toEqual([
      "Compás 6/8",
      "Blanca para 4/4",
      "Negra",
    ]);
    expect(getPendingRhythmReviewViews(state)).toHaveLength(3);
    expect(rhythmReviewKeysFromState(state)).toEqual([
      { key: "meter:6/8", weight: 5 },
      { key: "complete:4/4:half", weight: 2 },
      { key: "fig:quarter", weight: 2 },
    ]);
  });

  it("sanea entradas corruptas y entradas ya dominadas", () => {
    const sanitized = sanitizeRhythmReviewState({
      "fig:quarter": { failures: 2, consecutiveCorrect: 1 },
      "meter:6/8": { failures: 0, consecutiveCorrect: 0 },
      "fig:half": { failures: 1, consecutiveCorrect: 2 },
      "fig:eighth": { failures: "dos", consecutiveCorrect: 0 },
      "fig:inventada": { failures: 1, consecutiveCorrect: 0 },
      "complete:4/4:inventada": { failures: 1, consecutiveCorrect: 0 },
    });
    expect(sanitized).toEqual({
      "fig:quarter": { failures: 2, consecutiveCorrect: 1 },
    });
    expect(sanitizeRhythmReviewState("corrupto")).toEqual({});
  });
});

describe("preguntas y niveles de ritmo", () => {
  it("define seis niveles progresivos con umbral de ocho aciertos", () => {
    expect(RHYTHM_LEVELS).toHaveLength(6);
    expect(RHYTHM_LEVEL_IDS).toEqual(["1", "2", "3", "4", "5", "6"]);
    for (const level of RHYTHM_LEVELS) {
      expect(level.questionCount).toBe(10);
      expect(level.passThreshold).toBe(8);
      expect(level.kinds.length).toBeGreaterThan(0);
      expect(level.figures.length).toBeGreaterThan(0);
      expect(level.meters.length).toBeGreaterThan(0);
    }
    expect(getRhythmLevel("4")?.title).toBe("Completa el compás");
    expect(getRhythmLevel("99")).toBeUndefined();
  });

  it("genera preguntas bien formadas en todos los niveles", () => {
    for (const level of RHYTHM_LEVELS) {
      const rng = createSeededRng(100 + level.number);
      for (let index = 0; index < 30; index += 1) {
        const question = generateRhythmQuestion(level, rng, index + 1);
        expect(question.options.length).toBeGreaterThanOrEqual(2);
        expect(question.options.length).toBeLessThanOrEqual(4);
        expect(new Set(question.options.map((option) => option.id)).size).toBe(
          question.options.length,
        );
        expect(
          question.options.some(
            (option) => option.id === question.correctAnswerId,
          ),
        ).toBe(true);
        expect(question.options.find(
          (option) => option.id === question.correctAnswerId,
        )?.label).toBe(question.correctLabel);
        expect(question.explanation.length).toBeGreaterThan(0);
        expect(question.prompt.length).toBeGreaterThan(0);

        if (question.reviewKey) {
          expect(isRhythmReviewKey(question.reviewKey)).toBe(true);
        }

        if (question.kind === "complete-measure" && question.timeSignature) {
          const filler = getFigure(question.correctAnswerId as never);
          const measure = getTimeSignature(question.timeSignature);
          expect(totalTicks(question.figures) + filler.ticks).toBe(
            measure.measureTicks,
          );
          expect(question.placeholder).toBe(true);
        }

        if (question.kind === "identify-meter") {
          const meter = getTimeSignature(
            question.correctAnswerId as never,
          );
          expect(totalTicks(question.figures)).toBe(meter.measureTicks);
          expect(question.timeSignature).toBeNull();
        }

        if (question.kind === "figure-name") {
          expect(question.figures).toHaveLength(1);
          expect(question.correctAnswerId).toBe(question.figures[0]);
        }
      }
    }
  });

  it("reconstruye preguntas de repaso desde una clave", () => {
    const rng = createSeededRng(55);
    const figureQuestion = generateRhythmReviewQuestion(
      "fig:eighth",
      rng,
      1,
    );
    expect(figureQuestion?.figures).toEqual(["eighth"]);

    const completeQuestion = generateRhythmReviewQuestion(
      "complete:4/4:quarter",
      rng,
      2,
    );
    expect(completeQuestion?.kind).toBe("complete-measure");
    expect(completeQuestion?.correctAnswerId).toBe("quarter");

    const meterQuestion = generateRhythmReviewQuestion("meter:2/4", rng, 3);
    expect(meterQuestion?.kind).toBe("identify-meter");
    expect(meterQuestion?.correctAnswerId).toBe("2/4");

    expect(generateRhythmReviewQuestion("fig:inventada", rng, 4)).toBeNull();
  });

  it("crea preguntas de opción múltiple a partir de un patrón leído", () => {
    const pattern = {
      timeSignature: "4/4" as const,
      measures: 1,
      figures: ["quarter", "eighth", "eighth", "half"] as const,
    };
    const question = buildPatternChoiceQuestion(
      pattern,
      createSeededRng(8),
      "choice-1",
    );
    expect(question).not.toBeNull();
    expect(question?.options.length).toBeGreaterThanOrEqual(2);
    expect(question?.options.length).toBeLessThanOrEqual(4);
    expect(question?.options.map((option) => option.id)).toContain(
      question?.correctAnswerId,
    );
    expect(question?.correctLabel).toBe("negra · corchea · corchea · blanca");
    expect(
      buildPatternChoiceQuestion(
        {
          timeSignature: "4/4",
          measures: 1,
          figures: ["whole"],
        },
        createSeededRng(9),
        "choice-2",
      ),
    ).toBeNull();
  });
});

describe("programación de clics y evaluación de pulsaciones", () => {
  it("programa entrada y pulso con acentos de compás", () => {
    const schedule = buildClickSchedule("4/4", 60, 1, 1);
    expect(schedule.beatSeconds).toBeCloseTo(1);
    expect(schedule.patternStartSeconds).toBeCloseTo(4);
    expect(schedule.patternDurationSeconds).toBeCloseTo(4);
    expect(schedule.events).toHaveLength(8);
    expect(schedule.events[0]).toEqual({
      offsetSeconds: 0,
      accent: true,
      countIn: true,
    });
    expect(schedule.events[4]).toEqual({
      offsetSeconds: 4,
      accent: true,
      countIn: false,
    });
    expect(schedule.events[5]).toEqual({
      offsetSeconds: 5,
      accent: false,
      countIn: false,
    });

    const sixEight = buildClickSchedule("6/8", 60, 1, 1);
    expect(sixEight.events).toHaveLength(12);
    expect(sixEight.events.map((event) => event.accent)).toEqual([
      true,
      false,
      false,
      true,
      false,
      false,
      true,
      false,
      false,
      true,
      false,
      false,
    ]);
  });

  it("calcula los ataques esperados sin contar silencios", () => {
    const pattern = {
      timeSignature: "4/4",
      measures: 1,
      figures: ["quarter", "quarter-rest", "eighth", "eighth", "half"] as const,
    } as const;
    const offsets = expectedTapOffsets(pattern, 60);
    expect(offsets).toEqual([
      { figureIndex: 0, offsetSeconds: 0 },
      { figureIndex: 2, offsetSeconds: 2 },
      { figureIndex: 3, offsetSeconds: 2.5 },
      { figureIndex: 4, offsetSeconds: 3 },
    ]);
  });

  it("empareja pulsaciones por cercanía y detecta extras, fallos y desvíos", () => {
    const evaluation = evaluateTapTiming(
      [995, 1990, 3100, 4300],
      [1000, 2000, 3000, 4000],
      180,
    );
    expect(evaluation.hits).toBe(3);
    expect(evaluation.total).toBe(4);
    expect(evaluation.extraTaps).toBe(1);
    expect(evaluation.correct).toBe(false);
    expect(evaluation.results.map((result) => result.status)).toEqual([
      "on-time",
      "on-time",
      "late",
      "missed",
    ]);
    expect(evaluation.results[0]?.offsetMs).toBe(-5);
    expect(evaluation.results[2]?.offsetMs).toBe(100);
    expect(evaluation.results[3]?.offsetMs).toBeNull();
  });

  it("considera correcta una interpretación exacta y marca pronto o tarde", () => {
    const exact = evaluateTapTiming([1000, 2000], [1000, 2000], 180);
    expect(exact.correct).toBe(true);
    expect(exact.hits).toBe(2);
    expect(exact.extraTaps).toBe(0);

    const early = evaluateTapTiming([700], [1000], 400);
    expect(early.results[0]?.status).toBe("early");
    expect(early.results[0]?.hit).toBe(true);

    const late = evaluateTapTiming([1400], [1000], 400);
    expect(late.results[0]?.status).toBe("late");

    const empty = evaluateTapTiming([], [1000], 180);
    expect(empty.correct).toBe(false);
    expect(empty.results[0]?.status).toBe("missed");
  });

  it("no reutiliza una misma pulsación para dos ataques", () => {
    const evaluation = evaluateTapTiming([1000], [1000, 1010], 180);
    expect(evaluation.hits).toBe(1);
    expect(evaluation.results.filter((result) => result.hit)).toHaveLength(1);
    expect(evaluation.results.some((result) => !result.hit)).toBe(true);
  });
});

describe("sesión de quiz de ritmo", () => {
  it("avanza un nivel, registra estadísticas y decide si se aprueba", () => {
    const level = RHYTHM_LEVELS[0]!;
    let session = createRhythmQuizSession(
      createLevelQuizConfig(level),
      createSeededRng(1),
    );
    expect(session.questionNumber).toBe(1);

    const firstQuestion = session.question;
    session = submitRhythmQuizAnswer(
      session,
      firstQuestion.correctAnswerId,
    );
    expect(session.wasCorrect).toBe(true);
    expect(session.stats).toEqual({
      answered: 1,
      correct: 1,
      incorrect: 0,
      streak: 1,
      bestStreak: 1,
    });
    expect(submitRhythmQuizAnswer(session, "otra")).toBe(session);

    for (let index = 2; index <= level.questionCount; index += 1) {
      session = advanceRhythmQuizSession(session);
      session = submitRhythmQuizAnswer(
        session,
        session.question.correctAnswerId,
      );
    }
    const finished = advanceRhythmQuizSession(session);
    expect(finished.finished).toBe(true);
    expect(finished.passed).toBe(true);
    expect(finished.stats.correct).toBe(10);
    expect(advanceRhythmQuizSession(finished)).toBe(finished);
    expect(finishRhythmQuizSession(finished)).toBe(finished);
  });

  it("suspende un nivel con menos de ocho aciertos", () => {
    const level = RHYTHM_LEVELS[0]!;
    let session = createRhythmQuizSession(
      createLevelQuizConfig(level),
      createSeededRng(2),
    );
    for (let index = 1; index <= level.questionCount; index += 1) {
      const wrong = session.question.options.find(
        (option) => option.id !== session.question.correctAnswerId,
      );
      session = submitRhythmQuizAnswer(session, wrong?.id ?? "fallo");
      session = advanceRhythmQuizSession(session);
    }
    expect(session.finished).toBe(true);
    expect(session.passed).toBe(false);
    expect(session.stats.correct).toBe(0);
  });

  it("rechaza configuraciones inválidas o repaso sin fallos", () => {
    const rng = createSeededRng(3);
    expect(
      createReviewQuizConfig(createEmptyRhythmReviewState()),
    ).toBeNull();
    expect(() =>
      createRhythmQuizSession(
        {
          mode: "level",
          levelId: "1",
          totalQuestions: 0,
          passThreshold: 8,
        },
        rng,
      ),
    ).toThrow();
    expect(() =>
      createRhythmQuizSession(
        {
          mode: "level",
          levelId: "1",
          totalQuestions: 10,
          passThreshold: 11,
        },
        rng,
      ),
    ).toThrow();
    expect(() =>
      createRhythmQuizSession(
        {
          mode: "review",
          totalQuestions: 10,
          passThreshold: null,
        },
        rng,
      ),
    ).toThrow();
  });

  it("crea una sesión de repaso ponderada y la completa", () => {
    let review = createEmptyRhythmReviewState();
    review = recordRhythmReviewResult(
      review,
      figureReviewKey("quarter"),
      false,
    );
    review = recordRhythmReviewResult(
      review,
      completeReviewKey("4/4", "half"),
      false,
    );
    const config = createReviewQuizConfig(review);
    expect(config).not.toBeNull();
    let session = createRhythmQuizSession(config!, createSeededRng(7));
    expect(session.picker).not.toBeNull();

    while (!session.finished) {
      expect(session.question.reviewKey).not.toBeNull();
      session = submitRhythmQuizAnswer(
        session,
        session.question.correctAnswerId,
      );
      session = advanceRhythmQuizSession(session);
    }
    expect(session.stats.answered).toBe(10);
    expect(session.passed).toBeNull();
    expect(session.config.mode).toBe("review");
  });
});
