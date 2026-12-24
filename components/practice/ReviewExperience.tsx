"use client";

import { useState } from "react";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { Button } from "@/components/ui/Button";
import { CheckIcon, PlayIcon, TargetIcon } from "@/components/ui/Icons";
import type { SessionConfig } from "@/lib/exercises/session";
import { CLEFS } from "@/lib/music/clefs";
import type { ClefId } from "@/lib/music/types";
import { OPTION_COUNTS } from "@/lib/practice/settings";
import {
  getPendingReviewEntries,
  type ReviewState,
} from "@/lib/review/review";
import {
  buildReviewSessionConfig,
  getReviewGroupActionLabel,
  type ReviewGroup,
} from "@/lib/review/session";
import {
  describeReviewEntry,
  sortReviewEntryViews,
  type ReviewEntryView,
} from "@/lib/review/view";
import { ClefPicker } from "./ClefPicker";
import { PracticeRunner } from "./PracticeRunner";

interface ActiveReview {
  readonly id: number;
  readonly clef: ClefId;
  readonly group: ReviewGroup;
  readonly config: SessionConfig;
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "auto" });
}

function getGroupViews(
  clef: ClefId,
  review: ReviewState,
  group: ReviewGroup,
): ReviewEntryView[] {
  const views: ReviewEntryView[] = [];
  for (const pending of getPendingReviewEntries(review, clef)) {
    if (pending.parsed.kind === group) {
      views.push(describeReviewEntry(clef, pending));
    }
  }
  return sortReviewEntryViews(views);
}

function ReviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando repaso"
      className="animate-pulse space-y-5"
    >
      <div className="card h-44" />
      <div className="card h-56" />
    </div>
  );
}

function FailureCount({ failures }: { failures: number }) {
  return (
    <span className="shrink-0 rounded-full border border-line bg-bg/60 px-2.5 py-1 text-[11px] font-semibold text-muted">
      {failures} {failures === 1 ? "fallo" : "fallos"}
    </span>
  );
}

