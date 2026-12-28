import { describe, expect, it } from "vitest";
import { createSeededRng } from "@/lib/exercises/rng";
import {
  buildFeedbackTones,
  buildIntervalTones,
  buildNoteTones,
  midiToFrequency,
} from "@/lib/audio/synth";
import {
  getEarPreviewTones,
  getEarQuestionTones,
  getEarReferenceTones,
} from "@/lib/ear/audio";
import { getEarFeedback } from "@/lib/ear/feedback";
import {
  EAR_INTERVALS,
  EAR_NOTE_TARGETS,
  REFERENCE_MIDI,
  createEarQuestion,
  getEarIntervals,
  getEarNoteTargetsForTonality,
  getEarTargets,
} from "@/lib/ear/questions";
import {
  advanceEarSession,
  createEarSession,
  finishEarSession,
  submitEarAnswer,
} from "@/lib/ear/session";
import {
  DEFAULT_EAR_SETTINGS,
  EAR_MODE_OPTIONS,
  normalizeEarSettings,
  type EarTrainingSettings,
} from "@/lib/ear/settings";
import {
  EAR_TONALITIES,
  getEarScale,
  getEarTonality,
  getRelativeTonality,
  getTonalitiesByMode,
  getTonalityReferenceMidi,
  isEarTonalityId,
} from "@/lib/ear/tonalities";
import { OPTION_COUNTS, type Difficulty } from "@/lib/practice/settings";

describe("ajustes del entrenamiento auditivo", () => {
  it("parte de reconocer notas en Do mayor y dificultad normal", () => {
    expect(DEFAULT_EAR_SETTINGS).toEqual({
      mode: "note",
      difficulty: "normal",
      tonality: "C-major",
    });
    expect("includeAccidentals" in DEFAULT_EAR_SETTINGS).toBe(false);
    expect(EAR_MODE_OPTIONS.map((option) => option.value)).toEqual([
      "note",
      "interval",
    ]);
  });

  it("normaliza ajustes ausentes, corruptos o del formato anterior", () => {
    expect(normalizeEarSettings(undefined)).toEqual(DEFAULT_EAR_SETTINGS);
    expect(normalizeEarSettings("oído")).toEqual(DEFAULT_EAR_SETTINGS);
    expect(
      normalizeEarSettings({
        mode: "acorde",
        difficulty: "imposible",
        tonality: "H-major",
      }),
    ).toEqual(DEFAULT_EAR_SETTINGS);
    expect(
      normalizeEarSettings({
        mode: "interval",
        includeAccidentals: true,
        difficulty: "easy",
        tonality: "G-major",
      }),
    ).toEqual({
      mode: "interval",
      difficulty: "easy",
      tonality: "G-major",
    });
    expect(normalizeEarSettings({ mode: "note", difficulty: "expert" })).toEqual(
      {
        mode: "note",
        difficulty: "expert",
        tonality: "C-major",
      },
    );
    expect(
      normalizeEarSettings({
        mode: "note",
        includeAccidentals: true,
        tonality: "D-major",
      }),
    ).toEqual({
      mode: "note",
      difficulty: "normal",
      tonality: "D-major",
    });
    expect(
      normalizeEarSettings({ mode: "note", tonality: "G#-mayor" }).tonality,
    ).toBe("C-major");
  });
});

