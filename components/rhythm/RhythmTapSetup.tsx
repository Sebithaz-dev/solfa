"use client";

import { useMemo, useState } from "react";
import { SetupOptionCard } from "@/components/practice/SetupOptionCard";
import {
  SetupSummaryList,
  type SetupSummaryRow,
} from "@/components/practice/SetupSummaryList";
import {
  SetupWizard,
  type SetupWizardDirection,
} from "@/components/practice/SetupWizard";
import { InfoIcon } from "@/components/ui/Icons";
import { createSeededRng } from "@/lib/exercises/rng";
import {
  getTimeSignature,
  TIME_SIGNATURES,
  type TimeSignatureId,
  type TimeSignatureInfo,
} from "@/lib/rhythm/figures";
import { generateTapPattern } from "@/lib/rhythm/patterns";
import {
  RHYTHM_ANSWER_MODE_OPTIONS,
  RHYTHM_BPM_MAX,
  RHYTHM_BPM_MIN,
  RHYTHM_DIFFICULTY_OPTIONS,
  RHYTHM_TOLERANCE_OPTIONS,
  type RhythmSettings,
} from "@/lib/rhythm/settings";
import { RhythmDiagram } from "./RhythmDiagram";
import {
  RhythmChoicesIllustration,
  RhythmDifficultyIllustration,
  RhythmMeasuresIllustration,
  RhythmTapIllustration,
} from "./RhythmSetupIllustrations";

interface RhythmTapSetupProps {
  settings: RhythmSettings;
  onChange: (settings: RhythmSettings) => void;
  onStart: () => void;
}

type StepId =
  | "mode"
  | "meter"
  | "tempo"
  | "tolerance"
  | "measures"
  | "difficulty"
  | "summary";

const ALL_STEPS: readonly StepId[] = [
  "mode",
  "meter",
  "tempo",
  "tolerance",
  "measures",
  "difficulty",
  "summary",
];

const STEP_LABELS: Readonly<Record<StepId, string>> = {
  mode: "Respuesta",
  meter: "Compás",
  tempo: "Tempo",
  tolerance: "Tolerancia",
  measures: "Duración",
  difficulty: "Dificultad",
  summary: "Resumen",
};

const METER_COPY: Readonly<
  Record<TimeSignatureId, { readonly title: string; readonly hint: string }>
> = {
  "2/4": {
    title: "Dos pulsos de negra",
    hint: "Acento al inicio del compás.",
  },
  "3/4": {
    title: "Tres pulsos de negra",
    hint: "Acento al inicio del compás.",
  },
  "4/4": {
    title: "Cuatro pulsos de negra",
    hint: "Acento al inicio del compás.",
  },
  "6/8": {
    title: "Dos tiempos de tres corcheas",
    hint: "Acentos al inicio y en la cuarta corchea.",
  },
};

function formatToleranceSeconds(toleranceMs: number): string {
  return (toleranceMs / 1000).toFixed(2).replace(".", ",");
}

function formatSeconds(seconds: number): string {
  return seconds.toFixed(2).replace(".", ",");
}

function getStepCopy(
  step: StepId,
  settings: RhythmSettings,
): { title: string; description: string } {
  switch (step) {
    case "mode":
      return {
        title: "¿Cómo quieres leer el ritmo?",
        description:
          "Elige si prefieres seguir el pulso con el metrónomo o leer el patrón y responder sin pulsar.",
      };
    case "meter":
      return {
        title: "¿En qué compás quieres leer?",
        description:
          "Elige el compás. El metrónomo acentúa el inicio de cada compás y, en 6/8, también el segundo grupo de tres corcheas.",
      };
    case "tempo":
      return {
        title: "Ajusta el pulso a tu medida",
        description:
          "Decide la velocidad del metrónomo. Puedes cambiarla antes de cada patrón.",
      };
    case "tolerance":
      return {
        title: "¿Cuánto margen quieres al pulsar?",
        description:
          "La tolerancia marca cuánto puede desviarse cada toque del pulso sin contar como fallo. Elige la que mejor se adapte a tu dispositivo.",
      };
    case "measures":
      return {
        title: "¿Cuánto quieres mantener el pulso?",
        description:
          "Elige si cada patrón ocupa un compás o dos. Cuanto más largo, más tiempo tendrás que sostener el tempo.",
      };
    case "difficulty":
      return {
        title: "Elige la dificultad rítmica",
        description:
          "Decide qué figuras y silencios aparecerán en los patrones. La dificultad no cambia el tempo ni la tolerancia.",
      };
    case "summary":
      return {
        title:
          settings.answerMode === "tap"
            ? "Todo listo para leer a tempo"
            : "Todo listo para leer el ritmo",
        description:
          "Revisa tu configuración. Puedes cambiar cualquier ajuste antes de empezar la sesión.",
      };
  }
}

