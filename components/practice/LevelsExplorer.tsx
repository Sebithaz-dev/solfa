"use client";

import Link from "next/link";
import { useSolFa } from "@/components/providers/SolFaProvider";
import {
  ArrowRightIcon,
  CheckIcon,
  SparklesIcon,
} from "@/components/ui/Icons";
import {
  LEVELS,
  TOTAL_LEVELS,
  type LevelDefinition,
} from "@/lib/levels/definitions";
import { CLEFS } from "@/lib/music/clefs";
import { ClefPicker } from "./ClefPicker";

function levelMeta(level: LevelDefinition): string {
  if (level.rule.kind === "staff-location") {
    return `${level.questionCount} preguntas · ${level.passThreshold} para aprobar · Líneas y espacios`;
  }
  const parts = [
    `${level.questionCount} preguntas`,
    `${level.passThreshold} para aprobar`,
    `${level.rule.optionCount} opciones`,
  ];
  if (level.rule.includeAccidentals) parts.push("con alteraciones");
  return parts.join(" · ");
}

function LevelsSkeleton() {
  return (
    <div role="status" aria-label="Cargando niveles" className="animate-pulse">
      <div className="h-44 rounded-3xl bg-surface-2/80" />
      <div className="mt-5 space-y-3">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="h-28 rounded-2xl bg-surface-2/80" />
        ))}
      </div>
    </div>
  );
}

export function LevelsExplorer() {
  const { state, hydrated, setLastClef } = useSolFa();

  if (!hydrated) return <LevelsSkeleton />;

  const clef = state.preferences.lastClef;
  const progressForClef = state.progress.levels[clef];
  const passedCount = LEVELS.filter(
    (level) => progressForClef[level.id]?.passed,
  ).length;
  const recommendedLevel =
    LEVELS.find((level) => !progressForClef[level.id]?.passed) ?? null;
  const allPassed = passedCount === TOTAL_LEVELS;

  return (
    <div>
      <div className="card p-5 sm:p-6">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-end">
          <ClefPicker value={clef} onChange={setLastClef} />

          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-ink">
                Tu avance en {CLEFS[clef].displayName}
              </p>
              <span className="text-sm font-semibold text-ink">
                {passedCount}/{TOTAL_LEVELS}
              </span>
            </div>
            <div
              className="mt-2.5 h-2 overflow-hidden rounded-full bg-surface-2"
              role="progressbar"
              aria-label="Niveles aprobados en la clave seleccionada"
              aria-valuemin={0}
              aria-valuemax={TOTAL_LEVELS}
              aria-valuenow={passedCount}
            >
              <div
                className="h-full rounded-full bg-accent-solid transition-[width] duration-300"
                style={{ width: `${(passedCount / TOTAL_LEVELS) * 100}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
              {allPassed ? (
                <span className="inline-flex items-start gap-1.5">
                  <SparklesIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-strong" />
                  Has completado todos los niveles en esta clave. Puedes
                  repasarlos cuando quieras o cambiar de clave.
                </span>
              ) : (
                "Puedes entrar en cualquier nivel sin completar los anteriores. Tu progreso se guarda por clave en este dispositivo."
              )}
            </p>
          </div>
        </div>
      </div>

      <ol className="mt-5 space-y-3">
        {LEVELS.map((level) => {
          const progress = progressForClef[level.id];
          const passed = Boolean(progress?.passed);
          const isRecommended = recommendedLevel?.id === level.id;

          return (
            <li key={level.id}>
              <Link
                href={`/lectura/niveles/${level.id}`}
                className={`group flex items-center gap-3 rounded-2xl border p-4 transition-all sm:gap-4 sm:p-5 ${
                  isRecommended
                    ? "border-accent bg-surface shadow-card"
                    : "border-line bg-surface/85 hover:border-accent/60 hover:bg-surface"
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-semibold ${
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
                    <span className="font-display text-xl font-semibold leading-tight tracking-[-0.015em] text-ink">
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
                    {levelMeta(level)}
                    {progress
                      ? ` · Mejor resultado: ${progress.bestCorrect}/${level.questionCount}`
                      : ""}
                  </span>
                </span>

                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors group-hover:border-accent group-hover:bg-accent-soft group-hover:text-accent-strong"
                  aria-hidden="true"
                >
                  <ArrowRightIcon className="h-4 w-4" />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