describe("tonalidades del círculo de quintas", () => {
  it("incluye las 12 tonalidades mayores y sus 12 menores relativas", () => {
    expect(EAR_TONALITIES).toHaveLength(24);
    expect(new Set(EAR_TONALITIES.map((item) => item.id)).size).toBe(24);
    expect(getTonalitiesByMode("major")).toHaveLength(12);
    expect(getTonalitiesByMode("minor")).toHaveLength(12);
    expect(getTonalitiesByMode("major").map((item) => item.label)).toEqual([
      "Do mayor",
      "Sol mayor",
      "Re mayor",
      "La mayor",
      "Mi mayor",
      "Si mayor",
      "Fa♯ / Sol♭ mayor",
      "Re♭ mayor",
      "La♭ mayor",
      "Mi♭ mayor",
      "Si♭ mayor",
      "Fa mayor",
    ]);
    expect(getTonalitiesByMode("minor").map((item) => item.label)).toEqual([
      "La menor",
      "Mi menor",
      "Si menor",
      "Fa♯ menor",
      "Do♯ menor",
      "Sol♯ menor",
      "Re♯ / Mi♭ menor",
      "Si♭ menor",
      "Fa menor",
      "Do menor",
      "Sol menor",
      "Re menor",
    ]);
  });

  it("valida identificadores y empareja relativas", () => {
    expect(isEarTonalityId("G-major")).toBe(true);
    expect(isEarTonalityId("C#-major")).toBe(false);
    expect(isEarTonalityId("A-minor")).toBe(true);
    expect(isEarTonalityId("H-major")).toBe(false);
    expect(getEarTonality("desconocida").id).toBe("C-major");
    expect(getRelativeTonality(getEarTonality("G-major")).id).toBe("E-minor");
    expect(getRelativeTonality(getEarTonality("A-minor")).id).toBe("C-major");
  });

  it("calcula la altura de la tónica como sonido de referencia", () => {
    expect(getTonalityReferenceMidi("C-major")).toBe(60);
    expect(getTonalityReferenceMidi("G-major")).toBe(67);
    expect(getTonalityReferenceMidi("F-major")).toBe(65);
    expect(getTonalityReferenceMidi("A-minor")).toBe(69);
    expect(getTonalityReferenceMidi("Bb-major")).toBe(70);
    expect(getTonalityReferenceMidi("F#-major")).toBe(66);
  });

  it("genera la escala diatónica correcta de cada tonalidad", () => {
    expect(getEarScale(getEarTonality("C-major")).map((note) => note.label)).toEqual(
      ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"],
    );
    expect(getEarScale(getEarTonality("D-major")).map((note) => note.label)).toEqual(
      ["Re", "Mi", "Fa♯", "Sol", "La", "Si", "Do♯"],
    );
    expect(getEarScale(getEarTonality("D-major")).map((note) => note.pitchClass)).toEqual(
      [2, 4, 6, 7, 9, 11, 1],
    );
    expect(getEarScale(getEarTonality("Bb-major")).map((note) => note.label)).toEqual(
      ["Si♭", "Do", "Re", "Mi♭", "Fa", "Sol", "La"],
    );
    expect(getEarScale(getEarTonality("F#-major")).map((note) => note.label)).toEqual(
      ["Fa♯", "Sol♯", "La♯", "Si", "Do♯", "Re♯", "Mi♯"],
    );
    expect(getEarScale(getEarTonality("D-minor")).map((note) => note.label)).toEqual(
      ["Re", "Mi", "Fa", "Sol", "La", "Si♭", "Do"],
    );
    expect(getEarScale(getEarTonality("C-minor")).map((note) => note.label)).toEqual(
      ["Do", "Re", "Mi♭", "Fa", "Sol", "La♭", "Si♭"],
    );
    expect(getEarScale(getEarTonality("D#-minor")).map((note) => note.label)).toEqual(
      ["Re♯", "Mi♯", "Fa♯", "Sol♯", "La♯", "Si", "Do♯"],
    );
  });

  it("todas las escalas tienen siete clases de altura y siete nombres únicos", () => {
    for (const tonality of EAR_TONALITIES) {
      const scale = getEarScale(tonality);
      expect(scale).toHaveLength(7);
      expect(new Set(scale.map((note) => note.pitchClass)).size).toBe(7);
      expect(new Set(scale.map((note) => note.label)).size).toBe(7);
      expect(scale[0].pitchClass).toBe(tonality.tonicPc);
      expect(scale[0].label).toBe(tonality.tonicLabel);
      for (const note of scale) {
        expect(note.label).toMatch(/^(Do|Re|Mi|Fa|Sol|La|Si)[♯♭]*$/);
      }
    }
  });
});

