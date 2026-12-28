"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  PlayIcon,
  RotateIcon,
  SparklesIcon,
  TrophyIcon,
} from "@/components/ui/Icons";
import { AnswerOptions } from "@/components/practice/AnswerOptions";
import { FeedbackBanner } from "@/components/practice/FeedbackBanner";
import { SessionStatsGrid } from "@/components/practice/SessionStatsGrid";
import { SessionSummary } from "@/components/practice/SessionSummary";
import type { SessionStats } from "@/lib/exercises/types";
import {
  playFeedbackCue,
  startClickTrack,
  stopClickTrack,
  unlockAudio,
} from "@/lib/audio/synth";
import {
  getFigure,
  getTimeSignature,
  type FigureId,
} from "@/lib/rhythm/figures";
import { buildPatternChoiceQuestion, type RhythmQuestion } from "@/lib/rhythm/levels";
import { generateTapPattern, type RhythmPattern } from "@/lib/rhythm/patterns";
import {
  figureReviewKey,
  type RhythmReviewOutcome,
} from "@/lib/rhythm/review";
import type { RhythmSettings } from "@/lib/rhythm/settings";
import {
  buildClickSchedule,
  evaluateTapTiming,
  expectedTapOffsets,
  type TapEvaluation,
} from "@/lib/rhythm/timing";
import { RhythmDiagram } from "./RhythmDiagram";

const DEFAULT_TOTAL_ROUNDS = 6;

interface RhythmTapRunnerProps {
  settings: RhythmSettings;
  totalRounds?: number;
  onExit: () => void;
  onRepeat: () => void;
  onAnswer: (
    correct: boolean,
    stats: SessionStats,
    reviewOutcomes: readonly RhythmReviewOutcome[],
  ) => void;
}

const EMPTY_STATS: SessionStats = {
  answered: 0,
  correct: 0,
  incorrect: 0,
  streak: 0,
  bestStreak: 0,
};

function updateStats(previous: SessionStats, correct: boolean): SessionStats {
  const streak = correct ? previous.streak + 1 : 0;
  return {
    answered: previous.answered + 1,
    correct: previous.correct + (correct ? 1 : 0),
    incorrect: previous.incorrect + (correct ? 0 : 1),
    streak,
    bestStreak: Math.max(previous.bestStreak, streak),
  };
}

function RhythmSessionSummary({
  eyebrow,
  modeLabel,
  stats,
  totalRounds,
  onRepeat,
  onExit,
}: {
  eyebrow: string;
  modeLabel: string;
  stats: SessionStats;
  totalRounds: number;
  onRepeat: () => void;
  onExit: () => void;
}) {
  const answered = stats.answered > 0;
  return (
    <SessionSummary
      eyebrow={eyebrow}
      title={answered ? "Sesión rítmica completada" : "Sesión sin respuestas"}
      description={
        answered
          ? `Has trabajado ${stats.answered} de ${totalRounds} patrones con ${stats.correct} ${stats.correct === 1 ? "acierto" : "aciertos"} en modo ${modeLabel}. Puedes repetir con el mismo ajuste o cambiar el tempo y la tolerancia.`
          : `No llegaste a completar ningún patrón. Puedes volver a intentarlo cuando quieras en modo ${modeLabel}.`
      }
      stats={stats}
      icon={
        answered ? (
          <TrophyIcon className="h-8 w-8" />
        ) : (
          <SparklesIcon className="h-8 w-8" />
        )
      }
    >
      <Button size="lg" onClick={onRepeat}>
        <RotateIcon className="h-4 w-4" />
        Repetir sesión
      </Button>
      <Button variant="secondary" size="lg" onClick={onExit}>
        Cambiar ajustes
      </Button>
    </SessionSummary>
  );
}

export function RhythmTapRunner(props: RhythmTapRunnerProps) {
  return props.settings.answerMode === "tap" ? (
    <TapPatternRunner {...props} />
  ) : (
    <PatternChoiceRunner {...props} />
  );
}

/* -------------------------------------------------------------------------- */
/*                           Modo opción múltiple                             */
/* -------------------------------------------------------------------------- */

