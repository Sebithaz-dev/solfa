"use client";

import Link from "next/link";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { CLEFS } from "@/lib/music/clefs";
import { getReviewGroupCounts } from "@/lib/review/review";
import { ReviewIllustration } from "./LecturaIllustrations";

function plural(
  count: number,
  singular: string,
  pluralForm: string,
): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function RowArrow() {
  return (
    <span
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line/80 text-muted transition-all duration-200 group-hover:border-accent group-hover:bg-accent-soft group-hover:text-accent-strong"
      aria-hidden="true"
    >
      <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
    </span>
  );
}

export function ReviewSummaryCard() {
  const { state, hydrated } = useSolFa();

  if (!hydrated) {
    return (
      <div
        className="flex h-full animate-pulse flex-col rounded-[1.8rem] border border-line/75 bg-surface/80 p-4 sm:p-5"
        role="status"
        aria-label="Cargando repaso adaptativo"
      >
        <div className="h-40 rounded-[1.35rem] bg-surface-2 sm:h-44" />
        <div className="px-1 pb-1 pt-5 sm:px-2">
          <div className="h-7 w-48 max-w-full rounded-lg bg-surface-2" />
          <div className="mt-2 h-4 w-full rounded-full bg-surface-2" />
          <div className="mt-2 h-4 w-3/4 rounded-full bg-surface-2" />
        </div>
      </div>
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
      ? `Sin fallos pendientes en ${CLEFS[clef].displayName}. Cuando falles una nota o una posición, aparecerá aquí para que puedas reforzarla.`
      : `Tienes ${plural(counts.total, "fallo pendiente", "fallos pendientes")} en ${CLEFS[clef].displayName}: ${parts.join(" y ")}. Refuérzalos en una sesión de diez preguntas.`;

  return (
    <Link
      href="/lectura/repaso"
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.8rem] border border-line/75 bg-surface/80 p-4 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-accent/35 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg sm:p-5"
    >
      <span className="relative block overflow-hidden rounded-[1.35rem] border border-line/60 bg-bg/50">
        <ReviewIllustration className="h-40 w-full transition-transform duration-500 ease-out group-hover:scale-[1.035] sm:h-44" />
        <span
          className="absolute left-4 top-4 inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-line/70 bg-surface/85 px-2.5 font-display text-xs font-semibold tabular-nums text-muted backdrop-blur-sm"
          aria-hidden="true"
        >
          03
        </span>
      </span>

      <span className="flex flex-1 flex-col px-1 pb-1 pt-5 sm:px-2">
        <span className="block font-display text-2xl font-semibold tracking-[-0.015em] text-ink transition-colors duration-200 group-hover:text-accent-strong">
          Repaso adaptativo
        </span>
        <span className="mt-2 block text-sm leading-relaxed text-muted">
          {summary}
        </span>
        <span className="mt-auto flex justify-end pt-5">
          <RowArrow />
        </span>
      </span>
    </Link>
  );
}