describe("catálogo de notas e intervalos", () => {
  it("define 12 clases de altura únicas con nombres canónicos", () => {
    expect(EAR_NOTE_TARGETS).toHaveLength(12);
    expect(new Set(EAR_NOTE_TARGETS.map((note) => note.id)).size).toBe(12);
    expect(new Set(EAR_NOTE_TARGETS.map((note) => note.pitchClass)).size).toBe(12);
    expect(new Set(EAR_NOTE_TARGETS.map((note) => note.midi)).size).toBe(12);
    expect(EAR_NOTE_TARGETS.some((note) => note.id === "Cb")).toBe(false);
  });

  it("limita las notas del ejercicio a la escala de la tonalidad", () => {
    const dMajor = getEarNoteTargetsForTonality("D-major");
    expect(dMajor.map((note) => note.id)).toEqual([
      "D",
      "E",
      "F#",
      "G",
      "A",
      "B",
      "C#",
    ]);
    expect(dMajor.map((note) => note.label)).toEqual([
      "Re",
      "Mi",
      "Fa♯",
      "Sol",
      "La",
      "Si",
      "Do♯",
    ]);
    const dMajorIds = new Set(dMajor.map((note) => note.id));
    for (const forbidden of ["A#", "F", "C", "D#", "G#"]) {
      expect(dMajorIds.has(forbidden)).toBe(false);
    }

    const flatMajor = getEarNoteTargetsForTonality("Bb-major");
    expect(flatMajor.map((note) => note.label)).toEqual([
      "Si♭",
      "Do",
      "Re",
      "Mi♭",
      "Fa",
      "Sol",
      "La",
    ]);
  });

  it("define los doce intervalos y limita el conjunto según la dificultad", () => {
    expect(EAR_INTERVALS).toHaveLength(12);
    expect(new Set(EAR_INTERVALS.map((interval) => interval.id)).size).toBe(12);
    expect(new Set(EAR_INTERVALS.map((interval) => interval.semitones)).size).toBe(
      12,
    );

    const expectedCounts: Record<Difficulty, number> = {
      easy: 5,
      normal: 7,
      expert: 12,
    };
    for (const difficulty of ["easy", "normal", "expert"] as const) {
      const intervals = getEarIntervals(difficulty);
      expect(intervals).toHaveLength(expectedCounts[difficulty]);
      expect(new Set(intervals.map((interval) => interval.id)).size).toBe(
        expectedCounts[difficulty],
      );
    }
  });

  it("elige el conjunto de objetivos según modo y ajustes", () => {
    expect(getEarTargets(DEFAULT_EAR_SETTINGS)).toHaveLength(7);
    expect(
      getEarTargets({ ...DEFAULT_EAR_SETTINGS, tonality: "D-major" }),
    ).toEqual(getEarNoteTargetsForTonality("D-major"));
    expect(
      getEarTargets({
        mode: "interval",
        difficulty: "easy",
        tonality: "C-major",
      }),
    ).toHaveLength(5);
  });
});

