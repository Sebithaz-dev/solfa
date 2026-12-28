"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  RotateIcon,
  TargetIcon,
  TrophyIcon,
} from "@/components/ui/Icons";
import { AnswerOptions } from "@/components/practice/AnswerOptions";
import { FeedbackBanner } from "@/components/practice/FeedbackBanner";
import { SessionStatsGrid } from "@/components/practice/SessionStatsGrid";
import { SessionSummary } from "@/components/practice/SessionSummary";
import { playFeedbackCue } from "@/lib/audio/synth";
import {
  advanceRhythmQuizSession,
  createRhythmQuizSession,
  submitRhythmQuizAnswer,
  type RhythmQuizConfig,
  type RhythmQuizState,
} from "@/lib/rhythm/session";
import {
  buildRhythmFeedback,
  type RhythmQuestion,
} from "@/lib/rhythm/levels";
import type { SessionStats } from "@/lib/exercises/types";
import type { TimeSignatureId } from "@/lib/rhythm/figures";
import { RhythmDiagram } from "./RhythmDiagram";

interface RhythmQuizRunnerProps {
  config: RhythmQuizConfig;
  eyebrow: string;
  title: string;
  description: string;
  exitLabel: string;
  summaryMode: "level" | "review";
  onExit: () => void;
  onRepeat: () => void;
  onAnswer: (
    question: RhythmQuestion,
    wasCorrect: boolean,
    stats: SessionStats,
  ) => void;
  onComplete?: (finalState: RhythmQuizState) => void;
}

function summaryCopy(
  session: RhythmQuizState,
  mode: "level" | "review",
): { title: string; description: string; positive: boolean } {
  const { stats, config, passed } = session;
  if (mode === "review") {
    return {
      title:
        stats.answered > 0
          ? "Repaso de ritmo completado"
          : "Repaso sin respuestas",
      description:
        stats.answered > 0
          ? `Has repasado ${stats.answered} ${stats.answered === 1 ? "ejercicio" : "ejercicios"} con ${stats.correct} ${stats.correct === 1 ? "acierto" : "aciertos"}. Las figuras y compases que aciertes dos veces seguidas saldrán del repaso; lo que falles seguirá pendiente.`
          : "No llegaste a responder ningún ejercicio. Puedes volver al repaso o intentarlo de nuevo.",
      positive: true,
    };
  }

  const total = config.totalQuestions;
  const threshold = config.passThreshold ?? 0;
  if (passed) {
    return {
      title: "¡Nivel de ritmo superado!",
      description: `Has acertado ${stats.correct} de ${total}. El nivel queda guardado como completado en este dispositivo.`,
      positive: true,
    };
  }
  return {
    title: "Casi lo tienes",
    description: `Has acertado ${stats.correct} de ${total}. Necesitas al menos ${threshold} aciertos para superar el nivel. Repasa las explicaciones y vuelve a intentarlo.`,
    positive: false,
  };
}