function EntryList({ views }: { views: readonly ReviewEntryView[] }) {
  return (
    <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
      {views.map((view) => (
        <li
          key={view.key}
          className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-bg/40 px-4 py-3"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">{view.title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              {view.description}
            </p>
          </div>
          <FailureCount failures={view.failures} />
        </li>
      ))}
    </ul>
  );
}

function GroupEmpty({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <p className="mt-4 rounded-2xl border border-dashed border-line bg-bg/30 px-4 py-4 text-sm leading-relaxed text-muted">
      {children}
    </p>
  );
}

export function ReviewExperience() {
  const { state, hydrated, setLastClef, recordAnswer } = useSolFa();
  const [active, setActive] = useState<ActiveReview | null>(null);

  if (!hydrated) return <ReviewSkeleton />;

  const clef = state.preferences.lastClef;
  const review = state.review;
  const settings = state.preferences.freePractice;
  const noteViews = getGroupViews(clef, review, "note-name");
  const staffViews = getGroupViews(clef, review, "staff-location");
  const totalPending = noteViews.length + staffViews.length;
  const optionCount = OPTION_COUNTS[settings.difficulty];

  const startReview = (group: ReviewGroup) => {
    const config = buildReviewSessionConfig(clef, review, settings, group);
    if (!config) return;
    setActive((current) => ({
      id: (current?.id ?? 0) + 1,
      clef,
      group,
      config,
    }));
    scrollToTop();
  };

  const handleExit = () => {
    setActive(null);
    scrollToTop();
  };

  const handleRepeat = () => {
    if (!active) return;
    const nextConfig = buildReviewSessionConfig(
      clef,
      state.review,
      settings,
      active.group,
    );
    if (!nextConfig) {
      setActive(null);
      scrollToTop();
      return;
    }
    setActive({
      id: active.id + 1,
      clef,
      group: active.group,
      config: nextConfig,
    });
    scrollToTop();
  };

  if (active) {
    const isNotes = active.group === "note-name";
    return (
      <PracticeRunner
        key={`${active.clef}-${active.group}-${active.id}`}
        config={active.config}
        eyebrow="Repaso adaptativo"
        title={isNotes ? "Repaso de notas" : "Líneas y espacios"}
        description={
          isNotes
            ? `Diez preguntas centradas en las notas que has fallado en ${CLEFS[active.clef].displayName}. Cuantos más fallos acumula una nota, más probable es que vuelva a aparecer.`
            : "Diez preguntas para reforzar las líneas y espacios que se te resisten. Las posiciones con más fallos aparecen con más frecuencia."
        }
        exitLabel="Volver al repaso"
        summaryMode="review"
        onExit={handleExit}
        onRepeat={handleRepeat}
        onAnswer={(correct, stats, exercise) =>
          recordAnswer(
            correct,
            stats.streak,
            exercise.clef,
            exercise.candidateKey,
          )
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="card p-5 sm:p-6">
        <ClefPicker
          value={clef}
          onChange={setLastClef}
          legend="Clave que quieres repasar"
        />
        <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
          El repaso usa la dificultad de tu práctica libre ({optionCount}{" "}
          opciones por pregunta). Cada nota o posición con fallos pendientes
          aparece con más probabilidad cuantos más errores acumula.
        </p>
      </div>

      {totalPending === 0 ? (
        <section className="card p-6 sm:p-8" aria-labelledby="review-empty-heading">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-success-soft text-success-strong">
            <CheckIcon className="h-6 w-6" />
          </span>
          <h2
            id="review-empty-heading"
            className="mt-4 font-display text-2xl font-semibold tracking-[-0.015em] text-ink"
          >
            Sin fallos pendientes en {CLEFS[clef].displayName}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Cuando falles una nota en práctica libre o en los niveles, o una
            línea o espacio en el nivel 1, aparecerá aquí para que puedas
            reforzarla. Una nota sale del repaso cuando la aciertas dos veces
            seguidas.
          </p>
        </section>
      ) : (
        <>
          <section className="card p-5 sm:p-6" aria-labelledby="review-notes-heading">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
                  <TargetIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="eyebrow">Notas</p>
                  <h2
                    id="review-notes-heading"
                    className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink"
                  >
                    Repaso de notas
                  </h2>
                </div>
              </div>
              <span className="rounded-full border border-line bg-bg/60 px-2.5 py-1 text-[11px] font-medium text-muted">
                {noteViews.length} {noteViews.length === 1 ? "pendiente" : "pendientes"}
              </span>
            </div>

            {noteViews.length > 0 ? (
              <>
                <EntryList views={noteViews} />
                <div className="mt-5">
                  <Button
                    size="lg"
                    onClick={() => startReview("note-name")}
                    className="w-full sm:w-auto"
                  >
                    <PlayIcon className="h-4 w-4" />
                    {getReviewGroupActionLabel("note-name")}
                  </Button>
                </div>
              </>
            ) : (
              <GroupEmpty>
                No tienes notas pendientes en esta clave. Los fallos de práctica
                libre y de los niveles se guardarán aquí automáticamente.
              </GroupEmpty>
            )}
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="review-staff-heading">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
                  <TargetIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="eyebrow">Nivel 1</p>
                  <h2
                    id="review-staff-heading"
                    className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink"
                  >
                    Líneas y espacios
                  </h2>
                </div>
              </div>
              <span className="rounded-full border border-line bg-bg/60 px-2.5 py-1 text-[11px] font-medium text-muted">
                {staffViews.length} {staffViews.length === 1 ? "pendiente" : "pendientes"}
              </span>
            </div>

            {staffViews.length > 0 ? (
              <>
                <EntryList views={staffViews} />
                <div className="mt-5">
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => startReview("staff-location")}
                    className="w-full sm:w-auto"
                  >
                    <PlayIcon className="h-4 w-4" />
                    {getReviewGroupActionLabel("staff-location")}
                  </Button>
                </div>
              </>
            ) : (
              <GroupEmpty>
                Sin líneas ni espacios pendientes. Solo se guardan aquí los
                fallos del nivel 1, que trabaja la posición en el pentagrama.
              </GroupEmpty>
            )}
          </section>
        </>
      )}
    </div>
  );
}
