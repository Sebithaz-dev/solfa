"use client";

import { useEffect, useRef, useState } from "react";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { Button } from "@/components/ui/Button";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  InfoIcon,
  PlayIcon,
  SpeakerIcon,
} from "@/components/ui/Icons";
import { playTones, stopAudio, unlockAudio } from "@/lib/audio/synth";
import {
  getEarPreviewTones,
  getEarReferenceTones,
} from "@/lib/ear/audio";
import {
  EAR_MODE_OPTIONS,
  type EarTrainingSettings,
} from "@/lib/ear/settings";
import {
  getEarTonality,
  getTonalitiesByMode,
  type EarTonalityId,
} from "@/lib/ear/tonalities";
import {
  DIFFICULTY_OPTIONS,
  OPTION_COUNTS,
  type Difficulty,
} from "@/lib/practice/settings";
import { SetupOptionCard } from "@/components/practice/SetupOptionCard";
import { EarModeIllustration } from "./EarIllustrations";

interface EarSetupProps {
  onStart: () => void;
}

type EarStepId =
  | "mode"
  | "tonality"
  | "accidentals"
  | "difficulty"
  | "summary";
type StepDirection = "forward" | "back";

const ALL_STEPS: readonly EarStepId[] = [
  "mode",
  "tonality",
  "accidentals",
  "difficulty",
  "summary",
];

const STEP_LABELS: Readonly<Record<EarStepId, string>> = {
  mode: "Modo",
  tonality: "Tonalidad",
  accidentals: "Alteraciones",
  difficulty: "Dificultad",
  summary: "Resumen",
};

const TONALITY_GROUPS = [
  { mode: "major", label: "Tonalidades mayores" },
  { mode: "minor", label: "Tonalidades menores" },
] as const;

const NATURAL_NOTES = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
const ALTERED_NOTES = ["Do♯", "Re♯", "Fa♯", "Sol♯", "La♯"];

function getStepCopy(
  step: EarStepId,
  settings: EarTrainingSettings,
): { title: string; description: string } {
  switch (step) {
    case "mode":
      return {
        title: "¿Qué quieres entrenar?",
        description:
          "Elige si quieres reconocer una nota por su sonido o la distancia entre dos notas.",
      };
    case "tonality":
      return {
        title: "¿En qué tonalidad?",
        description:
          "Elige un centro tonal del círculo de quintas. Su tónica será el sonido de referencia al reconocer notas.",
      };
    case "accidentals":
      return {
        title: "¿Incluimos alteraciones?",
        description:
          "Sin alteraciones solo oirás las siete notas naturales. Con sostenidos se añaden las cinco notas alteradas de la octava.",
      };
    case "difficulty":
      return {
        title: "Elige la dificultad",
        description:
          settings.mode === "note"
            ? "Decide cuántas opciones tendrás para reconocer cada nota."
            : "Decide cuántas opciones tendrás y qué intervalos pueden aparecer.",
      };
    case "summary":
      return {
        title: "Todo listo para escuchar",
        description:
          "Revisa tu configuración. Puedes cambiar cualquier ajuste antes de empezar.",
      };
  }
}

function getDifficultyDescription(
  settings: EarTrainingSettings,
  difficulty: Difficulty,
): string {
  if (settings.mode === "note") {
    if (difficulty === "easy") {
      return "3 opciones para identificar la nota con calma.";
    }
    if (difficulty === "normal") {
      return "4 opciones: un equilibrio cómodo para practicar cada día.";
    }
    return settings.includeAccidentals
      ? "6 opciones entre las 12 notas de la octava."
      : "6 opciones entre las 7 notas naturales.";
  }
  if (difficulty === "easy") {
    return "3 opciones entre los intervalos más frecuentes.";
  }
  if (difficulty === "normal") {
    return "4 opciones con intervalos habituales.";
  }
  return "6 opciones con todos los intervalos, incluido el tritono.";
}

