"use client";

import { useEffect, useRef, useState } from "react";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { VexFlowDiagram } from "@/components/music/VexFlowDiagram";
import { Button, buttonClassName } from "@/components/ui/Button";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  InfoIcon,
  PlayIcon,
} from "@/components/ui/Icons";
import { CLEFS } from "@/lib/music/clefs";
import { spanishNoteName } from "@/lib/music/pitch";
import { getPitchAtPosition } from "@/lib/music/staff";
import type { ClefId } from "@/lib/music/types";
import {
  ANSWER_METHOD_OPTIONS,
  DIFFICULTY_OPTIONS,
  getInstrumentSuggestion,
  INSTRUMENT_OPTIONS,
  OPTION_COUNTS,
  type FreePracticeSettings,
} from "@/lib/practice/settings";
import { ClefVisualPicker } from "./ClefVisualPicker";
import { RangePicker } from "./RangePicker";
import { AnswerMethodIllustration } from "./SetupIllustrations";
import { SetupOptionCard } from "./SetupOptionCard";

interface FreePracticeSetupProps {
  onStart: () => void;
}

type StepId =
  | "clef"
  | "method"
  | "instrument"
  | "range"
  | "accidentals"
  | "difficulty"
  | "summary";

type StepDirection = "forward" | "back";

const ALL_STEPS: readonly StepId[] = [
  "clef",
  "method",
  "instrument",
  "range",
  "accidentals",
  "difficulty",
  "summary",
];

const STEP_LABELS: Readonly<Record<StepId, string>> = {
  clef: "Clave",
  method: "Respuesta",
  instrument: "Instrumento",
  range: "Rango",
  accidentals: "Alteraciones",
  difficulty: "Dificultad",
  summary: "Resumen",
};

const DIFFICULTY_DESCRIPTIONS: Readonly<Record<string, string>> = {
  easy: "Menos opciones para fijarte en la nota con calma.",
  normal: "Un equilibrio cómodo para practicar cada día.",
  expert: "Más candidatas para leer con seguridad y agilidad.",
};

function compactPitchAt(clef: ClefId, position: number): string {
  const pitch = getPitchAtPosition(clef, position);
  return `${spanishNoteName(pitch)}${pitch.octave}`;
}

function getStepCopy(
  step: StepId,
  settings: FreePracticeSettings,
): { title: string; description: string } {
  switch (step) {
    case "clef":
      return {
        title: "¿En qué clave quieres leer?",
        description:
          "Elige una clave. Verás su pentagrama real antes de empezar y podrás cambiarla cuando quieras.",
      };
    case "method":
      return {
        title: "¿Cómo quieres responder?",
        description:
          "Elige entre varias opciones de nota o toca una tecla del teclado fijo de Do a Si, sin nombres visibles.",
      };
    case "instrument":
      return {
        title: "¿Qué instrumento tocas?",
        description:
          "Solo como referencia para sugerirte un rango cómodo. No cambia la clave ni limita lo que puedes practicar.",
      };
    case "range":
      return {
        title: "¿Qué notas quieres practicar?",
        description:
          settings.answerMethod === "keyboard"
            ? "Elige un rango predefinido o ajústalo a tu gusto. El teclado de respuesta siempre será la misma octava fija de Do a Si."
            : "Elige un rango predefinido o ajústalo a tu gusto. Las notas se adaptan a la clave seleccionada.",
      };
    case "accidentals":
      return {
        title: "¿Quieres incluir alteraciones?",
        description:
          settings.answerMethod === "keyboard"
            ? "Con sostenidos y bemoles se activarán también las teclas negras del teclado."
            : "Los sostenidos (♯) y bemoles (♭) suben o bajan medio tono una nota natural.",
      };
    case "difficulty":
      return {
        title: "Elige la dificultad",
        description:
          "Decide cuántas opciones tendrás por pregunta. La respuesta correcta siempre está entre ellas.",
      };
    case "summary":
      return {
        title: "Todo listo para practicar",
        description:
          "Revisa tu configuración. Puedes cambiar cualquier ajuste antes de empezar la sesión.",
      };
  }
}

