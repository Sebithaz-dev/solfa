"use client";

import { useState } from "react";
import { EditorialHero } from "@/components/layout/EditorialHero";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { Button } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  CheckIcon,
  MusicIcon,
  PlayIcon,
  SparklesIcon,
  TargetIcon,
} from "@/components/ui/Icons";
import { stopAudio, unlockAudio } from "@/lib/audio/synth";
import {
  getRhythmLevel,
  RHYTHM_LEVELS,
  TOTAL_RHYTHM_LEVELS,
  type RhythmLevelDefinition,
  type RhythmLevelId,
} from "@/lib/rhythm/levels";
import {
  getPendingRhythmReviewViews,
  RHYTHM_REVIEW_MASTERY_STREAK,
  RHYTHM_REVIEW_QUESTION_COUNT,
} from "@/lib/rhythm/review";
import {
  createLevelQuizConfig,
  createReviewQuizConfig,
  type RhythmQuizConfig,
} from "@/lib/rhythm/session";
import type { RhythmSettings } from "@/lib/rhythm/settings";
import { formatAccuracy } from "@/lib/stats/format";
import { RhythmQuizRunner } from "./RhythmQuizRunner";
import { RhythmSchool } from "./RhythmSchool";
import { RhythmTapRunner } from "./RhythmTapRunner";
import { RhythmTapSetup } from "./RhythmTapSetup";

type RhythmTab = "school" | "levels" | "review" | "tempo";

const TABS: readonly {
  readonly id: RhythmTab;
  readonly label: string;
  readonly shortLabel: string;
}[] = [
  { id: "school", label: "Escuela de figuras", shortLabel: "Escuela" },
  { id: "levels", label: "Niveles", shortLabel: "Niveles" },
  { id: "review", label: "Repaso adaptativo", shortLabel: "Repaso" },
  { id: "tempo", label: "Lectura a tempo", shortLabel: "A tempo" },
];

type ActiveSession =
  | {
      readonly id: number;
      readonly kind: "level";
      readonly levelId: RhythmLevelId;
      readonly config: RhythmQuizConfig;
    }
  | {
      readonly id: number;
      readonly kind: "review";
      readonly config: RhythmQuizConfig;
    }
  | {
      readonly id: number;
      readonly kind: "tempo";
      readonly settings: RhythmSettings;
    };

function scrollToTop() {
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

function plural(
  count: number,
  singular: string,
  pluralForm: string,
): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function ExperienceSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando modo ritmo"
      className="animate-pulse space-y-5"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-24 rounded-2xl bg-surface-2/70" />
        ))}
      </div>
      <div className="h-12 rounded-full bg-surface-2/70" />
      <div className="card h-64" />
    </div>
  );
}