function MeterPreview({ meter }: { meter: TimeSignatureInfo }) {
  const accents = new Set(meter.accents);
  return (
    <span className="flex h-24 w-full flex-col items-center justify-center gap-2 rounded-2xl bg-surface-2/45">
      <span
        aria-hidden="true"
        className="flex flex-col items-center font-display text-[1.65rem] font-semibold leading-[0.9] text-ink"
      >
        <span>{meter.numerator}</span>
        <span className="my-0.5 h-[2px] w-5 rounded-full bg-ink/70" />
        <span>{meter.denominator}</span>
      </span>
      <span aria-hidden="true" className="flex items-center gap-1.5">
        {meter.id === "6/8" ? (
          <>
            <span className="flex gap-1">
              {[0, 1, 2].map((beat) => (
                <span
                  key={beat}
                  className={`h-2 w-2 rounded-full ${
                    accents.has(beat) ? "bg-accent-solid" : "bg-ink/25"
                  }`}
                />
              ))}
            </span>
            <span className="h-2.5 w-px bg-line" />
            <span className="flex gap-1">
              {[3, 4, 5].map((beat) => (
                <span
                  key={beat}
                  className={`h-2 w-2 rounded-full ${
                    accents.has(beat) ? "bg-accent-solid" : "bg-ink/25"
                  }`}
                />
              ))}
            </span>
          </>
        ) : (
          Array.from({ length: meter.numerator }, (_, beat) => (
            <span
              key={beat}
              className={`h-2 w-2 rounded-full ${
                accents.has(beat) ? "bg-accent-solid" : "bg-ink/25"
              }`}
            />
          ))
        )}
      </span>
    </span>
  );
}

function TolerancePreview({
  toleranceMs,
  active,
}: {
  toleranceMs: number;
  active: boolean;
}) {
  const maxTolerance =
    RHYTHM_TOLERANCE_OPTIONS[RHYTHM_TOLERANCE_OPTIONS.length - 1]?.value ?? 280;
  const width = Math.max(
    12,
    Math.round((toleranceMs / maxTolerance) * 100),
  );

  return (
    <span className="flex h-24 w-full flex-col items-center justify-center gap-2.5 rounded-2xl bg-surface-2/45">
      <span className="font-display text-2xl font-semibold tabular-nums text-ink">
        ±{formatToleranceSeconds(toleranceMs)} s
      </span>
      <span
        aria-hidden="true"
        className="relative flex h-6 w-28 items-center justify-center"
      >
        <span className="absolute inset-x-0 h-1.5 rounded-full bg-surface" />
        <span
          className={`absolute h-1.5 rounded-full ${
            active ? "bg-accent/55" : "bg-ink/20"
          }`}
          style={{ width: `${width}%` }}
        />
        <span
          className={`relative h-3.5 w-1 rounded-full ${
            active ? "bg-accent-solid" : "bg-ink/35"
          }`}
        />
      </span>
    </span>
  );
}

