"use client";

import { Button } from "@/components/ui/Button";
import { PlayIcon } from "@/components/ui/Icons";
import {
  TIME_SIGNATURES,
  type TimeSignatureId,
} from "@/lib/rhythm/figures";
import {
  RHYTHM_ANSWER_MODE_OPTIONS,
  RHYTHM_BPM_MAX,
  RHYTHM_BPM_MIN,
  RHYTHM_DIFFICULTY_OPTIONS,
  RHYTHM_TOLERANCE_OPTIONS,
  type RhythmSettings,
} from "@/lib/rhythm/settings";

interface RhythmTapSetupProps {
  settings: RhythmSettings;
  onChange: (settings: RhythmSettings) => void;
  onStart: () => void;
}

function OptionButton({
  active,
  onClick,
  label,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-[2.75rem] flex-col items-center justify-center rounded-2xl border px-2.5 py-2 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:translate-y-0 ${
        active
          ? "border-accent bg-accent-soft/70 text-accent-strong shadow-sm"
          : "border-line bg-bg/40 text-muted hover:border-accent/50 hover:text-ink"
      }`}
    >
      <span className="text-sm font-semibold leading-tight">{label}</span>
      {hint && (
        <span className="mt-0.5 text-[11px] leading-snug opacity-80">
          {hint}
        </span>
      )}
    </button>
  );
}

export function RhythmTapSetup({
  settings,
  onChange,
  onStart,
}: RhythmTapSetupProps) {
  const isTap = settings.answerMode === "tap";
  const tolerance =
    RHYTHM_TOLERANCE_OPTIONS.find(
      (option) => option.value === settings.toleranceMs,
    ) ?? RHYTHM_TOLERANCE_OPTIONS[1];

  return (
    <div className="space-y-5">
      <section
        className="card p-5 sm:p-6"
        aria-labelledby="rhythm-answer-mode-heading"
      >
        <p className="eyebrow">Respuesta</p>
        <h2
          id="rhythm-answer-mode-heading"
          className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
        >
          ¿Cómo quieres leer el ritmo?
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {RHYTHM_ANSWER_MODE_OPTIONS.map((option) => (
            <OptionButton
              key={option.value}
              active={settings.answerMode === option.value}
              onClick={() =>
                onChange({ ...settings, answerMode: option.value })
              }
              label={option.label}
              hint={option.hint}
            />
          ))}
        </div>
      </section>

      <section
        className="card p-5 sm:p-6"
        aria-labelledby="rhythm-meter-heading"
      >
        <p className="eyebrow">Compás</p>
        <h2
          id="rhythm-meter-heading"
          className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
        >
          Elige el compás
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {TIME_SIGNATURES.map((meter) => (
            <OptionButton
              key={meter.id}
              active={settings.timeSignature === meter.id}
              onClick={() =>
                onChange({
                  ...settings,
                  timeSignature: meter.id as TimeSignatureId,
                })
              }
              label={meter.id}
              hint={`${meter.numerator} ${meter.pulseName === "negra" ? "pulsos" : "corcheas"}`}
            />
          ))}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {
            TIME_SIGNATURES.find(
              (meter) => meter.id === settings.timeSignature,
            )?.description
          }
        </p>
      </section>

      <section
        className="card p-5 sm:p-6"
        aria-labelledby="rhythm-tempo-heading"
      >
        <p className="eyebrow">Tempo y exigencia</p>
        <h2
          id="rhythm-tempo-heading"
          className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
        >
          Ajusta el pulso a tu medida
        </h2>

        <div className="mt-5">
          <div className="flex items-end justify-between gap-3">
            <label
              htmlFor="rhythm-bpm"
              className="text-sm font-semibold text-ink"
            >
              Velocidad del pulso
            </label>
            <span className="font-display text-2xl font-semibold tabular-nums leading-none text-accent-strong">
              {settings.bpm}{" "}
              <span className="font-sans text-xs font-medium text-muted">
                BPM
              </span>
            </span>
          </div>
          <input
            id="rhythm-bpm"
            type="range"
            min={RHYTHM_BPM_MIN}
            max={RHYTHM_BPM_MAX}
            step={2}
            value={settings.bpm}
            onChange={(event) =>
              onChange({
                ...settings,
                bpm: Number(event.target.value),
              })
            }
            className="mt-3 h-2 w-full cursor-pointer accent-[var(--accent-solid)]"
            aria-valuetext={`${settings.bpm} pulsos por minuto`}
          />
          <div className="mt-1.5 flex justify-between text-[11px] text-muted">
            <span>{RHYTHM_BPM_MIN} lento</span>
            <span>{RHYTHM_BPM_MAX} rápido</span>
          </div>
        </div>

        {isTap && (
          <div className="mt-6">
            <p className="text-sm font-semibold text-ink">Tolerancia al pulsar</p>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
              {RHYTHM_TOLERANCE_OPTIONS.map((option) => (
                <OptionButton
                  key={option.value}
                  active={settings.toleranceMs === option.value}
                  onClick={() =>
                    onChange({
                      ...settings,
                      toleranceMs: option.value,
                    })
                  }
                  label={option.label}
                  hint={option.hint}
                />
              ))}
            </div>
          </div>
        )}

        {isTap && (
          <div className="mt-6">
            <p className="text-sm font-semibold text-ink">
              Duración del patrón
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:max-w-md">
              <OptionButton
                active={settings.measures === 1}
                onClick={() => onChange({ ...settings, measures: 1 })}
                label="Un compás"
                hint="Más corto y directo"
              />
              <OptionButton
                active={settings.measures === 2}
                onClick={() => onChange({ ...settings, measures: 2 })}
                label="Dos compases"
                hint="Mantén el pulso más tiempo"
              />
            </div>
          </div>
        )}

        <div className="mt-6">
          <p className="text-sm font-semibold text-ink">Dificultad rítmica</p>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
            {RHYTHM_DIFFICULTY_OPTIONS.map((option) => (
              <OptionButton
                key={option.value}
                active={settings.difficulty === option.value}
                onClick={() =>
                  onChange({ ...settings, difficulty: option.value })
                }
                label={option.label}
                hint={option.hint}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="card p-5 sm:p-6" aria-label="Resumen y comenzar">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="eyebrow">Resumen</p>
            <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink">
              {settings.timeSignature} · {settings.bpm} BPM ·{" "}
              {settings.difficulty === "easy"
                ? "Fácil"
                : settings.difficulty === "normal"
                  ? "Normal"
                  : "Reto"}
              {isTap
                ? ` · ${settings.measures === 1 ? "1 compás" : "2 compases"} · tolerancia ${tolerance.label.toLowerCase()} (${tolerance.hint.split(" · ")[0]})`
                : " · un compás por pregunta · sin pulsar"}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              {isTap
                ? "El metrónomo suena con Web Audio en tu navegador: un compás de entrada y después el pulso del patrón. Toca una vez por cada figura; los silencios no se tocan."
                : "Leerás un patrón de un compás y elegirás qué secuencia de figuras describe lo escrito. No hace falta pulsar a tempo."}
            </p>
          </div>
          <Button size="lg" onClick={onStart} className="w-full shrink-0 sm:w-auto">
            <PlayIcon className="h-4 w-4" />
            {isTap ? "Empezar a tempo" : "Empezar opción múltiple"}
          </Button>
        </div>
      </section>
    </div>
  );
}