function RhythmStatsSummary({ tab, onTabChange }: {
  tab: RhythmTab;
  onTabChange: (tab: RhythmTab) => void;
}) {
  const { state } = useSolFa();
  const passedLevels = RHYTHM_LEVELS.filter(
    (level) => state.progress.rhythmLevels[level.id]?.passed,
  ).length;
  const pendingReview = getPendingRhythmReviewViews(state.rhythmReview);
  const stats = state.rhythmStats;

  return (
    <section
      className="rounded-[1.75rem] border border-line/75 bg-surface/65 p-4 sm:p-5"
      aria-label="Resumen de tu progreso rítmico"
    >
      <dl className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line/65 bg-bg/40 p-4">
          <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            <TargetIcon className="h-3.5 w-3.5 shrink-0 text-accent-strong" />
            Niveles superados
          </dt>
          <dd className="mt-2 font-display text-2xl font-semibold leading-none tracking-[-0.02em] text-ink">
            {passedLevels}/{TOTAL_RHYTHM_LEVELS}
          </dd>
        </div>
        <div className="rounded-2xl border border-line/65 bg-bg/40 p-4">
          <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            <SparklesIcon className="h-3.5 w-3.5 shrink-0 text-accent-strong" />
            Aciertos en ritmo
          </dt>
          <dd className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-semibold leading-none tracking-[-0.02em] text-ink">
              {formatAccuracy(stats.totalCorrect, stats.totalAnswered)}
            </span>
            {stats.totalAnswered > 0 && (
              <span className="text-xs text-muted">
                {plural(stats.totalAnswered, "ejercicio", "ejercicios")}
              </span>
            )}
          </dd>
        </div>
        <div className="rounded-2xl border border-line/65 bg-bg/40 p-4">
          <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            <MusicIcon className="h-3.5 w-3.5 shrink-0 text-accent-strong" />
            Fallos pendientes
          </dt>
          <dd className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-display text-2xl font-semibold leading-none tracking-[-0.02em] text-ink">
              {pendingReview.length}
            </span>
            {pendingReview.length > 0 && tab !== "review" && (
              <button
                type="button"
                onClick={() => onTabChange("review")}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-accent-strong transition-colors hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Repasar
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function LevelsPanel({ onStart }: { onStart: (level: RhythmLevelDefinition) => void }) {
  const { state } = useSolFa();
  const progressForLevel = state.progress.rhythmLevels;
  const passedCount = RHYTHM_LEVELS.filter(
    (level) => progressForLevel[level.id]?.passed,
  ).length;
  const recommendedLevel =
    RHYTHM_LEVELS.find((level) => !progressForLevel[level.id]?.passed) ??
    null;

  return (
    <div>
      <section
        className="card relative overflow-hidden p-5 sm:p-7"
        aria-label="Progreso de los niveles de ritmo"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow">Tu avance rítmico</p>
          <span className="font-display text-lg font-semibold tabular-nums text-ink">
            {passedCount}/{TOTAL_RHYTHM_LEVELS}
          </span>
        </div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-label="Niveles de ritmo aprobados"
          aria-valuemin={0}
          aria-valuemax={TOTAL_RHYTHM_LEVELS}
          aria-valuenow={passedCount}
        >
          <div
            className="h-full rounded-full bg-accent-solid transition-[width] duration-300"
            style={{
              width: `${(passedCount / TOTAL_RHYTHM_LEVELS) * 100}%`,
            }}
          />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
          {passedCount === TOTAL_RHYTHM_LEVELS ? (
            <span className="inline-flex items-start gap-1.5">
              <SparklesIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-strong" />
              Has completado todos los niveles de ritmo. Puedes repetirlos
              tantas veces como quieras o pasar a la lectura a tempo.
            </span>
          ) : (
            "Puedes entrar en cualquier nivel sin completar los anteriores. Cada nivel tiene diez preguntas y se supera con ocho aciertos."
          )}
        </p>
      </section>

      <div className="mt-7 flex items-end justify-between gap-4 border-b border-line/70 pb-3">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
          Los seis niveles
        </h2>
        <span className="hidden text-sm text-muted sm:inline">
          Entra en el que quieras
        </span>
      </div>

      <ol className="mt-4 overflow-hidden rounded-[1.75rem] border border-line/75 bg-surface/80 shadow-card">
        {RHYTHM_LEVELS.map((level, index) => {
          const progress = progressForLevel[level.id];
          const passed = Boolean(progress?.passed);
          const isRecommended = recommendedLevel?.id === level.id;

          return (
            <li
              key={level.id}
              className={index > 0 ? "border-t border-line/70" : undefined}
            >
              <button
                type="button"
                onClick={() => onStart(level)}
                className={`group flex w-full items-start gap-3 p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:gap-4 sm:p-5 ${
                  isRecommended
                    ? "bg-accent-soft/30 hover:bg-accent-soft/45"
                    : "hover:bg-accent-soft/20"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-display text-base font-semibold sm:h-11 sm:w-11 sm:text-lg ${
                    passed
                      ? "bg-success-soft text-success-strong"
                      : isRecommended
                        ? "bg-accent-solid text-on-accent"
                        : "bg-surface-2 text-ink"
                  }`}
                  aria-hidden="true"
                >
                  {String(level.number).padStart(2, "0")}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-display text-xl font-semibold leading-tight tracking-[-0.015em] text-ink transition-colors group-hover:text-accent-strong sm:text-[1.35rem]">
                      <span className="sr-only">Nivel {level.number}: </span>
                      {level.title}
                    </span>
                    {passed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success-strong">
                        <CheckIcon className="h-3 w-3" />
                        Aprobado
                      </span>
                    )}
                    {isRecommended && !passed && (
                      <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-strong">
                        Siguiente paso
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">
                    {level.summary}
                  </span>
                  <span className="mt-2 block text-xs leading-relaxed text-muted">
                    {level.questionCount} preguntas · {level.passThreshold} para
                    aprobar
                    {progress
                      ? ` · Mejor resultado: ${progress.bestCorrect}/${level.questionCount}`
                      : ""}
                  </span>
                </span>

                <span
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors group-hover:border-accent group-hover:bg-surface group-hover:text-accent-strong sm:h-9 sm:w-9"
                  aria-hidden="true"
                >
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ReviewPanel({ onStart }: { onStart: () => void }) {
  const { state } = useSolFa();
  const views = getPendingRhythmReviewViews(state.rhythmReview);

  if (views.length === 0) {
    return (
      <section
        className="card overflow-hidden"
        aria-labelledby="rhythm-review-empty-heading"
      >
        <div className="p-6 sm:p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-success-soft text-success-strong">
            <CheckIcon className="h-6 w-6" />
          </span>
          <h2
            id="rhythm-review-empty-heading"
            className="mt-4 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl"
          >
            Sin fallos de ritmo pendientes
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Cuando falles una figura, un silencio, un compás o un patrón de
            lectura a tempo, aparecerá aquí para que puedas reforzarlo. Cada
            entrada sale del repaso cuando la aciertas dos veces seguidas.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="card overflow-hidden"
      aria-labelledby="rhythm-review-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 px-5 pt-5 sm:px-7 sm:pt-7">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
            <TargetIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="eyebrow">Repaso adaptativo</p>
            <h2
              id="rhythm-review-heading"
              className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.75rem]"
            >
              Lo que se te resiste
            </h2>
          </div>
        </div>
        <span className="rounded-full border border-line bg-bg/60 px-3 py-1 text-[11px] font-semibold text-muted">
          {views.length} {views.length === 1 ? "pendiente" : "pendientes"}
        </span>
      </div>

      <div className="px-5 sm:px-7">
        <ul className="mt-4 divide-y divide-line/70 overflow-hidden rounded-2xl border border-line/75 bg-bg/25">
          {views.map((view) => (
            <li
              key={view.key}
              className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-5"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{view.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  {view.description}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted">
                {view.failures} {view.failures === 1 ? "fallo" : "fallos"}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 border-t border-line/65 bg-bg/20 px-5 py-5 sm:px-7">
        <p className="text-xs leading-relaxed text-muted sm:text-sm">
          {RHYTHM_REVIEW_QUESTION_COUNT} preguntas ponderadas por número de
          fallos. Las figuras y compases con más errores aparecen con más
          frecuencia. Cada entrada se retira tras{" "}
          {RHYTHM_REVIEW_MASTERY_STREAK} aciertos seguidos.
        </p>
        <Button
          size="lg"
          onClick={onStart}
          className="mt-4 h-auto min-h-[3.25rem] w-full py-2.5 leading-snug sm:w-auto"
        >
          <PlayIcon className="h-4 w-4" />
          Empezar repaso de ritmo
        </Button>
      </div>
    </section>
  );
}

export function RhythmExperience() {
  const {
    state,
    hydrated,
    setRhythmSettings,
    recordRhythmAnswer,
    recordRhythmLevelAttempt,
  } = useSolFa();
  const [tab, setTab] = useState<RhythmTab>("levels");
  const [active, setActive] = useState<ActiveSession | null>(null);

  const startLevel = (level: RhythmLevelDefinition) => {
    unlockAudio();
    setActive({
      id: (active?.id ?? 0) + 1,
      kind: "level",
      levelId: level.id,
      config: createLevelQuizConfig(level),
    });
    scrollToTop();
  };

  const startReview = () => {
    const config = createReviewQuizConfig(state.rhythmReview);
    if (!config) return;
    unlockAudio();
    setActive({
      id: (active?.id ?? 0) + 1,
      kind: "review",
      config,
    });
    scrollToTop();
  };

  const startTempo = (settings: RhythmSettings) => {
    unlockAudio();
    setActive({
      id: (active?.id ?? 0) + 1,
      kind: "tempo",
      settings,
    });
    scrollToTop();
  };

  const handleExit = () => {
    stopAudio();
    setActive(null);
    scrollToTop();
  };

  const handleRepeat = () => {
    if (!active) return;
    unlockAudio();
    if (active.kind === "level") {
      setActive({ ...active, id: active.id + 1 });
    } else if (active.kind === "review") {
      const config = createReviewQuizConfig(state.rhythmReview);
      if (!config) {
        setActive(null);
        scrollToTop();
        return;
      }
      setActive({ ...active, id: active.id + 1, config });
    } else {
      setActive({
        ...active,
        id: active.id + 1,
        settings: state.preferences.rhythm,
      });
    }
    scrollToTop();
  };

  if (active) {
    if (active.kind === "tempo") {
      return (
        <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
          <RhythmTapRunner
            key={active.id}
            settings={active.settings}
            onExit={handleExit}
            onRepeat={handleRepeat}
            onAnswer={(correct, stats, outcomes) =>
              recordRhythmAnswer(correct, stats.streak, outcomes)
            }
          />
        </div>
      );
    }

    const level =
      active.kind === "level"
        ? getRhythmLevel(active.levelId)
        : null;
    const isReview = active.kind === "review";

    return (
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <RhythmQuizRunner
          key={`${active.kind}-${active.id}`}
          config={active.config}
          eyebrow={
            isReview
              ? "Repaso adaptativo"
              : `Nivel ${level?.number ?? ""} de ${TOTAL_RHYTHM_LEVELS}`
          }
          title={
            isReview
              ? "Repaso de ritmo"
              : (level?.title ?? "Nivel de ritmo")
          }
          description={
            isReview
              ? "Diez preguntas centradas en las figuras, compases y patrones que has fallado. Cuantos más fallos acumula una entrada, más probable es que vuelva a aparecer."
              : (level?.explanation ?? "")
          }
          exitLabel="Salir"
          summaryMode={isReview ? "review" : "level"}
          onExit={handleExit}
          onRepeat={handleRepeat}
          onAnswer={(question, wasCorrect, stats) =>
            recordRhythmAnswer(wasCorrect, stats.streak, [
              { key: question.reviewKey ?? "", correct: wasCorrect },
            ].filter((outcome) => outcome.key !== ""))
          }
          onComplete={(finalState) => {
            if (active.kind === "level") {
              recordRhythmLevelAttempt(
                active.levelId,
                finalState.stats.correct,
                finalState.passed === true,
              );
            }
          }}
        />
      </div>
    );
  }

  const rhythmStats = hydrated ? state.rhythmStats : null;

  return (
    <>
      <EditorialHero
        eyebrow="Modo ritmo"
        title={
          <>
            El pulso también{" "}
            <span className="text-accent-strong">se aprende.</span>
          </>
        }
        description="Figuras, silencios, compases y lectura a tempo con metrónomo local. Pulsa, elige en opción múltiple o repasa justo lo que se te resiste."
        backHref="/"
        backLabel="Volver a inicio"
      >
        {rhythmStats && rhythmStats.totalAnswered > 0 && (
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-medium text-muted sm:text-sm">
            <MusicIcon className="h-4 w-4 text-accent-strong" />
            Tu historial de ritmo:{" "}
            {plural(rhythmStats.totalAnswered, "ejercicio", "ejercicios")} ·{" "}
            {formatAccuracy(rhythmStats.totalCorrect, rhythmStats.totalAnswered)}{" "}
            de acierto
          </p>
        )}
      </EditorialHero>

      <div className="mx-auto max-w-5xl px-5 pb-16 sm:px-8 sm:pb-20">
        <div className="space-y-5">
          <RhythmStatsSummary tab={tab} onTabChange={setTab} />

          <div
            role="tablist"
            aria-label="Secciones del modo ritmo"
            className="flex flex-wrap gap-1.5 rounded-2xl border border-line/75 bg-surface/65 p-1.5"
          >
            {TABS.map((item) => {
              const selected = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`rhythm-tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`rhythm-panel-${item.id}`}
                  onClick={() => setTab(item.id)}
                  className={`min-h-[2.5rem] flex-1 rounded-xl px-2.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                    selected
                      ? "bg-accent-solid text-on-accent shadow-sm"
                      : "text-muted hover:bg-surface-2 hover:text-ink"
                  }`}
                >
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          {!hydrated ? (
            <ExperienceSkeleton />
          ) : (
            <div
              role="tabpanel"
              id={`rhythm-panel-${tab}`}
              aria-labelledby={`rhythm-tab-${tab}`}
            >
              {tab === "school" && <RhythmSchool />}
              {tab === "levels" && <LevelsPanel onStart={startLevel} />}
              {tab === "review" && <ReviewPanel onStart={startReview} />}
              {tab === "tempo" && (
                <RhythmTapSetup
                  settings={state.preferences.rhythm}
                  onChange={setRhythmSettings}
                  onStart={() => startTempo(state.preferences.rhythm)}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