function SetupSkeleton() {
  return (
    <div
      className="card animate-pulse overflow-hidden"
      role="status"
      aria-label="Cargando configuración"
    >
      <div className="border-b border-line px-5 pb-4 pt-5 sm:px-8 sm:pb-5 sm:pt-7">
        <div className="flex items-center justify-between gap-4">
          <div className="h-4 w-36 rounded-full bg-surface-2" />
          <div className="h-6 w-24 rounded-full bg-surface-2" />
        </div>
        <div className="mt-4 h-2 rounded-full bg-surface-2" />
      </div>
      <div className="space-y-4 px-5 py-8 sm:px-8 sm:py-10">
        <div className="h-8 w-2/3 rounded-xl bg-surface-2" />
        <div className="h-4 w-full max-w-md rounded-lg bg-surface-2" />
        <div className="grid grid-cols-2 gap-3 pt-3 sm:gap-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-36 rounded-3xl bg-surface-2" />
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-line px-5 py-4 sm:px-8">
        <div className="h-12 w-24 rounded-full bg-surface-2" />
        <div className="h-12 w-36 rounded-full bg-surface-2" />
      </div>
    </div>
  );
}

export function FreePracticeSetup({ onStart }: FreePracticeSetupProps) {
  const { hydrated } = useSolFa();
  if (!hydrated) return <SetupSkeleton />;
  return <FreePracticeWizard onStart={onStart} />;
}