describe("preguntas de entrenamiento auditivo", () => {
  it("genera preguntas de nota limitadas a la escala de la tonalidad", () => {
    const rng = createSeededRng(42);
    for (const tonality of EAR_TONALITIES) {
      for (const difficulty of ["easy", "normal", "expert"] as const) {
        const settings: EarTrainingSettings = {
          mode: "note",
          difficulty,
          tonality: tonality.id as EarTrainingSettings["tonality"],
        };
        const pool = getEarNoteTargetsForTonality(tonality.id);
        expect(pool).toHaveLength(7);
        const poolIds = new Set(pool.map((target) => target.id));
        const poolLabels = new Set(pool.map((target) => target.label));
        for (const target of pool) {
          const question = createEarQuestion(
            settings,
            target.id,
            rng,
            `note-${tonality.id}-${target.id}`,
          );
          expect(question.kind).toBe("ear-note");
          expect(question.options).toHaveLength(OPTION_COUNTS[difficulty]);
          expect(new Set(question.options.map((option) => option.id)).size).toBe(
            question.options.length,
          );
          for (const option of question.options) {
            expect(poolIds.has(option.id)).toBe(true);
            expect(poolLabels.has(option.label)).toBe(true);
          }
          expect(question.options.some((option) => option.id === target.id)).toBe(
            true,
          );
          expect(question.correctAnswerId).toBe(target.id);
          expect(question.correctLabel).toBe(target.label);
          expect(question.notes).toEqual([target.midi]);
          expect(question.prompt).toBe("¿Qué nota suena?");
        }
      }
    }
  });

  it("en Re mayor nunca ofrece ni suena La♯, Fa natural ni Do natural", () => {
    const rng = createSeededRng(123);
    const settings: EarTrainingSettings = {
      mode: "note",
      difficulty: "expert",
      tonality: "D-major",
    };
    const allowedIds = new Set(["D", "E", "F#", "G", "A", "B", "C#"]);
    const seenIds = new Set<string>();
    let session = createEarSession(settings, rng);
    for (let index = 0; index < 40; index += 1) {
      if (session.question.kind !== "ear-note") {
        throw new Error("Se esperaba una pregunta de nota");
      }
      const { question } = session;
      seenIds.add(question.target.id);
      for (const option of question.options) {
        expect(allowedIds.has(option.id)).toBe(true);
        expect(typeof option.label).toBe("string");
      }
      for (const midi of question.notes) {
        expect(allowedIds.has(question.target.id)).toBe(true);
        expect(midi).toBe(question.target.midi);
      }
      expect(question.options.some((option) => option.id === "A#")).toBe(false);
      session = advanceEarSession(
        submitEarAnswer(session, session.question.correctAnswerId),
      );
    }
    expect(seenIds.size).toBeGreaterThan(4);
    for (const id of seenIds) {
      expect(allowedIds.has(id)).toBe(true);
    }
  });

  it("genera preguntas de intervalo ascendente con la distancia correcta", () => {
    const rng = createSeededRng(7);
    for (const difficulty of ["easy", "normal", "expert"] as const) {
      const settings: EarTrainingSettings = {
        mode: "interval",
        difficulty,
        tonality: "C-major",
      };
      for (const interval of getEarIntervals(difficulty)) {
        const question = createEarQuestion(
          settings,
          interval.id,
          rng,
          `interval-${interval.id}`,
        );
        expect(question.kind).toBe("ear-interval");
        if (question.kind !== "ear-interval") {
          throw new Error("Se esperaba una pregunta de intervalo");
        }
        expect(question.options).toHaveLength(OPTION_COUNTS[difficulty]);
        expect(new Set(question.options.map((option) => option.id)).size).toBe(
          question.options.length,
        );
        expect(question.correctAnswerId).toBe(interval.id);
        expect(question.options.some((option) => option.id === interval.id)).toBe(
          true,
        );
        const [root, top] = question.notes;
        expect(top - root).toBe(interval.semitones);
        expect(root).toBeGreaterThanOrEqual(REFERENCE_MIDI);
        expect(root).toBeLessThanOrEqual(REFERENCE_MIDI + 4);
      }
    }
  });

  it("rechaza objetivos desconocidos o fuera de la escala activa", () => {
    const rng = createSeededRng(1);
    expect(() =>
      createEarQuestion(DEFAULT_EAR_SETTINGS, "C#", rng, "invalid-note"),
    ).toThrow(/Nota desconocida/);
    expect(() =>
      createEarQuestion(
        { ...DEFAULT_EAR_SETTINGS, tonality: "D-major" },
        "A#",
        rng,
        "invalid-d-major",
      ),
    ).toThrow(/Nota desconocida/);
    expect(() =>
      createEarQuestion(
        { ...DEFAULT_EAR_SETTINGS, mode: "interval", difficulty: "easy" },
        "TT",
        rng,
        "invalid-interval",
      ),
    ).toThrow(/Intervalo desconocido/);
  });

  it("aplica la grafía, la escala y el consejo de la tonalidad elegida", () => {
    const rng = createSeededRng(17);
    const flatSettings: EarTrainingSettings = {
      ...DEFAULT_EAR_SETTINGS,
      difficulty: "expert",
      tonality: "Bb-major",
    };
    const flatQuestion = createEarQuestion(
      flatSettings,
      "A#",
      rng,
      "flat-note",
    );
    expect(flatQuestion.kind).toBe("ear-note");
    expect(flatQuestion.correctLabel).toBe("Si♭");
    expect(
      flatQuestion.options.find((option) => option.id === "A#")?.label,
    ).toBe("Si♭");
    expect(flatQuestion.options.map((option) => option.label)).not.toContain(
      "La♯",
    );
    if (flatQuestion.kind !== "ear-note") {
      throw new Error("Se esperaba una pregunta de nota");
    }
    expect(getEarFeedback(flatQuestion, false).tip).toContain(
      "Si♭ es la tónica",
    );

    const sharpQuestion = createEarQuestion(
      { ...DEFAULT_EAR_SETTINGS, tonality: "G-major" },
      "G",
      rng,
      "g-note",
    );
    if (sharpQuestion.kind !== "ear-note") {
      throw new Error("Se esperaba una pregunta de nota");
    }
    expect(sharpQuestion.correctLabel).toBe("Sol");
    expect(sharpQuestion.target.tip).toContain("es la tónica");
    const nonTonic = createEarQuestion(
      { ...DEFAULT_EAR_SETTINGS, tonality: "G-major" },
      "C",
      rng,
      "c-note",
    );
    if (nonTonic.kind !== "ear-note") {
      throw new Error("Se esperaba una pregunta de nota");
    }
    expect(nonTonic.target.tip).toContain("7 semitonos por debajo de Sol");
    expect(
      getEarNoteTargetsForTonality("G-major").some(
        (target) => target.id === "F#",
      ),
    ).toBe(true);
    expect(
      getEarNoteTargetsForTonality("G-major").some(
        (target) => target.id === "F",
      ),
    ).toBe(false);
  });

  it("produce secuencias de opciones estables con la misma semilla", () => {
    const settings: EarTrainingSettings = {
      ...DEFAULT_EAR_SETTINGS,
      difficulty: "expert",
    };
    const first = createEarQuestion(
      settings,
      "G",
      createSeededRng(99),
      "key",
    );
    const second = createEarQuestion(
      settings,
      "G",
      createSeededRng(99),
      "key",
    );
    expect(second).toEqual(first);
  });
});