export function RhythmTapSetup({
  settings,
  onChange,
  onStart,
}: RhythmTapSetupProps) {
  const [stepId, setStepId] = useState<StepId>("mode");
  const [direction, setDirection] =
    useState<SetupWizardDirection>("forward");

  const isTap = settings.answerMode === "tap";
  const visibleSteps = ALL_STEPS.filter((step) => {
    if (step === "tolerance" || step === "measures") return isTap;
    return true;
  });
  const indexInVisible = visibleSteps.indexOf(stepId);
  const currentStep =
    indexInVisible >= 0
      ? stepId
      : (visibleSteps[visibleSteps.length - 1] ?? "summary");
  const currentIndex = visibleSteps.indexOf(currentStep);
  const isFirst = currentIndex === 0;
  const isSummary = currentStep === "summary";
  const copy = getStepCopy(currentStep, settings);

  const meter = getTimeSignature(settings.timeSignature);
  const modeOption =
    RHYTHM_ANSWER_MODE_OPTIONS.find(
      (option) => option.value === settings.answerMode,
    ) ?? RHYTHM_ANSWER_MODE_OPTIONS[0];
  const tolerance =
    RHYTHM_TOLERANCE_OPTIONS.find(
      (option) => option.value === settings.toleranceMs,
    ) ?? RHYTHM_TOLERANCE_OPTIONS[1];
  const difficulty =
    RHYTHM_DIFFICULTY_OPTIONS.find(
      (option) => option.value === settings.difficulty,
    ) ?? RHYTHM_DIFFICULTY_OPTIONS[0];

  const previewPattern = useMemo(() => {
    const measures = settings.answerMode === "tap" ? settings.measures : 1;
    return generateTapPattern(
      settings.timeSignature,
      measures,
      settings.difficulty,
      createSeededRng(2026),
    );
  }, [
    settings.answerMode,
    settings.timeSignature,
    settings.measures,
    settings.difficulty,
  ]);

  const updateSettings = (partial: Partial<RhythmSettings>) => {
    onChange({ ...settings, ...partial });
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

  const renderStep = () => {
    switch (currentStep) {
      case "mode":
        return (
          <div
            role="group"
            aria-label="Modo de respuesta"
            className="grid gap-3 sm:grid-cols-2 sm:gap-4"
          >
            {RHYTHM_ANSWER_MODE_OPTIONS.map((option) => (
              <SetupOptionCard
                key={option.value}
                active={settings.answerMode === option.value}
                onClick={() => updateSettings({ answerMode: option.value })}
              >
                {option.value === "tap" ? (
                  <RhythmTapIllustration />
                ) : (
                  <RhythmChoicesIllustration />
                )}
                <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                  {option.label}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                  {option.hint}
                </span>
              </SetupOptionCard>
            ))}
          </div>
        );

      case "meter":
        return (
          <div
            role="group"
            aria-label="Compás"
            className="grid gap-3 sm:grid-cols-2 sm:gap-4"
          >
            {TIME_SIGNATURES.map((item) => {
              const meterCopy = METER_COPY[item.id];
              return (
                <SetupOptionCard
                  key={item.id}
                  active={settings.timeSignature === item.id}
                  onClick={() =>
                    updateSettings({ timeSignature: item.id })
                  }
                >
                  <MeterPreview meter={item} />
                  <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                    {meterCopy.title}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                    {meterCopy.hint}
                  </span>
                </SetupOptionCard>
              );
            })}
          </div>
        );

      case "tempo":
        return (
          <div>
            <div className="rounded-3xl border border-line bg-bg/35 p-4 sm:p-5">
              <div className="flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <label
                    htmlFor="rhythm-bpm"
                    className="text-sm font-semibold text-ink"
                  >
                    Velocidad del pulso
                  </label>
                  <p className="mt-1 text-xs text-muted sm:text-sm">
                    Pulsos por minuto del metrónomo.
                  </p>
                </div>
                <span className="shrink-0 font-display text-3xl font-semibold tabular-nums leading-none text-accent-strong sm:text-4xl">
                  {settings.bpm}
                  <span className="ml-1 font-sans text-xs font-medium text-muted">
                    BPM
                  </span>
                </span>
              </div>
              <input
                id="rhythm-bpm"
                type="range"
                min={RHYTHM_BPM_MIN}
                max={RHYTHM_BPM_MAX}
                step={1}
                value={settings.bpm}
                onChange={(event) =>
                  updateSettings({ bpm: Number(event.target.value) })
                }
                aria-valuetext={`${settings.bpm} pulsos por minuto`}
                className="mt-5 h-2 w-full cursor-pointer accent-[var(--accent-solid)]"
              />
              <div className="mt-2 flex justify-between text-[11px] text-muted">
                <span>{RHYTHM_BPM_MIN} · lento</span>
                <span>
                  {Math.round((RHYTHM_BPM_MIN + RHYTHM_BPM_MAX) / 2)} ·
                  moderado
                </span>
                <span>{RHYTHM_BPM_MAX} · rápido</span>
              </div>
            </div>
            <div className="mt-4 rounded-2xl border border-line bg-bg/40 p-4 text-xs leading-relaxed text-muted sm:text-sm">
              El pulso del metrónomo es la {meter.pulseName} en{" "}
              {settings.timeSignature}: a {settings.bpm} BPM suena uno cada{" "}
              {formatSeconds(60 / settings.bpm)} s.
            </div>
          </div>
        );

      case "tolerance":
        return (
          <div
            role="group"
            aria-label="Tolerancia al pulsar"
            className="grid gap-3 sm:grid-cols-3"
          >
            {RHYTHM_TOLERANCE_OPTIONS.map((option) => {
              const active = settings.toleranceMs === option.value;
              const hint =
                option.hint.split(" · ").slice(1).join(" · ") || option.hint;
              return (
                <SetupOptionCard
                  key={option.value}
                  active={active}
                  onClick={() =>
                    updateSettings({ toleranceMs: option.value })
                  }
                >
                  <TolerancePreview
                    toleranceMs={option.value}
                    active={active}
                  />
                  <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                    {option.label}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                    {hint}
                  </span>
                </SetupOptionCard>
              );
            })}
          </div>
        );

      case "measures":
        return (
          <div
            role="group"
            aria-label="Duración del patrón"
            className="grid gap-3 sm:grid-cols-2 sm:gap-4"
          >
            <SetupOptionCard
              active={settings.measures === 1}
              onClick={() => updateSettings({ measures: 1 })}
            >
              <RhythmMeasuresIllustration measures={1} meter={meter} />
              <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                Un compás
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                Más corto y directo: un compás de entrada y un solo compás para
                tocar.
              </span>
            </SetupOptionCard>

            <SetupOptionCard
              active={settings.measures === 2}
              onClick={() => updateSettings({ measures: 2 })}
            >
              <RhythmMeasuresIllustration measures={2} meter={meter} />
              <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                Dos compases
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                Mantén el pulso durante más tiempo antes de cada ronda.
              </span>
            </SetupOptionCard>
          </div>
        );

      case "difficulty":
        return (
          <div
            role="group"
            aria-label="Dificultad rítmica"
            className="grid gap-3 sm:grid-cols-3"
          >
            {RHYTHM_DIFFICULTY_OPTIONS.map((option) => (
              <SetupOptionCard
                key={option.value}
                active={settings.difficulty === option.value}
                onClick={() => updateSettings({ difficulty: option.value })}
              >
                <RhythmDifficultyIllustration difficulty={option.value} />
                <span className="mt-3 block pr-8 text-base font-semibold text-ink">
                  {option.label}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
                  {option.hint}
                </span>
              </SetupOptionCard>
            ))}
          </div>
        );

      case "summary": {
        const rows: readonly SetupSummaryRow<StepId>[] = [
          {
            step: "mode",
            label: "Respuesta",
            value: modeOption.label,
          },
          {
            step: "meter",
            label: "Compás",
            value: `${meter.id} · ${METER_COPY[meter.id].title}`,
          },
          {
            step: "tempo",
            label: "Tempo",
            value: `${settings.bpm} BPM · pulso de ${meter.pulseName}`,
          },
          ...(isTap
            ? [
                {
                  step: "tolerance" as const,
                  label: "Tolerancia al pulsar",
                  value: `${tolerance.label} · ±${formatToleranceSeconds(tolerance.value)} s`,
                },
                {
                  step: "measures" as const,
                  label: "Duración del patrón",
                  value:
                    settings.measures === 1 ? "Un compás" : "Dos compases",
                },
              ]
            : []),
          {
            step: "difficulty",
            label: "Dificultad rítmica",
            value: `${difficulty.label} · ${difficulty.hint}`,
          },
        ];

        return (
          <div>
            <div className="rounded-3xl border border-line bg-bg/35 p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)] sm:items-center">
                <div className="rounded-2xl border border-line bg-surface p-2 text-staff">
                  <RhythmDiagram
                    figures={previewPattern.figures}
                    timeSignature={previewPattern.timeSignature}
                    measures={previewPattern.measures}
                    decorative
                    className="text-staff"
                    label=""
                  />
                </div>
                <div>
                  <p className="eyebrow">
                    {isTap
                      ? "Sesión de lectura a tempo"
                      : "Sesión de opción múltiple"}
                  </p>
                  <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
                    {settings.timeSignature} · {settings.bpm} BPM
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {isTap
                      ? "Seguirás el metrónomo y tocarás una vez por cada figura con sonido; los silencios no se tocan."
                      : "Leerás un patrón de un compás y elegirás qué secuencia de figuras lo describe, sin pulsar."}
                  </p>
                </div>
              </div>
            </div>

            <SetupSummaryList rows={rows} onEdit={goToStep} />

            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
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
    <SetupWizard
      ariaLabel="Configuración de lectura rítmica"
      stepId={currentStep}
      stepIndex={currentIndex}
      stepCount={visibleSteps.length}
      stepName={STEP_LABELS[currentStep]}
      direction={direction}
      title={copy.title}
      description={copy.description}
      isFirst={isFirst}
      isSummary={isSummary}
      onBack={goBack}
      onNext={goNext}
      onStart={onStart}
      startLabel={
        isTap ? "Empezar a tempo" : "Empezar opción múltiple"
      }
    >
      {renderStep()}
    </SetupWizard>
  );
}
