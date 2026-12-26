"use client";

import { useCallback, useEffect, useState } from "react";
import { AnswerOptions } from "@/components/practice/AnswerOptions";
import { FeedbackBanner } from "@/components/practice/FeedbackBanner";
import { SessionStatsGrid } from "@/components/practice/SessionStatsGrid";
import { Button } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  CheckIcon,
  RotateIcon,
  SparklesIcon,
  SpeakerIcon,
} from "@/components/ui/Icons";
import { playTones, stopAudio } from "@/lib/audio/synth";
import {
  getEarQuestionTones,
  getEarReferenceTones,
} from "@/lib/ear/audio";
import { getEarFeedback } from "@/lib/ear/feedback";
import {
  advanceEarSession,
  createEarSession,
  finishEarSession,
  submitEarAnswer,
  type EarSessionState,
} from "@/lib/ear/session";
import type { EarTrainingSettings } from "@/lib/ear/settings";
import { getEarTonality } from "@/lib/ear/tonalities";
import type { SessionStats } from "@/lib/exercises/types";

interface EarRunnerProps {
  settings: EarTrainingSettings;
  onExit: () => void;
  onRepeat: () => void;
  onAnswer: (correct: boolean, stats: SessionStats) => void;
}

interface EarSummary {
  readonly title: string;
  readonly description: string;
}

function getSummaryContent(session: EarSessionState): EarSummary {
  const { stats } = session;
  if (stats.answered === 0) {
    return {
      title: "Sesión sin respuestas",
      description:
        "No llegaste a responder ningún ejercicio. Puedes volver a empezar cuando quieras.",
    };
  }

  const accuracy = stats.correct / stats.answered;
  const title =
    stats.correct === stats.answered
      ? "¡Impecable!"
      : accuracy >= 0.7
        ? "¡Buen trabajo!"
        : "Sesión completada";

  return {
    title,
    description: `Has entrenado ${stats.answered} ${
      stats.answered === 1 ? "ejercicio" : "ejercicios"
    } de oído con ${stats.correct} ${
      stats.correct === 1 ? "acierto" : "aciertos"
    }. Puedes repetir con la misma configuración o cambiar los ajustes.`,
  };
}

function getModeTitle(settings: EarTrainingSettings): string {
  return settings.mode === "note"
    ? "Reconocer notas"
    : "Reconocer intervalos";
}

function getModeDescription(settings: EarTrainingSettings): string {
  if (settings.mode === "note") {
    const tonality = getEarTonality(settings.tonality);
    return `Escucha la nota y elige su nombre. Referencia: ${tonality.tonicLabel} (${tonality.label}).`;
  }
  return "Escucha las dos notas y elige el intervalo.";
}

