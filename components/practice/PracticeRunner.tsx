"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonClassName } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  CheckIcon,
  RotateIcon,
  SparklesIcon,
  TargetIcon,
  TrophyIcon,
} from "@/components/ui/Icons";
import { getFeedback } from "@/lib/exercises/feedback";
import {
  advanceSession,
  createSession,
  finishSession,
  submitAnswer,
  type SessionConfig,
  type SessionState,
} from "@/lib/exercises/session";
import type { Exercise, SessionStats } from "@/lib/exercises/types";
import { CLEFS } from "@/lib/music/clefs";
import { StaffNote } from "@/components/music/StaffNote";
import type { AnswerMethod } from "@/lib/practice/settings";
import { AnswerOptions } from "./AnswerOptions";
import { FeedbackBanner } from "./FeedbackBanner";
import { PianoKeyboard } from "./PianoKeyboard";
import { SessionStatsGrid } from "./SessionStatsGrid";

export interface PracticeRunnerProps {
  config: SessionConfig;
  eyebrow: string;
  title: string;
  description: string;
  exitLabel: string;
  summaryMode: "free" | "level" | "review";
  answerMethod?: AnswerMethod;
  onExit: () => void;
  onRepeat: () => void;
  onAnswer: (correct: boolean, stats: SessionStats, exercise: Exercise) => void;
  onComplete?: (finalState: SessionState) => void;
  nextHref?: string;
  nextLabel?: string;
}

interface SummaryContent {
  title: string;
  description: string;
  positive: boolean;
}

function getSummaryContent(
  session: SessionState,
  mode: "free" | "level" | "review",
): SummaryContent {
  const { stats, config, passed } = session;

  if (mode === "review") {
    return {
      title:
        stats.answered > 0 ? "Repaso completado" : "Repaso sin respuestas",
      description:
        stats.answered > 0
          ? `Has repasado ${stats.answered} ${stats.answered === 1 ? "ejercicio" : "ejercicios"} con ${stats.correct} ${stats.correct === 1 ? "acierto" : "aciertos"}. Las notas que aciertes dos veces seguidas saldrán del repaso; las que falles seguirán pendientes.`
          : "No llegaste a responder ningún ejercicio. Puedes volver a la lista de fallos o repetir el repaso.",
      positive: true,
    };
  }

  if (mode === "free") {
    return {
      title: stats.answered > 0 ? "Sesión completada" : "Sesión sin respuestas",
      description:
        stats.answered > 0
          ? `Has practicado ${stats.answered} ${stats.answered === 1 ? "ejercicio" : "ejercicios"} con un ${stats.correct} ${stats.correct === 1 ? "acierto" : "aciertos"}. Puedes repetir con la misma configuración o cambiar los ajustes.`
          : "No llegaste a responder ningún ejercicio. Puedes volver a empezar cuando quieras.",
      positive: true,
    };
  }

  const total = config.totalQuestions ?? 0;
  const threshold = config.passThreshold ?? 0;
  if (passed) {
    return {
      title: "¡Nivel superado!",
      description: `Has acertado ${stats.correct} de ${total}. El nivel queda guardado como completado en este dispositivo.`,
      positive: true,
    };
  }

  return {
    title: "Casi lo tienes",
    description: `Has acertado ${stats.correct} de ${total}. Necesitas al menos ${threshold} aciertos para superar el nivel. Repasa la explicación y vuelve a intentarlo.`,
    positive: false,
  };
}

