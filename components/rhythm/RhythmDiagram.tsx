"use client";

import { useEffect, useRef, useState } from "react";
import {
  getFigure,
  getTimeSignature,
  type FigureId,
  type TimeSignatureId,
} from "@/lib/rhythm/figures";
import {
  RHYTHM_SCORE_HEIGHT,
  RHYTHM_SCORE_WIDTH,
  drawRhythmScore,
  loadVexFlow,
} from "@/components/music/vexflow";

interface RhythmDiagramProps {
  figures: readonly FigureId[];
  timeSignature?: TimeSignatureId | null;
  beamMeter?: TimeSignatureId | null;
  measures?: number;
  measureTicks?: number;
  placeholder?: boolean;
  label: string;
  decorative?: boolean;
  className?: string;
}

/**
 * Pentagrama rítmico dibujado con VexFlow. Comparte la carga diferida y las
 * fuentes musicales con el resto de pentagramas de SolFa.
 */
export function RhythmDiagram({
  figures,
  timeSignature = null,
  beamMeter = null,
  measures = 1,
  measureTicks,
  placeholder = false,
  label,
  decorative = false,
  className = "",
}: RhythmDiagramProps) {
  const targetRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  const resolvedMeasureTicks =
    measureTicks ??
    (timeSignature
      ? getTimeSignature(timeSignature).measureTicks
      : Math.max(
          1,
          figures.reduce((sum, id) => sum + getFigure(id).ticks, 0),
        ));
  const figuresKey = figures.join(",");

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;
    let cancelled = false;

    loadVexFlow()
      .then((vexflow) => {
        if (cancelled) return;
        drawRhythmScore(vexflow, target, {
          figures: figuresKey ? (figuresKey.split(",") as FigureId[]) : [],
          timeSignature,
          beamMeter,
          measures,
          measureTicks: resolvedMeasureTicks,
          placeholder,
        });
        setFailed(false);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [
    figuresKey,
    timeSignature,
    beamMeter,
    measures,
    resolvedMeasureTicks,
    placeholder,
  ]);

  const sumTicks = figures.reduce(
    (sum, id) => sum + getFigure(id).ticks,
    0,
  );
  const missingTicks = Math.max(0, resolvedMeasureTicks - sumTicks);
  const placeholderLeft =
    placeholder && resolvedMeasureTicks > 0
      ? Math.min(
          92,
          Math.max(
            46,
            (1 - missingTicks / (2 * resolvedMeasureTicks)) * 100,
          ),
        )
      : 82;

  return (
    <div
      className={`relative w-full overflow-hidden ${className}`.trim()}
      style={{ aspectRatio: `${RHYTHM_SCORE_WIDTH} / ${RHYTHM_SCORE_HEIGHT}` }}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
    >
      <div
        ref={targetRef}
        className="vexflow-canvas absolute inset-0"
        aria-hidden="true"
      />
      {placeholder && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[46%] -translate-x-1/2 -translate-y-1/2 font-display text-2xl font-semibold text-accent-strong/80"
          style={{ left: `${placeholderLeft}%` }}
        >
          ?
        </span>
      )}
      {failed && !decorative && (
        <span className="sr-only">
          No se pudo dibujar la notación rítmica.
        </span>
      )}
    </div>
  );
}
