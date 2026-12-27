"use client";

import { useState } from "react";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { Button } from "@/components/ui/Button";
import {
  MusicIcon,
  RotateIcon,
  SparklesIcon,
  TargetIcon,
} from "@/components/ui/Icons";
import { LEVELS, TOTAL_LEVELS } from "@/lib/levels/definitions";
import { CLEFS } from "@/lib/music/clefs";
import { calculateAccuracy, formatAccuracy } from "@/lib/stats/format";

const RING_RADIUS = 48;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function ProgressSkeleton() {
  return (
    <section
      className="animate-pulse rounded-[2rem] border border-line/75 bg-surface/75 p-6 shadow-card sm:p-8"
      role="status"
      aria-label="Cargando progreso"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="h-3 w-20 rounded-full bg-surface-2" />
          <div className="mt-3 h-7 w-56 max-w-full rounded-lg bg-surface-2" />
        </div>
        <div className="h-8 w-36 rounded-full bg-surface-2" />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="col-span-2 h-44 rounded-2xl bg-surface-2 md:col-span-1" />
        <div className="h-24 rounded-2xl bg-surface-2" />
        <div className="h-24 rounded-2xl bg-surface-2" />
        <div className="col-span-2 h-24 rounded-2xl bg-surface-2 md:col-span-1" />
      </div>
    </section>
  );
}

function ResetProgressControl() {
  const { resetProgress } = useSolFa();
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-bg/50 px-3 py-2 text-xs font-medium text-muted transition-colors hover:border-danger/40 hover:text-danger-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        <RotateIcon className="h-3.5 w-3.5" />
        Reiniciar progreso
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Confirmar reinicio de progreso"
      className="flex flex-wrap items-center justify-end gap-2 rounded-2xl border border-danger/30 bg-surface p-2"
    >
      <span className="px-1.5 text-xs leading-snug text-danger-strong">
        ¿Borrar niveles, estadísticas (también las de oído) y fallos del
        repaso? Se conservan tus preferencias.
      </span>
      <Button
        variant="danger"
        size="sm"
        onClick={() => {
          resetProgress();
          setConfirming(false);
        }}
      >
        Sí, reiniciar
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
        Cancelar
      </Button>
    </div>
  );
}

export function ProgressSummary() {
  const { state, hydrated } = useSolFa();
  if (!hydrated) return <ProgressSkeleton />;

  const { stats, progress, preferences } = state;
  const clef = preferences.lastClef;
  const passedCount = LEVELS.filter(
    (level) => progress.levels[clef][level.id]?.passed,
  ).length;
  const accuracy = calculateAccuracy(
    stats.totalCorrect,
    stats.totalAnswered,
  );
  const accuracyRatio = accuracy === null ? 0 : Math.max(0, Math.min(1, accuracy / 100));
  const ringDash = RING_CIRCUMFERENCE * accuracyRatio;

  return (
    <section
      className="relative overflow-hidden rounded-[2rem] border border-line/75 bg-surface/75 p-6 shadow-card sm:p-8"
      aria-labelledby="progress-heading"
    >
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent-soft/70 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-accent-strong">
              Tu progreso
            </p>
            <h2
              id="progress-heading"
              className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl"
            >
              Guardado en este dispositivo
            </h2>
          </div>
          <ResetProgressControl />
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-[auto_1fr_1fr_1fr] md:items-center">
          <div className="col-span-2 flex flex-col items-center rounded-2xl border border-line/65 bg-bg/40 px-5 py-4 text-center md:col-span-1 md:min-w-[10rem]">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
              Aciertos
            </dt>
            <dd className="mt-2 flex flex-col items-center">
              <div className="relative h-32 w-32 sm:h-36 sm:w-36">
                <svg
                  viewBox="0 0 120 120"
                  className="h-full w-full -rotate-90"
                  aria-hidden="true"
                  focusable="false"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="var(--surface-2)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="var(--accent-solid)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={`${ringDash} ${RING_CIRCUMFERENCE - ringDash}`}
                    opacity={accuracyRatio > 0 ? 1 : 0}
                    className="transition-all duration-700"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                  {formatAccuracy(stats.totalCorrect, stats.totalAnswered)}
                </span>
              </div>
            </dd>
          </div>

          <div className="rounded-2xl border border-line/65 bg-bg/40 p-4 sm:p-5">
            <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              <MusicIcon className="h-3.5 w-3.5 shrink-0 text-accent-strong" />
              Ejercicios
            </dt>
            <dd className="mt-3 font-display text-3xl font-semibold leading-none tracking-[-0.02em] text-ink">
              {stats.totalAnswered}
            </dd>
          </div>

          <div className="rounded-2xl border border-line/65 bg-bg/40 p-4 sm:p-5">
            <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              <SparklesIcon className="h-3.5 w-3.5 shrink-0 text-accent-strong" />
              Mejor racha
            </dt>
            <dd className="mt-3 font-display text-3xl font-semibold leading-none tracking-[-0.02em] text-ink">
              {stats.bestStreak}
            </dd>
          </div>

          <div className="col-span-2 rounded-2xl border border-line/65 bg-bg/40 p-4 sm:p-5 md:col-span-1">
            <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              <TargetIcon className="h-3.5 w-3.5 shrink-0 text-accent-strong" />
              Niveles · {CLEFS[clef].shortName}
            </dt>
            <dd className="mt-3">
              <span className="font-display text-3xl font-semibold leading-none tracking-[-0.02em] text-ink">
                {passedCount}/{TOTAL_LEVELS}
              </span>
              <span
                className="mt-4 flex gap-1"
                aria-hidden="true"
              >
                {Array.from({ length: TOTAL_LEVELS }, (_, index) => (
                  <span
                    key={index}
                    className={`h-1.5 flex-1 rounded-full ${
                      index < passedCount
                        ? "bg-accent-solid"
                        : "bg-surface-2"
                    }`}
                  />
                ))}
              </span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