export function PracticeRunner({
  config,
  eyebrow,
  title,
  description,
  exitLabel,
  summaryMode,
  answerMethod = "choices",
  onExit,
  onRepeat,
  onAnswer,
  onComplete,
  nextHref,
  nextLabel,
}: PracticeRunnerProps) {
  const [session, setSession] = useState<SessionState>(() =>
    createSession(config, Math.random),
  );

  const keyboardIncludesAccidentals =
    config.rule.kind === "note-name" && config.rule.includeAccidentals;

  const handleSelect = (answerId: string) => {
    if (session.finished || session.selectedAnswerId !== null) return;
    const next = submitAnswer(session, answerId);
    if (next === session || next.wasCorrect === null) return;
    setSession(next);
    onAnswer(next.wasCorrect, next.stats, next.exercise);
  };

  const handleAdvance = () => {
    if (session.finished || session.selectedAnswerId === null) return;
    const next = advanceSession(session);
    setSession(next);
    if (next.finished) onComplete?.(next);
  };

  const handleFinishEarly = () => {
    if (session.finished) return;
    const next = finishSession(session);
    setSession(next);
    onComplete?.(next);
  };

  if (session.finished) {
    const summary = getSummaryContent(session, summaryMode);
    const canGoNext =
      summaryMode === "level" && session.passed === true && Boolean(nextHref);
    const repeatLabel =
      summaryMode === "free"
        ? "Practicar otra vez"
        : summaryMode === "review"
          ? "Repetir repaso"
          : "Repetir nivel";
    const exitSummaryLabel =
      summaryMode === "free"
        ? "Cambiar ajustes"
        : summaryMode === "review"
          ? "Volver al repaso"
          : "Volver a los niveles";

    return (
      <section className="card animate-fade-up overflow-hidden">
        <div className="flex flex-col items-center px-5 py-8 text-center sm:px-8 sm:py-10">
          <span
            className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${
              summary.positive
                ? "bg-accent-soft text-accent-strong"
                : "bg-surface-2 text-ink"
            }`}
          >
            {summaryMode === "free" ? (
              <SparklesIcon className="h-7 w-7" />
            ) : summary.positive ? (
              <TrophyIcon className="h-7 w-7" />
            ) : (
              <TargetIcon className="h-7 w-7" />
            )}
          </span>
          <p className="eyebrow mt-5">{eyebrow}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] text-ink sm:text-4xl">
            {summary.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            {summary.description}
          </p>
        </div>

        <div className="border-t border-line bg-bg/35 px-5 py-5 sm:px-8">
          <SessionStatsGrid stats={session.stats} />
        </div>

        <div className="flex flex-col gap-3 border-t border-line px-5 py-5 sm:flex-row sm:flex-wrap sm:justify-center sm:px-8">
          {canGoNext && nextHref ? (
            <Link href={nextHref} className={buttonClassName({ size: "lg" })}>
              {nextLabel ?? "Siguiente nivel"}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          ) : (
            <Button size="lg" onClick={onRepeat}>
              <RotateIcon className="h-4 w-4" />
              {repeatLabel}
            </Button>
          )}

          {canGoNext && (
            <Button variant="secondary" size="lg" onClick={onRepeat}>
              <RotateIcon className="h-4 w-4" />
              {repeatLabel}
            </Button>
          )}

          <Button
            variant={canGoNext ? "ghost" : "secondary"}
            size="lg"
            onClick={onExit}
          >
            {exitSummaryLabel}
          </Button>
        </div>
      </section>
    );
  }

  const feedback =
    session.selectedAnswerId !== null && session.wasCorrect !== null
      ? getFeedback(session.exercise, session.wasCorrect)
      : null;
  const totalQuestions = config.totalQuestions;
  const isLastQuestion =
    totalQuestions !== null && session.questionNumber >= totalQuestions;
  const showFinishEarly =
    summaryMode === "free" && session.stats.answered > 0;
  const clef = CLEFS[session.exercise.clef];
  const answeredCount = session.stats.answered;
  const progressPercent =
    totalQuestions !== null
      ? Math.min(100, (answeredCount / totalQuestions) * 100)
      : 0;

  return (
    <div>
      <header className="mb-5 sm:mb-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {description}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={showFinishEarly ? handleFinishEarly : onExit}
            className="shrink-0 border border-line bg-surface/70"
          >
            {showFinishEarly ? (
              <>
                <CheckIcon className="h-4 w-4" />
                Finalizar
              </>
            ) : (
              exitLabel
            )}
          </Button>
        </div>

        {totalQuestions !== null && (
          <div className="mt-5 flex items-center gap-3">
            <span className="whitespace-nowrap text-xs font-medium text-muted">
              Pregunta {session.questionNumber} de {totalQuestions}
            </span>
            <div
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"
              role="progressbar"
              aria-label={
                summaryMode === "review"
                  ? "Progreso del repaso"
                  : "Progreso del nivel"
              }
              aria-valuemin={0}
              aria-valuemax={totalQuestions}
              aria-valuenow={answeredCount}
            >
              <div
                className="h-full rounded-full bg-accent-solid transition-[width] duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </header>

      <div className="mb-4">
        <SessionStatsGrid stats={session.stats} />
      </div>

      <section
        key={session.exercise.id}
        className="card animate-question overflow-hidden"
        aria-label="Ejercicio de lectura musical"
      >
        <div className="px-5 pt-5 sm:px-8 sm:pt-7">
          <div className="flex items-start justify-between gap-3">
            <h2
              id="exercise-prompt"
              className="text-base font-semibold text-ink sm:text-lg"
            >
              {session.exercise.prompt}
            </h2>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-line bg-bg/60 px-2.5 py-1 text-[11px] font-medium text-muted sm:text-xs">
              {clef.displayName}
            </span>
          </div>

          <div className="mt-0.5 sm:mt-1">
            <StaffNote
              clef={session.exercise.clef}
              position={session.exercise.position}
              accidental={
                session.exercise.kind === "note-name"
                  ? session.exercise.pitch.accidental
                  : 0
              }
              label={`Nota dibujada en el pentagrama. ${clef.displayName}. ${session.exercise.prompt}`}
            />
          </div>
        </div>

        <div className="px-5 pb-5 sm:px-8 sm:pb-7">
          {answerMethod === "keyboard" &&
          session.exercise.kind === "note-name" ? (
            <PianoKeyboard
              includeAccidentals={keyboardIncludesAccidentals}
              pitch={session.exercise.pitch}
              correctAnswerId={session.exercise.correctAnswerId}
              selectedAnswerId={session.selectedAnswerId}
              onSelect={handleSelect}
            />
          ) : (
            <AnswerOptions
              options={session.exercise.options}
              selectedAnswerId={session.selectedAnswerId}
              correctAnswerId={session.exercise.correctAnswerId}
              onSelect={handleSelect}
            />
          )}

          {feedback && (
            <FeedbackBanner
              key={`${session.exercise.id}-${session.selectedAnswerId}`}
              feedback={feedback}
            />
          )}

          {session.selectedAnswerId !== null && (
            <div className="mt-4 flex justify-end">
              <Button
                size="lg"
                onClick={handleAdvance}
                className="w-full sm:w-auto sm:min-w-[180px]"
              >
                {isLastQuestion ? "Ver resultados" : "Siguiente"}
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