export function RhythmQuizRunner({
  config,
  eyebrow,
  title,
  description,
  exitLabel,
  summaryMode,
  onExit,
  onRepeat,
  onAnswer,
  onComplete,
}: RhythmQuizRunnerProps) {
  const [session, setSession] = useState<RhythmQuizState>(() =>
    createRhythmQuizSession(config, Math.random),
  );

  const handleSelect = (answerId: string) => {
    if (session.finished || session.selectedAnswerId !== null) return;
    const next = submitRhythmQuizAnswer(session, answerId);
    if (next === session || next.wasCorrect === null) return;
    setSession(next);
    onAnswer(next.question, next.wasCorrect, next.stats);
    playFeedbackCue(next.wasCorrect);
  };

  const handleAdvance = () => {
    if (session.finished || session.selectedAnswerId === null) return;
    const next = advanceRhythmQuizSession(session);
    setSession(next);
    if (next.finished) onComplete?.(next);
  };

  if (session.finished) {
    const summary = summaryCopy(session, summaryMode);
    return (
      <SessionSummary
        eyebrow={eyebrow}
        title={summary.title}
        description={summary.description}
        stats={session.stats}
        icon={
          summary.positive ? (
            <TrophyIcon className="h-8 w-8" />
          ) : (
            <TargetIcon className="h-8 w-8" />
          )
        }
      >
        <Button size="lg" onClick={onRepeat}>
          <RotateIcon className="h-4 w-4" />
          {summaryMode === "review" ? "Repetir repaso" : "Repetir nivel"}
        </Button>
        <Button variant="secondary" size="lg" onClick={onExit}>
          {exitLabel}
        </Button>
      </SessionSummary>
    );
  }

  const { question, config: activeConfig } = session;
  const totalQuestions = activeConfig.totalQuestions;
  const answeredCount = session.stats.answered;
  const isLastQuestion = session.questionNumber >= totalQuestions;
  const feedback =
    session.selectedAnswerId !== null && session.wasCorrect !== null
      ? buildRhythmFeedback(question, session.wasCorrect)
      : null;

  const beamMeter: TimeSignatureId | null =
    question.timeSignature ??
    (question.kind === "identify-meter"
      ? (question.correctAnswerId as TimeSignatureId)
      : null);

  return (
    <div>
      <header className="mb-6 sm:mb-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="mt-2 font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {description}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onExit}
            className="shrink-0 border border-line bg-surface/75"
          >
            {exitLabel}
          </Button>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <span className="whitespace-nowrap text-xs font-medium text-muted">
            Pregunta {session.questionNumber} de {totalQuestions}
          </span>
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"
            role="progressbar"
            aria-label={
              summaryMode === "review"
                ? "Progreso del repaso de ritmo"
                : "Progreso del nivel de ritmo"
            }
            aria-valuemin={0}
            aria-valuemax={totalQuestions}
            aria-valuenow={answeredCount}
          >
            <div
              className="h-full rounded-full bg-accent-solid transition-[width] duration-300"
              style={{
                width: `${Math.min(100, (answeredCount / totalQuestions) * 100)}%`,
              }}
            />
          </div>
        </div>
      </header>

      <div className="mb-5">
        <SessionStatsGrid stats={session.stats} />
      </div>

      <section
        key={question.id}
        className="card animate-question relative overflow-hidden"
        aria-label="Ejercicio de ritmo"
      >
        <div
          className="hero-glow pointer-events-none absolute inset-x-0 top-0 h-56 opacity-80"
          aria-hidden="true"
        />
        <div className="relative px-5 pb-2 pt-6 sm:px-8 sm:pt-8">
          <h2
            id="rhythm-question-prompt"
            className="text-balance font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-3xl"
          >
            {question.prompt}
          </h2>
          <div className="mt-2 rounded-2xl border border-line/60 bg-bg/30 px-2 py-2 sm:px-4">
            <RhythmDiagram
              figures={question.figures}
              timeSignature={question.timeSignature}
              beamMeter={beamMeter}
              measures={1}
              measureTicks={question.measureTicks ?? undefined}
              placeholder={question.placeholder}
              label={`Notación rítmica del ejercicio. ${question.prompt}`}
            />
          </div>
          {question.placeholder && (
            <p className="mt-1.5 text-center text-xs text-muted">
              La figura con «?» es la que falta por completar.
            </p>
          )}
        </div>

        <div className="relative border-t border-line/65 bg-bg/25 px-5 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-6">
          <AnswerOptions
            options={question.options}
            selectedAnswerId={session.selectedAnswerId}
            correctAnswerId={question.correctAnswerId}
            onSelect={handleSelect}
          />

          {feedback && (
            <FeedbackBanner
              key={`${question.id}-${session.selectedAnswerId}`}
              feedback={feedback}
            />
          )}

          {session.selectedAnswerId !== null && (
            <div className="mt-5 flex justify-end">
              <Button
                size="lg"
                onClick={handleAdvance}
                className="w-full sm:w-auto sm:min-w-[190px]"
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