function FreePracticeWizard({ onStart }: FreePracticeSetupProps) {
  const { state, setLastClef, setFreeSettings } = useSolFa();
  const [stepId, setStepId] = useState<StepId>("clef");
  const [direction, setDirection] = useState<StepDirection>("forward");
  const cardRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStepRef = useRef<StepId>("clef");

  const clef = state.preferences.lastClef;
  const settings = state.preferences.freePractice;

  const visibleSteps = ALL_STEPS.filter(
    (step) =>
      step !== "difficulty" || settings.answerMethod === "choices",
  );
  const indexInVisible = visibleSteps.indexOf(stepId);
  const currentStep =
    indexInVisible >= 0 ? stepId : visibleSteps[visibleSteps.length - 1];
  const currentIndex = visibleSteps.indexOf(currentStep);
  const isFirst = currentIndex === 0;
  const isSummary = currentStep === "summary";
  const progressPercent =
    ((currentIndex + 1) / visibleSteps.length) * 100;
  const copy = getStepCopy(currentStep, settings);
  const instrumentInfo =
    INSTRUMENT_OPTIONS.find(
      (option) => option.value === settings.instrument,
    ) ?? INSTRUMENT_OPTIONS[0];
  const suggestion = getInstrumentSuggestion(settings.instrument, clef);

  useEffect(() => {
    if (previousStepRef.current === currentStep) return;
    previousStepRef.current = currentStep;

    headingRef.current?.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    cardRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [currentStep]);

  const updateSettings = (partial: Partial<FreePracticeSettings>) => {
    setFreeSettings({ ...settings, ...partial });
  };

  const goToStep = (target: StepId) => {
    const targetIndex = visibleSteps.indexOf(target);
    if (targetIndex < 0) return;
    setDirection(targetIndex < currentIndex ? "back" : "forward");
    setStepId(target);
  };

  const goNext = () => {
    const next = visibleSteps[currentIndex + 1];
    if (!next) return;
    setDirection("forward");
    setStepId(next);
  };

  const goBack = () => {
    const previous = visibleSteps[currentIndex - 1];
    if (!previous) return;
    setDirection("back");
    setStepId(previous);
  };

  const applySuggestion = () => {
    if (!suggestion) return;
    updateSettings({
      includeLedgerLines: true,
      minPosition: suggestion.minPosition,
      maxPosition: suggestion.maxPosition,
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case "clef":
        return (
          <div>
            <ClefVisualPicker value={clef} onChange={setLastClef} />
            <p className="mt-4 text-xs leading-relaxed text-muted sm:text-sm">
              Cada clave guarda su propio progreso y su repaso de fallos en este
              dispositivo.
            </p>
          </div>
        );

      case "method":
        return (
          <div>
            <div
              role="group"
              aria-label="Método de respuesta"
              className="grid gap-3 sm:grid-cols-2 sm:gap-4"
            >
              {ANSWER_METHOD_OPTIONS.map((option) => {
                const active = settings.answerMethod === option.value;
                return (
                  <SetupOptionCard
                    key={option.value}
                    active={active}
                    onClick={() =>
                      updateSettings({ answerMethod: option.value })
                    }
                  >
                    <AnswerMethodIllustration method={option.value} />
                    <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                      {option.label}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                      {option.hint}
                    </span>
                  </SetupOptionCard>
                );
              })}
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-bg/40 p-4">
              <p className="text-sm font-semibold text-ink">
                {settings.answerMethod === "keyboard"
                  ? "Teclado fijo de Do a Si, sin nombres"
                  : "Opciones de nota, como hasta ahora"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                {settings.answerMethod === "keyboard"
                  ? "Verás siempre las mismas 12 teclas (7 blancas y 5 negras), de Do a Si. Responderás pulsando la tecla con el nombre de la nota, aunque aparezca en otra octava. Con alteraciones se aceptan enarmónicos como Fa♯ y Sol♭."
                  : "Elegirás la nota correcta entre varias opciones. La dificultad decide si hay 3, 4 o 6 opciones por pregunta."}
              </p>
            </div>
          </div>
        );

      case "instrument":
        return (
          <div>
            <div
              role="group"
              aria-label="Instrumento de referencia"
              className="grid gap-3 sm:grid-cols-2 sm:gap-4"
            >
              {INSTRUMENT_OPTIONS.map((option) => (
                <SetupOptionCard
                  key={option.value}
                  active={settings.instrument === option.value}
                  onClick={() =>
                    updateSettings({ instrument: option.value })
                  }
                >
                  <span className="block pr-8 font-display text-lg font-semibold leading-tight text-ink">
                    {option.label}
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-muted sm:text-sm">
                    {option.hint}
                  </span>
                </SetupOptionCard>
              ))}
            </div>

            {(suggestion || settings.instrument !== "none") && (
              <div className="mt-4 rounded-2xl border border-line bg-bg/40 p-4">
                {suggestion ? (
                  <div className="flex flex-col gap-3 rounded-2xl border border-accent/25 bg-accent-soft/45 p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-ink">
                        Rango sugerido en {CLEFS[clef].shortName}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {compactPitchAt(clef, suggestion.minPosition)} –{" "}
                        {compactPitchAt(clef, suggestion.maxPosition)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={applySuggestion}
                      className={buttonClassName({
                        variant: "secondary",
                        size: "sm",
                        className: "shrink-0",
                      })}
                    >
                      Aplicar rango sugerido
                    </button>
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-muted sm:text-sm">
                    No hay un rango sugerido para esta combinación de
                    instrumento y clave; puedes elegir el tuyo en el siguiente
                    paso.
                  </p>
                )}
              </div>
            )}
          </div>
        );

      case "range":
        return (
          <RangePicker
            clef={clef}
            settings={settings}
            onChange={setFreeSettings}
          />
        );

      case "accidentals":
        return (
          <div>
            <div
              role="group"
              aria-label="Alteraciones"
              className="grid gap-3 sm:grid-cols-2 sm:gap-4"
            >
              <SetupOptionCard
                active={!settings.includeAccidentals}
                onClick={() => updateSettings({ includeAccidentals: false })}
              >
                <span className="flex h-24 w-full flex-wrap items-center justify-center gap-2 rounded-2xl bg-surface-2/45 px-3">
                  {["Do", "Re", "Mi", "Fa"].map((name) => (
                    <span
                      key={name}
                      className="rounded-xl border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink shadow-sm"
                    >
                      {name}
                    </span>
                  ))}
                </span>
                <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                  Solo notas naturales
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                  Práctica centrada en las notas sin sostenidos ni bemoles.
                  {settings.answerMethod === "keyboard"
                    ? " Las teclas negras quedarán desactivadas."
                    : ""}
                </span>
              </SetupOptionCard>

              <SetupOptionCard
                active={settings.includeAccidentals}
                onClick={() => updateSettings({ includeAccidentals: true })}
              >
                <span className="flex h-24 w-full items-center justify-center gap-3 rounded-2xl bg-surface-2/45 px-3">
                  {["♯", "♭", "♮"].map((symbol, index) => (
                    <span
                      key={symbol}
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border font-display text-3xl font-semibold shadow-sm ${
                        index < 2
                          ? "border-accent/40 bg-accent-soft text-accent-strong"
                          : "border-line bg-surface text-ink"
                      }`}
                    >
                      {symbol}
                    </span>
                  ))}
                </span>
                <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                  Con sostenidos y bemoles
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                  Aparecen alteraciones ocasionales (♯ y ♭).
                  {settings.answerMethod === "keyboard"
                    ? " También podrás responder con las teclas negras."
                    : ""}
                </span>
              </SetupOptionCard>
            </div>
          </div>
        );

      case "difficulty":
        return (
          <div
            role="group"
            aria-label="Dificultad"
            className="grid gap-3 sm:grid-cols-3"
          >
            {DIFFICULTY_OPTIONS.map((option) => {
              const active = settings.difficulty === option.value;
              const count = OPTION_COUNTS[option.value];
              return (
                <SetupOptionCard
                  key={option.value}
                  active={active}
                  onClick={() =>
                    updateSettings({ difficulty: option.value })
                  }
                >
                  <span className="flex h-20 w-full flex-col items-center justify-center gap-2 rounded-2xl bg-surface-2/45">
                    <span className="flex flex-wrap items-center justify-center gap-1.5 px-2">
                      {Array.from({ length: count }, (_, dot) => (
                        <span
                          key={dot}
                          className={`h-4 w-4 rounded-md border transition-colors ${
                            active
                              ? "border-accent-solid bg-accent-solid/80"
                              : "border-line bg-surface"
                          }`}
                        />
                      ))}
                    </span>
                    <span className="text-xs font-semibold text-muted">
                      {option.hint}
                    </span>
                  </span>
                  <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                    {option.label}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                    {DIFFICULTY_DESCRIPTIONS[option.value]}
                  </span>
                </SetupOptionCard>
              );
            })}
          </div>
        );

      case "summary": {
        const lowLabel = compactPitchAt(clef, settings.minPosition);
        const highLabel = compactPitchAt(clef, settings.maxPosition);
        const difficultyInfo =
          DIFFICULTY_OPTIONS.find(
            (option) => option.value === settings.difficulty,
          ) ?? DIFFICULTY_OPTIONS[1];
        const rows: {
          readonly step: StepId;
          readonly label: string;
          readonly value: string;
        }[] = [
          {
            step: "clef",
            label: "Clave",
            value: CLEFS[clef].displayName,
          },
          {
            step: "method",
            label: "Respuesta",
            value:
              settings.answerMethod === "keyboard"
                ? "Teclado de piano · Do a Si fijo"
                : "Nombres de notas",
          },
          {
            step: "instrument",
            label: "Instrumento de referencia",
            value: instrumentInfo.label,
          },
          {
            step: "range",
            label: "Rango de notas",
            value: `${lowLabel} a ${highLabel}${
              settings.includeLedgerLines
                ? " · con líneas adicionales"
                : ""
            }`,
          },
          {
            step: "accidentals",
            label: "Alteraciones",
            value: settings.includeAccidentals
              ? "Con sostenidos y bemoles"
              : "Solo notas naturales",
          },
          ...(settings.answerMethod === "choices"
            ? [
                {
                  step: "difficulty" as const,
                  label: "Dificultad",
                  value: `${difficultyInfo.label} · ${difficultyInfo.hint}`,
                },
              ]
            : []),
        ];

        return (
          <div>
            <div className="rounded-3xl border border-line bg-bg/35 p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,170px)_minmax(0,1fr)] sm:items-center">
                <div className="rounded-2xl border border-line bg-surface p-2 text-staff">
                  <VexFlowDiagram
                    variant="clef"
                    clef={clef}
                    decorative
                    className="text-staff"
                  />
                </div>
                <div>
                  <p className="eyebrow">Sesión de práctica libre</p>
                  <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
                    {CLEFS[clef].displayName}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {settings.answerMethod === "keyboard"
                      ? "Responderás tocando una tecla del teclado fijo de Do a Si."
                      : "Responderás eligiendo entre opciones de nota."}{" "}
                    {settings.includeAccidentals
                      ? "Incluye alteraciones."
                      : "Solo notas naturales."}
                  </p>
                </div>
              </div>
            </div>

            <ul className="mt-4 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-bg/25">
              {rows.map((row) => (
                <li
                  key={row.step}
                  className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                      {row.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold leading-snug text-ink sm:text-[0.95rem]">
                      {row.value}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToStep(row.step)}
                    aria-label={`Cambiar ${row.label.toLowerCase()}`}
                    className="shrink-0 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-accent-strong transition-colors hover:border-accent hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    Cambiar
                  </button>
                </li>
              ))}
            </ul>

            <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
              Tus preferencias se guardan automáticamente solo en este
              dispositivo.
            </p>
          </div>
        );
      }
    }
  };

  return (
    <section
      ref={cardRef}
      aria-label="Configuración de práctica libre"
      className="card scroll-mt-24 overflow-hidden"
    >
      <header className="border-b border-line bg-bg/20 px-5 pb-4 pt-5 sm:px-8 sm:pb-5 sm:pt-6">
        <div className="flex items-center justify-between gap-4">
          <p className="eyebrow">Configuración de la sesión</p>
          <span className="shrink-0 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-muted">
            Paso {currentIndex + 1} de {visibleSteps.length}
          </span>
        </div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-label="Progreso de la configuración"
          aria-valuemin={1}
          aria-valuemax={visibleSteps.length}
          aria-valuenow={currentIndex + 1}
          aria-valuetext={`Paso ${currentIndex + 1} de ${visibleSteps.length}: ${STEP_LABELS[currentStep]}`}
        >
          <div
            className="h-full rounded-full bg-accent-solid transition-[width] duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <div className="min-h-[22rem] px-5 py-6 sm:min-h-[25rem] sm:px-8 sm:py-8">
        <div
          key={currentStep}
          className={
            direction === "forward"
              ? "animate-wizard-forward"
              : "animate-wizard-back"
          }
        >
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink outline-none sm:text-3xl"
          >
            {copy.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {copy.description}
          </p>
          <div className="mt-6">{renderStep()}</div>
        </div>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-line bg-bg/35 px-5 py-4 sm:px-8">
        <Button
          variant="secondary"
          size="lg"
          onClick={goBack}
          disabled={isFirst}
          className="shrink-0 px-4 sm:px-5"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Atrás
        </Button>

        {isSummary ? (
          <Button
            size="lg"
            onClick={onStart}
            className="min-w-0 flex-1 sm:flex-none sm:min-w-[240px]"
          >
            <PlayIcon className="h-4 w-4" />
            Empezar a practicar
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={goNext}
            className="min-w-0 flex-1 sm:flex-none sm:min-w-[170px]"
          >
            Siguiente
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
        )}
      </footer>
    </section>
  );
}