export function EarRunner({
  settings,
  onExit,
  onRepeat,
  onAnswer,
}: EarRunnerProps) {
  const [session, setSession] = useState<EarSessionState>(() =>
    createEarSession(settings, Math.random),
  );
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const { question } = session;

  const startAudio = useCallback(
    (tones: ReturnType<typeof getEarQuestionTones>) => {
      const started = playTones(tones, () => setPlaying(false));
      setPlaying(started);
      setAudioError(!started);
    },
    [],
  );

  const playQuestion = useCallback(() => {
    startAudio(getEarQuestionTones(question));
  }, [question, startAudio]);

  const playReference = () => {
    startAudio(getEarReferenceTones(settings.tonality));
  };

  // Reproduce la pregunta automáticamente al aparecer (y al pasar a la
  // siguiente). El botón «Escuchar» sigue disponible para repetirla.
  useEffect(() => {
    if (session.finished) return;
    const timer = window.setTimeout(() => {
      playQuestion();
    }, 70);
    return () => {
      window.clearTimeout(timer);
      stopAudio();
    };
  }, [playQuestion, session.finished]);

  const handleSelect = (answerId: string) => {
    if (session.finished || session.selectedAnswerId !== null) return;
    const next = submitEarAnswer(session, answerId);
    if (next === session || next.wasCorrect === null) return;
    setSession(next);
    onAnswer(next.wasCorrect, next.stats);
  };

  const handleAdvance = () => {
    if (session.finished || session.selectedAnswerId === null) return;
    setSession(advanceEarSession(session));
  };

  const handleFinishEarly = () => {
    if (session.finished) return;
    stopAudio();
    setPlaying(false);
    setSession(finishEarSession(session));
  };

  if (session.finished) {
    const summary = getSummaryContent(session);
    return (
      <section className="card animate-fade-up overflow-hidden">
        <div className="flex flex-col items-center px-5 py-8 text-center sm:px-8 sm:py-10">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
            <SparklesIcon className="h-7 w-7" />
          </span>
          <p className="eyebrow mt-5">Entrenamiento auditivo</p>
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
          <Button size="lg" onClick={onRepeat}>
            <RotateIcon className="h-4 w-4" />
            Entrenar otra vez
          </Button>
          <Button variant="secondary" size="lg" onClick={onExit}>
            Cambiar ajustes
          </Button>
        </div>
      </section>
    );
  }

  const feedback =
    session.selectedAnswerId !== null && session.wasCorrect !== null
      ? getEarFeedback(question, session.wasCorrect)
      : null;
  const showFinishEarly = session.stats.answered > 0;
  const answered = session.selectedAnswerId !== null;

  return (
    <div>
      <header className="mb-5 sm:mb-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow">Entrenamiento auditivo</p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold leading-tight tracking-[-0.025em] text-ink sm:text-4xl">
              {getModeTitle(settings)}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {getModeDescription(settings)}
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
              "Ajustes"
            )}
          </Button>
        </div>
      </header>

      <div className="mb-4">
        <SessionStatsGrid stats={session.stats} />
      </div>

      <section
        key={question.key}
        className="card animate-question overflow-hidden"
        aria-label="Ejercicio de entrenamiento auditivo"
      >
        <div className="px-5 pt-5 sm:px-8 sm:pt-7">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-base font-semibold text-ink sm:text-lg">
              {question.prompt}
            </h2>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-line bg-bg/60 px-2.5 py-1 text-[11px] font-medium text-muted sm:text-xs">
              {settings.mode === "note" ? "Una nota" : "Dos notas"}
            </span>
          </div>

          <div className="ear-stage mt-4 rounded-[1.75rem] border border-line px-4 py-5 text-center sm:py-6">
            <div className="relative mx-auto flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
              {playing && (
                <>
                  <span className="ear-ring" aria-hidden="true" />
                  <span
                    className="ear-ring ear-ring-delay"
                    aria-hidden="true"
                  />
                </>
              )}
              <button
                type="button"
                onClick={playQuestion}
                aria-label={
                  settings.mode === "note"
                    ? "Escuchar la nota"
                    : "Escuchar las dos notas"
                }
                className="ear-play-button relative z-10 flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-full bg-accent-solid text-on-accent transition-transform duration-150 hover:bg-accent-solid-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-surface active:translate-y-0.5 sm:h-28 sm:w-28"
              >
                <SpeakerIcon
                  className={`h-8 w-8 sm:h-9 sm:w-9 ${
                    playing ? "ear-speaker-live" : ""
                  }`}
                />
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] sm:text-xs">
                  Escuchar
                </span>
              </button>
            </div>

            <div
              className={`ear-eq mx-auto mt-4 flex h-6 items-end justify-center gap-1 ${
                playing ? "is-playing" : ""
              }`}
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                <span
                  key={bar}
                  className="ear-eq-bar"
                  style={{ animationDelay: `${bar * 80}ms` }}
                />
              ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
              {settings.mode === "note"
                ? "Puedes escucharla las veces que quieras."
                : "Primero la nota grave y después la aguda."}
            </p>

            {settings.mode === "note" && (
              <div className="mt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={playReference}
                >
                  <SpeakerIcon className="h-3.5 w-3.5" />
                  Oír {getEarTonality(settings.tonality).tonicLabel} de
                  referencia
                </Button>
              </div>
            )}

            {audioError && (
              <p
                role="alert"
                className="mt-3 text-xs font-medium text-danger-strong"
              >
                No se pudo reproducir el audio. Revisa el volumen o inténtalo
                de nuevo.
              </p>
            )}
          </div>
        </div>

        <div className="px-5 pb-5 pt-5 sm:px-8 sm:pb-7">
          <AnswerOptions
            options={question.options}
            selectedAnswerId={session.selectedAnswerId}
            correctAnswerId={question.correctAnswerId}
            onSelect={handleSelect}
          />

          {feedback && (
            <FeedbackBanner
              key={`${question.key}-${session.selectedAnswerId}`}
              feedback={feedback}
            />
          )}

          {answered && (
            <div className="mt-4 flex justify-end">
              <Button
                size="lg"
                onClick={handleAdvance}
                className="w-full sm:w-auto sm:min-w-[180px]"
              >
                Siguiente
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
