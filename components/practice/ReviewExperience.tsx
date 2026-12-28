"use client";

import { useState, type ReactNode } from "react";
import { EditorialHero } from "@/components/layout/EditorialHero";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { Button } from "@/components/ui/Button";
import { CheckIcon, PlayIcon, TargetIcon } from "@/components/ui/Icons";
import { unlockAudio } from "@/lib/audio/synth";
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
import { ReviewIllustration } from "./LecturaIllustrations";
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
      className="mx-auto max-w-5xl animate-pulse space-y-5 px-5 py-10 sm:px-8 sm:py-14"
    >
      <div className="h-14 w-64 max-w-full rounded-xl bg-surface-2" />
      <div className="card h-44" />
      <div className="card h-56" />
    </div>
  );
}

function FailureCount({ failures }: { failures: number }) {
  return (
    <span className="shrink-0 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted">
      {failures} {failures === 1 ? "fallo" : "fallos"}
    </span>
  );
}

function EntryList({ views }: { views: readonly ReviewEntryView[] }) {
  return (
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
          <FailureCount failures={view.failures} />
        </li>
      ))}
    </ul>
  );
}

function ReviewGroupSection({
  id,
  eyebrow,
  title,
  count,
  countLabel,
  views,
  emptyText,
  actionLabel,
  onStart,
  variant = "primary",
}: {
  id: string;
  eyebrow: string;
  title: string;
  count: number;
  countLabel: string;
  views: readonly ReviewEntryView[];
  emptyText: string;
  actionLabel: string;
  onStart: () => void;
  variant?: "primary" | "secondary";
}) {
  return (
    <section
      className="card overflow-hidden"
      aria-labelledby={id}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 px-5 pt-5 sm:px-7 sm:pt-7">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
            <TargetIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2
              id={id}
              className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.75rem]"
            >
              {title}
            </h2>
          </div>
        </div>
        <span className="rounded-full border border-line bg-bg/60 px-3 py-1 text-[11px] font-semibold text-muted">
          {count} {countLabel}
        </span>
      </div>

      {views.length > 0 ? (
        <>
          <div className="px-5 sm:px-7">
            <EntryList views={views} />
          </div>
          <div className="mt-5 border-t border-line/65 bg-bg/20 px-5 py-5 sm:px-7">
            <Button
              size="lg"
              variant={variant}
              onClick={onStart}
              className="h-auto min-h-[3.25rem] w-full py-2.5 leading-snug sm:w-auto"
            >
              <PlayIcon className="h-4 w-4" />
              {actionLabel}
            </Button>
          </div>
        </>
      ) : (
        <p className="mx-5 mt-4 mb-5 rounded-2xl border border-dashed border-line bg-bg/30 px-4 py-4 text-sm leading-relaxed text-muted sm:mx-7 sm:mb-7">
          {emptyText}
        </p>
      )}
    </section>
  );
}

function ReviewEmpty({ clef, children }: { clef: ClefId; children: ReactNode }) {
  return (
    <section
      className="card overflow-hidden"
      aria-labelledby="review-empty-heading"
    >
      <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)] md:items-center">
        <div>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-success-soft text-success-strong">
            <CheckIcon className="h-6 w-6" />
          </span>
          <h2
            id="review-empty-heading"
            className="mt-4 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl"
          >
            Sin fallos pendientes en {CLEFS[clef].displayName}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {children}
          </p>
        </div>
        <ReviewIllustration className="hidden h-40 w-full md:block" />
      </div>
    </section>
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
    unlockAudio();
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
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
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
      </div>
    );
  }

  return (
    <>
      <EditorialHero
        eyebrow="Repaso adaptativo"
        title={
          <>
            Repasa justo lo que{" "}
            <span className="text-accent-strong">se te resiste.</span>
          </>
        }
        description="Tus fallos se guardan por clave en este dispositivo. El repaso los convierte en una sesión de diez preguntas que prioriza lo que más te cuesta."
        backHref="/lectura"
        backLabel="Volver a lectura musical"
      />

      <div className="mx-auto max-w-5xl px-5 pb-16 sm:px-8 sm:pb-20">
        <div className="space-y-6">
          <section
            className="rounded-[1.75rem] border border-line/75 bg-surface/65 p-5 sm:p-6"
            aria-label="Configuración del repaso"
          >
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
              <ClefPicker
                value={clef}
                onChange={setLastClef}
                legend="Clave que quieres repasar"
              />
              <div className="rounded-2xl border border-accent/20 bg-accent-soft/35 px-4 py-3.5">
                <p className="eyebrow">Cómo funciona el repaso</p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">
                  Usa la dificultad de tu práctica libre ({optionCount}{" "}
                  opciones por pregunta). Cada nota o posición con fallos
                  pendientes aparece con más probabilidad cuantos más errores
                  acumula.
                </p>
              </div>
            </div>
          </section>

          {totalPending === 0 ? (
            <ReviewEmpty clef={clef}>
              Cuando falles una nota en práctica libre o en los niveles, o una
              línea o espacio en el nivel 1, aparecerá aquí para que puedas
              reforzarla. Una nota sale del repaso cuando la aciertas dos veces
              seguidas.
            </ReviewEmpty>
          ) : (
            <>
              <ReviewGroupSection
                id="review-notes-heading"
                eyebrow="Notas"
                title="Repaso de notas"
                count={noteViews.length}
                countLabel={
                  noteViews.length === 1 ? "pendiente" : "pendientes"
                }
                views={noteViews}
                emptyText="No tienes notas pendientes en esta clave. Los fallos de práctica libre y de los niveles se guardarán aquí automáticamente."
                actionLabel={getReviewGroupActionLabel("note-name")}
                onStart={() => startReview("note-name")}
              />

              <ReviewGroupSection
                id="review-staff-heading"
                eyebrow="Nivel 1"
                title="Líneas y espacios"
                count={staffViews.length}
                countLabel={
                  staffViews.length === 1 ? "pendiente" : "pendientes"
                }
                views={staffViews}
                emptyText="Sin líneas ni espacios pendientes. Solo se guardan aquí los fallos del nivel 1, que trabaja la posición en el pentagrama."
                actionLabel={getReviewGroupActionLabel("staff-location")}
                onStart={() => startReview("staff-location")}
                variant="secondary"
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}