describe("feedback del entrenamiento auditivo", () => {
  const rng = createSeededRng(3);

  it("explica la nota correcta y ofrece un consejo solo al fallar", () => {
    const question = createEarQuestion(
      DEFAULT_EAR_SETTINGS,
      "E",
      rng,
      "note-E",
    );
    const correct = getEarFeedback(question, true);
    expect(correct).toEqual({
      tone: "correct",
      title: "¡Muy bien!",
      detail: "Era Mi.",
      tip: null,
    });

    const incorrect = getEarFeedback(question, false);
    expect(incorrect.tone).toBe("incorrect");
    expect(incorrect.title).toBe("Casi");
    expect(incorrect.detail).toContain("Mi");
    expect(incorrect.tip).toContain("Mi");
  });

  it("describe intervalos con su número de semitonos y tritono", () => {
    const intervalSettings: EarTrainingSettings = {
      mode: "interval",
      difficulty: "expert",
      tonality: "C-major",
    };
    const tritone = createEarQuestion(
      intervalSettings,
      "TT",
      rng,
      "interval-TT",
    );
    const feedback = getEarFeedback(tritone, false);
    expect(feedback.detail).toBe(
      "La respuesta correcta era un tritono (6 semitonos).",
    );
    expect(feedback.tip).toContain("6 semitonos");

    const minorSecond = createEarQuestion(
      intervalSettings,
      "m2",
      rng,
      "interval-m2",
    );
    expect(getEarFeedback(minorSecond, true).detail).toBe(
      "Era una 2.ª menor (1 semitono).",
    );
  });
});

describe("sesión de entrenamiento auditivo", () => {
  it("registra aciertos, errores y rachas sin contar dos veces la misma respuesta", () => {
    let session = createEarSession(
      { ...DEFAULT_EAR_SETTINGS, difficulty: "easy" },
      createSeededRng(11),
    );
    expect(session.questionNumber).toBe(1);
    expect(session.stats).toEqual({
      answered: 0,
      correct: 0,
      incorrect: 0,
      streak: 0,
      bestStreak: 0,
    });
    expect(advanceEarSession(session)).toBe(session);

    const correct = submitEarAnswer(session, session.question.correctAnswerId);
    expect(correct.wasCorrect).toBe(true);
    expect(correct.stats).toEqual({
      answered: 1,
      correct: 1,
      incorrect: 0,
      streak: 1,
      bestStreak: 1,
    });
    const sameAgain = submitEarAnswer(correct, "wrong");
    expect(sameAgain).toBe(correct);

    session = advanceEarSession(correct);
    expect(session.questionNumber).toBe(2);
    expect(session.selectedAnswerId).toBeNull();
    expect(session.wasCorrect).toBeNull();
    expect(session.question.key).not.toBe(correct.question.key);

    const wrongId =
      session.question.options.find(
        (option) => option.id !== session.question.correctAnswerId,
      )?.id ?? "missing";
    const wrong = submitEarAnswer(session, wrongId);
    expect(wrong.wasCorrect).toBe(false);
    expect(wrong.stats).toEqual({
      answered: 2,
      correct: 1,
      incorrect: 1,
      streak: 0,
      bestStreak: 1,
    });

    session = advanceEarSession(wrong);
    const correctAgain = submitEarAnswer(
      session,
      session.question.correctAnswerId,
    );
    expect(correctAgain.stats.streak).toBe(1);
    expect(correctAgain.stats.bestStreak).toBe(1);
  });

  it("mantiene una racha creciente y finaliza la sesión", () => {
    let session = createEarSession(
      { ...DEFAULT_EAR_SETTINGS, difficulty: "easy" },
      createSeededRng(22),
    );
    for (let index = 0; index < 3; index += 1) {
      session = submitEarAnswer(session, session.question.correctAnswerId);
      session = advanceEarSession(session);
    }
    expect(session.stats).toEqual({
      answered: 3,
      correct: 3,
      incorrect: 0,
      streak: 3,
      bestStreak: 3,
    });

    const finished = finishEarSession(session);
    expect(finished.finished).toBe(true);
    expect(finishEarSession(finished)).toBe(finished);
    expect(submitEarAnswer(finished, "C")).toBe(finished);
    expect(advanceEarSession(finished)).toBe(finished);
  });

  it("reparte los objetivos de forma equilibrada antes de repetir", () => {
    const settings: EarTrainingSettings = {
      ...DEFAULT_EAR_SETTINGS,
      difficulty: "normal",
      tonality: "D-major",
    };
    let session = createEarSession(settings, createSeededRng(5));
    const observed: string[] = [];
    for (let index = 0; index < 7; index += 1) {
      if (session.question.kind !== "ear-note") {
        throw new Error("Se esperaba una pregunta de nota");
      }
      observed.push(session.question.target.id);
      session = submitEarAnswer(session, session.question.correctAnswerId);
      session = advanceEarSession(session);
    }
    expect(new Set(observed).size).toBe(7);
    expect(new Set(observed)).toEqual(new Set(["D", "E", "F#", "G", "A", "B", "C#"]));
  });
});

