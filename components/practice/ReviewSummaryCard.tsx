"use client";

import Link from "next/link";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { buttonClassName } from "@/components/ui/Button";
import { ArrowRightIcon, SparklesIcon } from "@/components/ui/Icons";
import { CLEFS } from "@/lib/music/clefs";
import { getReviewGroupCounts } from "@/lib/review/review";

function plural(
  count: number,
  singular: string,
  pluralForm: string,
): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function ReviewSummaryCard() {
  const { state, hydrated } = useSolFa();

  if (!hydrated) {
    return (
      <section
        className="card animate-pulse p-6 sm:p-7"
        role="status"
        aria-label="Cargando repaso adaptativo"
      >
        <div className="h-4 w-28 rounded-full bg-surface-2" />
        <div className="mt-3 h-7 w-64 max-w-full rounded-lg bg-surface-2" />
        <div className="mt-4 h-4 w-full max-w-2xl rounded-full bg-surface-2" />
      </section>
    );
  }

  const clef = state.preferences.lastClef;
  const counts = getReviewGroupCounts(state.review, clef);
  const parts: string[] = [];
  if (counts.notes > 0) {
    parts.push(plural(counts.notes, "nota", "notas"));
  }
  if (counts.staffLocations > 0) {
    parts.push(plural(counts.staffLocations, "posición", "posiciones"));
  }

  const summary =
    counts.total === 0
      ? `Todavía no hay fallos pendientes en ${CLEFS[clef].displayName}. Cuando falles una nota o una posición, aparecerá aquí para que puedas reforzarla.`
      : `Tienes ${plural(counts.total, "fallo pendiente", "fallos pendientes")} en ${CLEFS[clef].displayName}: ${parts.join(" y ")}. Puedes reforzarlos en sesiones de diez preguntas.`;

  return (
    <article className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
          <SparklesIcon className="h-6 w-6" />
        </span>
        <div>
          <p className="eyebrow">Repaso adaptativo</p>
          <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
            {counts.total === 0
              ? "Sin fallos pendientes"
              : `${plural(counts.total, "fallo pendiente", "fallos pendientes")} por reforzar`}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {summary}
          </p>
        </div>
      </div>
      <Link
        href="/lectura/repaso"
        className={buttonClassName({
          variant: counts.total > 0 ? "primary" : "secondary",
          size: "lg",
          className: "shrink-0",
        })}
      >
        {counts.total > 0 ? "Abrir repaso" : "Ver repaso"}
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </article>
  );
}