function SetupSkeleton() {
  return (
    <div
      className="card animate-pulse overflow-hidden"
      role="status"
      aria-label="Cargando configuración de oído"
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
        <div className="grid gap-3 pt-3 sm:grid-cols-2 sm:gap-4">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="h-44 rounded-3xl bg-surface-2" />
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

export function EarSetup({ onStart }: EarSetupProps) {
  const { hydrated } = useSolFa();
  if (!hydrated) return <SetupSkeleton />;
  return <EarSetupWizard onStart={onStart} />;
}

function EarSetupWizard({ onStart }: EarSetupProps) {
  const { state, setEarSettings } = useSolFa();
  const [stepId, setStepId] = useState<EarStepId>("mode");
  const [direction, setDirection] = useState<StepDirection>("forward");
  const cardRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStepRef = useRef<EarStepId>("mode");

  const settings = state.preferences.earTraining;
  const visibleSteps = ALL_STEPS.filter(
    (step) =>
      (step !== "accidentals" && step !== "tonality") ||
      settings.mode === "note",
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

  useEffect(() => {
    if (previousStepRef.current === currentStep) return;
    previousStepRef.current = currentStep;

    stopAudio();
    headingRef.current?.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    cardRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [currentStep]);

  useEffect(() => () => stopAudio(), []);

  const updateSettings = (partial: Partial<EarTrainingSettings>) => {
    setEarSettings({ ...settings, ...partial });
  };

  const goToStep = (target: EarStepId) => {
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

  const handleTestSound = () => {
    unlockAudio();
    playTones(getEarPreviewTones(settings));
  };

  const handlePlayReference = () => {
    unlockAudio();
    playTones(getEarReferenceTones(settings.tonality));
  };

  const renderStep = () => {
    switch (currentStep) {
      case "mode":
        return (
          <div>
            <div
              role="group"
              aria-label="Modo de entrenamiento"
              className="grid gap-3 sm:grid-cols-2 sm:gap-4"
            >
              {EAR_MODE_OPTIONS.map((option) => (
                <SetupOptionCard
                  key={option.value}
                  active={settings.mode === option.value}
                  onClick={() => updateSettings({ mode: option.value })}
                >
                  <EarModeIllustration mode={option.value} />
                  <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                    {option.label}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                    {option.hint}
                  </span>
                </SetupOptionCard>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-bg/40 p-4">
              <p className="text-sm font-semibold text-ink">
                {settings.mode === "note"
                  ? "Una nota por ejercicio"
                  : "Dos notas por ejercicio"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                {settings.mode === "note"
                  ? "Escucharás una sola nota y elegirás su nombre. Puedes oír la tónica de la tonalidad que elijas como referencia; con alteraciones se incluyen las 12 notas de la octava."
                  : "Escucharás dos notas seguidas, primero la grave y después la aguda, y elegirás qué intervalo forman. La dificultad decide cuántos intervalos posibles entran."}
              </p>
            </div>
          </div>
        );

      case "tonality": {
        const tonality = getEarTonality(settings.tonality);
        return (
          <div>
            <div className="space-y-5">
              {TONALITY_GROUPS.map((group) => (
                <div key={group.mode}>
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <h3 className="text-sm font-semibold text-ink">
                      {group.label}
                    </h3>
                    <span className="text-[11px] text-muted">
                      Orden del círculo de quintas
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label={group.label}
                    className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                  >
                    {getTonalitiesByMode(group.mode).map((item) => {
                      const active = settings.tonality === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            updateSettings({
                              tonality: item.id as EarTonalityId,
                            })
                          }
                          className={`relative flex min-h-[3.25rem] flex-col items-start justify-center rounded-2xl border px-3 py-2 pr-7 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:translate-y-px ${
                            active
                              ? "border-accent bg-accent-soft/65 shadow-sm"
                              : "border-line bg-bg/35 hover:border-accent/60 hover:bg-accent-soft/25"
                          }`}
                        >
                          <span
                            className={`text-[13px] font-semibold leading-tight ${
                              active ? "text-accent-strong" : "text-ink"
                            }`}
                          >
                            {item.label}
                          </span>
                          <span className="mt-0.5 text-[11px] font-medium text-muted">
                            {item.signatureLabel}
                          </span>
                          {active && (
                            <CheckIcon
                              aria-hidden="true"
                              className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-accent-strong"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-line bg-bg/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                  Sonido de referencia
                </p>
                <p className="mt-0.5 text-sm font-semibold text-ink">
                  {tonality.tonicLabel}{" "}
                  <span className="font-normal text-muted">
                    · {tonality.label} · {tonality.signatureLabel}
                  </span>
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={handlePlayReference}
                className="shrink-0"
              >
                <SpeakerIcon className="h-3.5 w-3.5" />
                Oír {tonality.tonicLabel}
              </Button>
            </div>
          </div>
        );
      }

      case "accidentals":
        return (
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
                {NATURAL_NOTES.map((name) => (
                  <span
                    key={name}
                    className="rounded-xl border border-line bg-surface px-2.5 py-1.5 text-sm font-semibold text-ink shadow-sm"
                  >
                    {name}
                  </span>
                ))}
              </span>
              <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                Solo notas naturales
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                Las 7 notas de la octava: Do, Re, Mi, Fa, Sol, La y Si.
              </span>
            </SetupOptionCard>

            <SetupOptionCard
              active={settings.includeAccidentals}
              onClick={() => updateSettings({ includeAccidentals: true })}
            >
              <span className="flex h-24 w-full flex-wrap items-center justify-center gap-2 rounded-2xl bg-surface-2/45 px-3">
                {ALTERED_NOTES.map((name) => (
                  <span
                    key={name}
                    className="rounded-xl border border-accent/40 bg-accent-soft px-2.5 py-1.5 text-sm font-semibold text-accent-strong shadow-sm"
                  >
                    {name}
                  </span>
                ))}
              </span>
              <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                Con sostenidos
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                Se añaden las 5 notas alteradas: Do♯, Re♯, Fa♯, Sol♯ y La♯.
              </span>
            </SetupOptionCard>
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
                    {getDifficultyDescription(settings, option.value)}
                  </span>
                </SetupOptionCard>
              );
            })}
          </div>
        );

      case "summary": {
        const difficultyInfo =
          DIFFICULTY_OPTIONS.find(
            (option) => option.value === settings.difficulty,
          ) ?? DIFFICULTY_OPTIONS[1];
        const optionCount = OPTION_COUNTS[settings.difficulty];
        const summaryTonality = getEarTonality(settings.tonality);
        const modeLabel =
          settings.mode === "note"
            ? "Reconocer notas"
            : "Reconocer intervalos";
        const summarySentence =
          settings.mode === "note"
            ? `Escucharás una nota y elegirás su nombre entre ${optionCount} opciones. Referencia: ${summaryTonality.tonicLabel} (${summaryTonality.label}). ${
                settings.includeAccidentals
                  ? "Se incluyen las 12 notas de la octava."
                  : "Solo notas naturales."
              }`
            : `Escucharás dos notas seguidas y elegirás qué intervalo forman entre ${optionCount} opciones.`;

        const rows: {
          readonly step: EarStepId;
          readonly label: string;
          readonly value: string;
        }[] = [
          {
            step: "mode",
            label: "Modo",
            value: modeLabel,
          },
          ...(settings.mode === "note"
            ? [
                {
                  step: "tonality" as const,
                  label: "Tonalidad",
                  value: `${summaryTonality.label} · referencia ${summaryTonality.tonicLabel}`,
                },
                {
                  step: "accidentals" as const,
                  label: "Alteraciones",
                  value: settings.includeAccidentals
                    ? "Con sostenidos (12 notas)"
                    : "Solo notas naturales",
                },
              ]
            : []),
          {
            step: "difficulty",
            label: "Dificultad",
            value: `${difficultyInfo.label} · ${difficultyInfo.hint}`,
          },
        ];

        return (
          <div>
            <div className="rounded-3xl border border-line bg-bg/35 p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,170px)_minmax(0,1fr)] sm:items-center">
                <div className="rounded-2xl border border-line bg-surface p-2">
                  <EarModeIllustration
                    mode={settings.mode}
                    className="h-24 w-full"
                  />
                </div>
                <div>
                  <p className="eyebrow">Entrenamiento auditivo</p>
                  <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
                    {modeLabel}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {summarySentence}
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleTestSound}
                    className="mt-3"
                  >
                    <SpeakerIcon className="h-3.5 w-3.5" />
                    {settings.mode === "note"
                      ? "Probar referencia"
                      : "Probar sonido"}
                  </Button>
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
              Tu progreso de oído se guarda por separado en este dispositivo.
            </p>
          </div>
        );
      }
    }
  };

  return (
    <section
      ref={cardRef}
      aria-label="Configuración de entrenamiento auditivo"
      className="card scroll-mt-24 overflow-hidden"
    >
      <header className="border-b border-line bg-bg/20 px-5 pb-4 pt-5 sm:px-8 sm:pb-5 sm:pt-6">
        <div className="flex items-center justify-between gap-4">
          <p className="eyebrow">Configuración del oído</p>
          <span className="shrink-0 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-muted">
            Paso {currentIndex + 1} de {visibleSteps.length}
          </span>
        </div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-label="Progreso de la configuración de oído"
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
            Empezar a entrenar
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