describe("audio local del entrenamiento auditivo", () => {
  it("calcula frecuencias con La4 = 440 Hz", () => {
    expect(midiToFrequency(69)).toBe(440);
    expect(midiToFrequency(81)).toBeCloseTo(880, 6);
    expect(midiToFrequency(57)).toBeCloseTo(220, 6);
    expect(midiToFrequency(60)).toBeCloseTo(261.625565, 4);
  });

  it("construye una nota y un intervalo ascendente con tiempos válidos", () => {
    const note = buildNoteTones(60);
    expect(note).toHaveLength(1);
    expect(note[0]).toMatchObject({ midi: 60, start: 0 });
    expect(note[0].duration).toBeGreaterThan(0);

    const interval = buildIntervalTones(60, 7);
    expect(interval).toHaveLength(2);
    expect(interval[0].midi).toBe(60);
    expect(interval[1].midi).toBe(67);
    expect(interval[1].start).toBeGreaterThan(
      interval[0].start + interval[0].duration,
    );
  });

  it("genera cues muy breves y distintos para acierto y error", () => {
    const correct = buildFeedbackTones(true);
    const incorrect = buildFeedbackTones(false);
    expect(correct).toHaveLength(2);
    expect(incorrect).toHaveLength(2);
    for (const tone of [...correct, ...incorrect]) {
      expect(tone.duration).toBeGreaterThan(0);
      expect(tone.start + tone.duration).toBeLessThanOrEqual(0.2);
    }
    expect(correct[1].midi).toBeGreaterThan(correct[0].midi);
    expect(incorrect[1].midi).toBeLessThan(incorrect[0].midi);
    expect(correct.map((tone) => tone.midi)).not.toEqual(
      incorrect.map((tone) => tone.midi),
    );
  });

  it("deriva los tonos de cada tipo de pregunta y de las referencias", () => {
    const rng = createSeededRng(13);
    const noteQuestion = createEarQuestion(
      DEFAULT_EAR_SETTINGS,
      "A",
      rng,
      "n",
    );
    expect(getEarQuestionTones(noteQuestion)).toEqual(buildNoteTones(69));

    const intervalQuestion = createEarQuestion(
      {
        mode: "interval",
        difficulty: "normal",
        tonality: "C-major",
      },
      "P5",
      rng,
      "i",
    );
    if (intervalQuestion.kind !== "ear-interval") {
      throw new Error("Se esperaba una pregunta de intervalo");
    }
    const [root, top] = intervalQuestion.notes;
    expect(getEarQuestionTones(intervalQuestion)).toEqual(
      buildIntervalTones(root, top - root),
    );

    expect(getEarReferenceTones()).toEqual(buildNoteTones(REFERENCE_MIDI));
    expect(getEarReferenceTones("G-major")).toEqual(buildNoteTones(67));
    expect(getEarReferenceTones("Bb-major")).toEqual(buildNoteTones(70));
    expect(
      getEarPreviewTones({ mode: "note", tonality: "G-major" }),
    ).toEqual(buildNoteTones(67));
    expect(getEarPreviewTones()).toEqual(
      buildIntervalTones(REFERENCE_MIDI, 7),
    );
  });
});