function createChoiceRound(
  settings: RhythmSettings,
  round: number,
): RhythmQuestion {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const pattern = generateTapPattern(
      settings.timeSignature,
      1,
      settings.difficulty,
      Math.random,
    );
    const question = buildPatternChoiceQuestion(
      pattern,
      Math.random,
      `choice-${round}-${attempt}`,
    );
    if (question) return question;
  }
  const fallbackPattern = generateTapPattern(
    settings.timeSignature,
    1,
    "easy",
    Math.random,
  );
  const question = buildPatternChoiceQuestion(
    fallbackPattern,
    Math.random,
    `choice-${round}-fallback`,
  );
  if (question) return question;
  throw new Error("No se pudo generar una pregunta de lectura rítmica");
}

function PatternChoiceRunner({
  settings,
  totalRounds = DEFAULT_TOTAL_ROUNDS,
  onExit,
  onRepeat,
  onAnswer,
}: RhythmTapRunnerProps) {
  const [round, setRound] = useState(1);
  const [question, setQuestion] = useState<RhythmQuestion>(() =>
    createChoiceRound(settings, 1),
  );
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(
    null,
  );
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [stats, setStats] = useState<SessionStats>(EMPTY_STATS);
  const [finished, setFinished] = useState(false);

  if (finished) {
    return (
      <RhythmSessionSummary
        eyebrow="Lectura a tempo · Opción múltiple"
        modeLabel="opción múltiple"
        stats={stats}
        totalRounds={totalRounds}
        onRepeat={onRepeat}
        onExit={onExit}
      />
    );
  }

  const answered = selectedAnswerId !== null;
  const feedback =
    wasCorrect === null
      ? null
      : {
          tone: wasCorrect ? ("correct" as const) : ("incorrect" as const),
          title: wasCorrect ? "¡Muy bien!" : "Casi",
          detail: wasCorrect
            ? question.explanation
            : `La secuencia correcta es «${question.correctLabel}». ${question.explanation}`,
          tip: wasCorrect
            ? null
            : "Lee el patrón de izquierda a derecha y fíjate en la forma de cada figura.",
        };

  const handleSelect = (answerId: string) => {
    if (answered) return;
    const correct = answerId === question.correctAnswerId;
    const nextStats = updateStats(stats, correct);
    setSelectedAnswerId(answerId);
    setWasCorrect(correct);
    setStats(nextStats);
    playFeedbackCue(correct);
    onAnswer(
      correct,
      nextStats,
      question.reviewKey
        ? [{ key: question.reviewKey, correct }]
        : [],
    );
  };

  const handleAdvance = () => {
    if (!answered) return;
    if (round >= totalRounds) {
      setFinished(true);
      return;
    }
    const nextRound = round + 1;
    setRound(nextRound);
    setQuestion(createChoiceRound(settings, nextRound));
    setSelectedAnswerId(null);
    setWasCorrect(null);
  };

  return (
    <div>
      <header className="mb-6 sm:mb-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">Lectura a tempo · Opción múltiple</p>
            <h1 className="mt-2 font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-4xl">
              Patrón {round} de {totalRounds}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              Lee el patrón escrito y elige qué secuencia de figuras lo
              describe, de izquierda a derecha.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onExit}
            className="shrink-0 border border-line bg-surface/75"
          >
            Salir
          </Button>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <span className="whitespace-nowrap text-xs font-medium text-muted">
            Patrón {round} de {totalRounds}
          </span>
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"
            role="progressbar"
            aria-label="Progreso de la lectura rítmica"
            aria-valuemin={0}
            aria-valuemax={totalRounds}
            aria-valuenow={stats.answered}
          >
            <div
              className="h-full rounded-full bg-accent-solid transition-[width] duration-300"
              style={{
                width: `${Math.min(100, (stats.answered / totalRounds) * 100)}%`,
              }}
            />
          </div>
        </div>
      </header>

      <div className="mb-5">
        <SessionStatsGrid stats={stats} />
      </div>

      <section
        key={question.id}
        className="card animate-question relative overflow-hidden"
        aria-label="Patrón rítmico"
      >
        <div
          className="hero-glow pointer-events-none absolute inset-x-0 top-0 h-56 opacity-80"
          aria-hidden="true"
        />
        <div className="relative px-5 pb-2 pt-6 sm:px-8 sm:pt-8">
          <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-3xl">
            {question.prompt}
          </h2>
          <div className="mt-2 rounded-2xl border border-line/60 bg-bg/30 px-2 py-2 sm:px-4">
            <RhythmDiagram
              figures={question.figures}
              timeSignature={question.timeSignature}
              measures={1}
              measureTicks={question.measureTicks ?? undefined}
              label={`Patrón rítmico en ${question.timeSignature ?? "compás"}. ${question.prompt}`}
            />
          </div>
        </div>

        <div className="relative border-t border-line/65 bg-bg/25 px-5 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-6">
          <AnswerOptions
            options={question.options}
            selectedAnswerId={selectedAnswerId}
            correctAnswerId={question.correctAnswerId}
            onSelect={handleSelect}
          />

          {feedback && (
            <FeedbackBanner
              key={`${question.id}-${selectedAnswerId}`}
              feedback={feedback}
            />
          )}

          {answered && (
            <div className="mt-5 flex justify-end">
              <Button
                size="lg"
                onClick={handleAdvance}
                className="w-full sm:w-auto sm:min-w-[190px]"
              >
                {round >= totalRounds ? "Ver resumen" : "Siguiente patrón"}
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Modo pulsando                                 */
/* -------------------------------------------------------------------------- */

type TapPhase = "ready" | "running" | "feedback" | "finished";
type TapStage = "countin" | "playing";

interface StartInfo {
  readonly startedAtMs: number;
  readonly patternStartMs: number;
  readonly finishAtMs: number;
  readonly finishTimer: number;
  readonly beatMs: number;
  readonly expected: readonly { readonly figureId: FigureId; readonly expectedMs: number }[];
}

function statusLabel(
  hit: boolean,
  status: "on-time" | "early" | "late" | "missed",
  offsetMs: number | null,
): string {
  if (!hit || offsetMs === null) return "Sin tocar";
  if (status === "early") {
    return `Pronto (${Math.abs(Math.round(offsetMs))} ms antes)`;
  }
  if (status === "late") return `Tarde (+${Math.round(offsetMs)} ms)`;
  return "A tiempo";
}

function TapPatternRunner({
  settings,
  totalRounds = DEFAULT_TOTAL_ROUNDS,
  onExit,
  onRepeat,
  onAnswer,
}: RhythmTapRunnerProps) {
  const [round, setRound] = useState(1);
  const [pattern, setPattern] = useState<RhythmPattern>(() =>
    generateTapPattern(
      settings.timeSignature,
      settings.measures,
      settings.difficulty,
      Math.random,
    ),
  );
  const [phase, setPhase] = useState<TapPhase>("ready");
  const [stats, setStats] = useState<SessionStats>(EMPTY_STATS);
  const [visual, setVisual] = useState<{
    readonly progress: number;
    readonly stage: TapStage;
    readonly label: string;
  } | null>(null);
  const [evaluation, setEvaluation] = useState<TapEvaluation | null>(null);
  const [resultFigures, setResultFigures] = useState<readonly FigureId[]>([]);
  const [tapCount, setTapCount] = useState(0);
  const [tapFlash, setTapFlash] = useState(0);
  const [audioWarning, setAudioWarning] = useState(false);

  const phaseRef = useRef<TapPhase>("ready");
  const tapsRef = useRef<number[]>([]);
  const startInfoRef = useRef<StartInfo | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastVisualUpdateRef = useRef(0);
  const finishGuardRef = useRef(false);

  const cleanupTimers = useCallback(() => {
    if (startInfoRef.current) {
      window.clearTimeout(startInfoRef.current.finishTimer);
      startInfoRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopClickTrack();
  }, []);

  useEffect(() => {
    return () => {
      cleanupTimers();
    };
  }, [cleanupTimers]);

  const finishRound = useCallback(() => {
    if (finishGuardRef.current) return;
    finishGuardRef.current = true;
    const info = startInfoRef.current;
    if (!info) return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopClickTrack();
    const evaluationResult = evaluateTapTiming(
      tapsRef.current,
      info.expected.map((item) => item.expectedMs),
      settings.toleranceMs,
    );
    setEvaluation(evaluationResult);
    setResultFigures(info.expected.map((item) => item.figureId));
    setPhase("feedback");
    phaseRef.current = "feedback";

    const outcomesByFigure = new Map<string, boolean>();
    info.expected.forEach((item, index) => {
      const key = figureReviewKey(item.figureId);
      const hit = evaluationResult.results[index]?.hit ?? false;
      const previous = outcomesByFigure.get(key);
      outcomesByFigure.set(key, previous === undefined ? hit : previous && hit);
    });
    const outcomes: RhythmReviewOutcome[] = [...outcomesByFigure.entries()].map(
      ([key, correct]) => ({ key, correct }),
    );
    const nextStats = updateStats(stats, evaluationResult.correct);
    setStats(nextStats);
    playFeedbackCue(evaluationResult.correct);
    onAnswer(evaluationResult.correct, nextStats, outcomes);
  }, [onAnswer, settings.toleranceMs, stats]);

  const handleTap = useCallback(() => {
    if (phaseRef.current !== "running") return;
    const info = startInfoRef.current;
    if (!info) return;
    const now = performance.now();
    if (now < info.patternStartMs - settings.toleranceMs - 60) return;
    if (now > info.finishAtMs) return;
    tapsRef.current.push(now);
    setTapCount(tapsRef.current.length);
    setTapFlash((value) => value + 1);
  }, [settings.toleranceMs]);

  useEffect(() => {
    if (phase !== "running") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" && event.code !== "Enter") return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      if (!event.repeat) handleTap();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, handleTap]);

  const startRound = () => {
    unlockAudio();
    cleanupTimers();
    tapsRef.current = [];
    finishGuardRef.current = false;
    setEvaluation(null);
    setResultFigures([]);
    setTapCount(0);
    setAudioWarning(false);

    const meter = getTimeSignature(settings.timeSignature);
    const schedule = buildClickSchedule(
      settings.timeSignature,
      settings.bpm,
      pattern.measures,
      1,
    );
    const tailMs = Math.max(400, settings.toleranceMs + 180);
    const timing = startClickTrack(
      schedule.events.map((event) => ({
        offsetSeconds: event.offsetSeconds,
        accent: event.accent,
      })),
      schedule.patternStartSeconds +
        schedule.patternDurationSeconds +
        tailMs / 1000,
    );
    if (!timing) setAudioWarning(true);
    const startedAtMs = timing?.startedAtMs ?? performance.now() + 120;
    const patternStartMs =
      startedAtMs + schedule.patternStartSeconds * 1000;
    const patternEndMs =
      patternStartMs + schedule.patternDurationSeconds * 1000;
    const finishAtMs = patternEndMs + tailMs;
    const expected = expectedTapOffsets(pattern, settings.bpm).map(
      (item) => ({
        figureId: pattern.figures[item.figureIndex],
        expectedMs: patternStartMs + item.offsetSeconds * 1000,
      }),
    );

    const finishTimer = window.setTimeout(
      () => finishRound(),
      Math.max(0, finishAtMs - performance.now()),
    );
    startInfoRef.current = {
      startedAtMs,
      patternStartMs,
      finishAtMs,
      finishTimer,
      beatMs: schedule.beatSeconds * 1000,
      expected,
    };

    setPhase("running");
    phaseRef.current = "running";
    setVisual({ progress: 0, stage: "countin", label: "Entrada" });

    const countInBeats = meter.numerator;
    const totalWindowMs = Math.max(1, finishAtMs - startedAtMs);
    const tick = (now: number) => {
      const info = startInfoRef.current;
      if (!info || phaseRef.current !== "running") return;
      if (now - lastVisualUpdateRef.current >= 40) {
        lastVisualUpdateRef.current = now;
        const totalProgress = Math.min(
          1,
          Math.max(0, (now - info.startedAtMs) / totalWindowMs),
        );
        if (now < info.patternStartMs) {
          const elapsed = Math.max(0, now - info.startedAtMs);
          const beatIndex = Math.min(
            countInBeats,
            Math.floor(elapsed / info.beatMs) + 1,
          );
          setVisual({
            progress: totalProgress,
            stage: "countin",
            label: `Entrada · ${beatIndex} de ${countInBeats}`,
          });
        } else {
          setVisual({
            progress: totalProgress,
            stage: "playing",
            label: "¡Ahora! Toca una vez por figura",
          });
        }
      }
      if (now >= info.finishAtMs) {
        rafRef.current = null;
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleAdvance = () => {
    cleanupTimers();
    finishGuardRef.current = false;
    if (round >= totalRounds) {
      setPhase("finished");
      phaseRef.current = "finished";
      setEvaluation(null);
      return;
    }
    const nextRound = round + 1;
    setRound(nextRound);
    setPattern(
      generateTapPattern(
        settings.timeSignature,
        settings.measures,
        settings.difficulty,
        Math.random,
      ),
    );
    setEvaluation(null);
    setResultFigures([]);
    setTapCount(0);
    setVisual(null);
    setPhase("ready");
    phaseRef.current = "ready";
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  if (phase === "finished") {
    return (
      <RhythmSessionSummary
        eyebrow="Lectura a tempo"
        modeLabel="pulsando a tempo"
        stats={stats}
        totalRounds={totalRounds}
        onRepeat={onRepeat}
        onExit={onExit}
      />
    );
  }

  const meter = getTimeSignature(settings.timeSignature);

  return (
    <div>
      <header className="mb-6 sm:mb-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">Lectura a tempo</p>
            <h1 className="mt-2 font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-4xl">
              Patrón {round} de {totalRounds}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              Sigue el metrónomo y toca una vez por cada figura. Los silencios
              no se tocan: espera su duración manteniendo el pulso.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              cleanupTimers();
              onExit();
            }}
            className="shrink-0 border border-line bg-surface/75"
          >
            Salir
          </Button>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <span className="whitespace-nowrap text-xs font-medium text-muted">
            Patrón {round} de {totalRounds}
          </span>
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"
            role="progressbar"
            aria-label="Progreso de la lectura a tempo"
            aria-valuemin={0}
            aria-valuemax={totalRounds}
            aria-valuenow={stats.answered}
          >
            <div
              className="h-full rounded-full bg-accent-solid transition-[width] duration-300"
              style={{
                width: `${Math.min(100, (stats.answered / totalRounds) * 100)}%`,
              }}
            />
          </div>
        </div>
      </header>

      <div className="mb-5">
        <SessionStatsGrid stats={stats} />
      </div>

      <section
        key={round}
        className="card animate-question relative overflow-hidden"
        aria-label="Lectura rítmica a tempo"
      >
        <div
          className="hero-glow pointer-events-none absolute inset-x-0 top-0 h-56 opacity-80"
          aria-hidden="true"
        />
        <div className="relative px-5 pb-2 pt-6 sm:px-8 sm:pt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-3xl">
              Lee y toca este ritmo
            </h2>
            <span className="rounded-full border border-line bg-surface/75 px-3 py-1 text-[11px] font-semibold text-muted sm:text-xs">
              {settings.timeSignature} · {settings.bpm} BPM · tolerancia ±
              {Math.round(settings.toleranceMs / 10) / 100} s
            </span>
          </div>
          <div className="mt-2 rounded-2xl border border-line/60 bg-bg/30 px-2 py-2 sm:px-4">
            <RhythmDiagram
              figures={pattern.figures}
              timeSignature={pattern.timeSignature}
              measures={pattern.measures}
              measureTicks={meter.measureTicks}
              label={`Patrón rítmico en ${pattern.timeSignature}. ${pattern.figures.map((id) => getFigure(id).name).join(", ")}.`}
            />
          </div>
        </div>

        <div className="relative border-t border-line/65 bg-bg/25 px-5 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-6">
          {phase === "ready" && (
            <div className="flex flex-col items-center gap-4 text-center">
              <p className="max-w-xl text-sm leading-relaxed text-muted">
                Pulsa empezar para escuchar un compás de entrada. Cuando
                comience el patrón, toca la zona grande o la barra espaciadora
                en cada figura con sonido.
              </p>
              <Button size="lg" onClick={startRound} className="w-full sm:w-auto">
                <PlayIcon className="h-4 w-4" />
                Empezar
              </Button>
            </div>
          )}

          {phase === "running" && (
            <div className="space-y-4">
              {audioWarning && (
                <p
                  role="status"
                  className="rounded-2xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger-strong"
                >
                  No se pudo iniciar el metrónomo en este navegador. Puedes
                  seguir el pulso visual y tocar igualmente.
                </p>
              )}

              <div
                className="rounded-2xl border border-line/70 bg-surface/70 px-4 py-3"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`text-sm font-semibold ${
                      visual?.stage === "playing"
                        ? "text-accent-strong"
                        : "text-muted"
                    }`}
                  >
                    {visual?.label ?? "Preparando el pulso…"}
                  </span>
                  <span className="text-xs font-medium tabular-nums text-muted">
                    {tapCount} {tapCount === 1 ? "toque" : "toques"}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className={`h-full rounded-full transition-[width] duration-100 ${
                      visual?.stage === "playing"
                        ? "bg-accent-solid"
                        : "bg-accent/55"
                    }`}
                    style={{ width: `${(visual?.progress ?? 0) * 100}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                aria-label="Zona para tocar el ritmo"
                onPointerDown={(event) => {
                  event.preventDefault();
                  handleTap();
                }}
                onContextMenu={(event) => event.preventDefault()}
                className="relative flex min-h-[11rem] w-full touch-none select-none flex-col items-center justify-center gap-2 rounded-[1.75rem] border-2 border-accent/55 bg-accent-soft/55 px-4 py-6 text-center text-ink shadow-sm transition-transform duration-75 active:scale-[0.985] active:border-accent active:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:min-h-[13rem]"
              >
                <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-accent-strong sm:text-3xl">
                  {visual?.stage === "playing" ? "Toca aquí" : "Escucha la entrada"}
                </span>
                <span className="max-w-xs text-sm leading-relaxed text-muted">
                  {visual?.stage === "playing"
                    ? "Un toque por figura con sonido · los silencios no se tocan"
                    : "Espera a que empiece el patrón"}
                </span>
                {tapFlash > 0 && (
                  <span
                    key={tapFlash}
                    aria-hidden="true"
                    className="animate-feedback pointer-events-none absolute inset-0 rounded-[1.75rem] border-2 border-accent"
                  />
                )}
                <span className="sr-only">
                  También puedes pulsar la barra espaciadora o Intro con el
                  teclado.
                </span>
              </button>
            </div>
          )}

          {phase === "feedback" && evaluation && (
            <div className="space-y-4">
              <div
                role="status"
                aria-live="polite"
                className={`animate-feedback flex gap-3 rounded-2xl border p-4 sm:p-5 ${
                  evaluation.correct
                    ? "border-success/30 bg-success-soft text-success-strong"
                    : "border-danger/30 bg-danger-soft text-danger-strong"
                }`}
              >
                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface/65">
                  {evaluation.correct ? (
                    <CheckIcon className="h-4 w-4" />
                  ) : (
                    <CloseIcon className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold sm:text-base">
                    {evaluation.correct
                      ? "¡Buen ritmo!"
                      : "Casi lo tienes"}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed sm:text-[0.95rem]">
                    {evaluation.correct
                      ? "Has tocado todas las figuras dentro de la tolerancia."
                      : evaluation.extraTaps > 0 && evaluation.hits === evaluation.total
                        ? `Has tocado todas las figuras, pero sobraron ${evaluation.extraTaps} ${evaluation.extraTaps === 1 ? "pulsación" : "pulsaciones"}.`
                        : `Has acertado ${evaluation.hits} de ${evaluation.total} ${evaluation.total === 1 ? "ataque" : "ataques"}${evaluation.extraTaps > 0 ? ` y sobraron ${evaluation.extraTaps} ${evaluation.extraTaps === 1 ? "pulsación" : "pulsaciones"}` : ""}.`}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-85 sm:text-sm">
                    Cuenta en voz alta con el metrónomo y espera la duración de
                    cada silencio sin volver a tocar.
                  </p>
                </div>
              </div>

              <ul className="grid gap-2 sm:grid-cols-2">
                {evaluation.results.map((result, index) => {
                  const resultFigureId = resultFigures[index];
                  const figure = resultFigureId
                    ? getFigure(resultFigureId)
                    : null;
                  return (
                    <li
                      key={index}
                      className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-sm ${
                        result.hit
                          ? "border-success/25 bg-success-soft/50 text-success-strong"
                          : "border-danger/25 bg-danger-soft/50 text-danger-strong"
                      }`}
                    >
                      <span className="font-semibold">
                        {figure ? figure.shortName : `Ataque ${index + 1}`}
                      </span>
                      <span className="text-right text-xs font-medium">
                        {statusLabel(result.hit, result.status, result.offsetMs)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="flex justify-end">
                <Button
                  size="lg"
                  onClick={handleAdvance}
                  className="w-full sm:w-auto sm:min-w-[190px]"
                >
                  {round >= totalRounds ? "Ver resumen" : "Siguiente patrón"}
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
