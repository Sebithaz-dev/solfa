import {
  FIGURES,
  formatDurationLabel,
  TIME_SIGNATURES,
} from "@/lib/rhythm/figures";
import { RhythmDiagram } from "./RhythmDiagram";

const TIPS = [
  "Cuenta en voz alta marcando el pulso: la negra dura 1, la blanca 2 y la redonda 4.",
  "El puntillo añade la mitad del valor de la figura: la blanca con puntillo dura 3 pulsos.",
  "Las corcheas duran medio pulso y las semicorcheas un cuarto de pulso.",
  "Los silencios tienen la misma duración que su figura equivalente, pero no se tocan.",
  "En 6/8 hay seis corcheas por compás, normalmente agrupadas de tres en tres.",
] as const;

export function RhythmSchool() {
  return (
    <div className="space-y-10">
      <section aria-labelledby="rhythm-school-figures">
        <div className="flex items-end justify-between gap-4 border-b border-line/70 pb-3">
          <div>
            <p className="eyebrow">Escuela de figuras</p>
            <h2
              id="rhythm-school-figures"
              className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl"
            >
              Figuras y silencios
            </h2>
          </div>
          <span className="hidden text-sm text-muted sm:inline">
            Negra = 1 pulso
          </span>
        </div>

        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FIGURES.map((figure) => (
            <li
              key={figure.id}
              className="flex flex-col rounded-2xl border border-line/75 bg-surface/80 p-3.5 shadow-sm sm:p-4"
            >
              <div className="rounded-xl border border-line/60 bg-bg/45 px-1 py-1">
                <RhythmDiagram
                  figures={[figure.id]}
                  measures={1}
                  measureTicks={figure.ticks}
                  label={`${figure.isRest ? "Silencio" : "Figura"} ${figure.name}`}
                  className="max-w-[210px] mx-auto"
                />
              </div>
              <div className="mt-3 flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-semibold leading-tight tracking-[-0.01em] text-ink">
                  {figure.name}
                </h3>
                <span className="mt-0.5 shrink-0 rounded-full border border-accent/20 bg-accent-soft/60 px-2.5 py-0.5 text-[11px] font-semibold text-accent-strong">
                  {formatDurationLabel(figure.ticks)}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {figure.description}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="rhythm-school-meters">
        <div className="flex items-end justify-between gap-4 border-b border-line/70 pb-3">
          <div>
            <p className="eyebrow">Compases</p>
            <h2
              id="rhythm-school-meters"
              className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl"
            >
              Cuántos pulsos caben
            </h2>
          </div>
        </div>

        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TIME_SIGNATURES.map((meter) => (
            <li
              key={meter.id}
              className="rounded-2xl border border-line/75 bg-surface/80 p-4 shadow-sm"
            >
              <p className="font-display text-3xl font-semibold tracking-[-0.03em] text-accent-strong">
                {meter.id}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {meter.description}
              </p>
              <p className="mt-2 text-xs font-medium text-muted">
                {formatDurationLabel(meter.measureTicks)} por compás · pulso de{" "}
                {meter.pulseName}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="card p-5 sm:p-7"
        aria-labelledby="rhythm-school-tips"
      >
        <p className="eyebrow">Consejos</p>
        <h2
          id="rhythm-school-tips"
          className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
        >
          Antes de empezar a pulsar
        </h2>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {TIPS.map((tip) => (
            <li
              key={tip}
              className="flex gap-2.5 rounded-2xl border border-line/60 bg-bg/35 px-3.5 py-3 text-sm leading-relaxed text-muted"
            >
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                aria-hidden="true"
              />
              {tip}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
