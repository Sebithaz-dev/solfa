"use client";

import { useState } from "react";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { Button } from "@/components/ui/Button";
import { RotateIcon } from "@/components/ui/Icons";
import { LEVELS, TOTAL_LEVELS } from "@/lib/levels/definitions";
import { CLEFS } from "@/lib/music/clefs";
import { formatAccuracy } from "@/lib/stats/format";

function ProgressSkeleton() {
  return (
    <section
      className="card animate-pulse p-5 sm:p-6"
      role="status"
      aria-label="Cargando progreso"
    >
      <div className="h-4 w-24 rounded-full bg-surface-2" />
      <div className="mt-3 h-7 w-64 max-w-full rounded-lg bg-surface-2" />
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-20 rounded-2xl bg-surface-2" />
        ))}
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
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg/40 px-3 py-2 text-xs font-medium text-muted transition-colors hover:border-danger/40 hover:text-danger-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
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

  return (
    <section className="card p-5 sm:p-6" aria-labelledby="progress-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Tu progreso</p>
          <h2
            id="progress-heading"
            className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
          >
            Guardado en este dispositivo
          </h2>
        </div>
        <ResetProgressControl />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-bg/40 p-4">
          <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
            Ejercicios
          </dt>
          <dd className="mt-1.5 font-display text-2xl font-semibold leading-none text-ink sm:text-3xl">
            {stats.totalAnswered}
          </dd>
        </div>
        <div className="rounded-2xl border border-line bg-bg/40 p-4">
          <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
            Aciertos
          </dt>
          <dd className="mt-1.5 font-display text-2xl font-semibold leading-none text-ink sm:text-3xl">
            {formatAccuracy(stats.totalCorrect, stats.totalAnswered)}
          </dd>
        </div>
        <div className="rounded-2xl border border-line bg-bg/40 p-4">
          <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
            Mejor racha
          </dt>
          <dd className="mt-1.5 font-display text-2xl font-semibold leading-none text-ink sm:text-3xl">
            {stats.bestStreak}
          </dd>
        </div>
        <div className="rounded-2xl border border-line bg-bg/40 p-4">
          <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
            Niveles · {CLEFS[clef].shortName}
          </dt>
          <dd className="mt-1.5 font-display text-2xl font-semibold leading-none text-ink sm:text-3xl">
            {passedCount}/{TOTAL_LEVELS}
          </dd>
        </div>
      </dl>
    </section>
  );
}
