"use client";

import { useEffect, useRef, useState } from "react";
import type { Accidental, ClefId } from "@/lib/music/types";
import { SCORE_HEIGHT, SCORE_WIDTH } from "./scoreLayout";
import {
  drawClefDiagram,
  drawHeroScore,
  drawStaffNote,
  loadVexFlow,
} from "./vexflow";

interface VexFlowDiagramProps {
  variant: "staff-note" | "hero" | "clef";
  clef?: ClefId;
  position?: number;
  accidental?: Accidental;
  showClef?: boolean;
  showStem?: boolean;
  label?: string;
  decorative?: boolean;
  className?: string;
}

/**
 * Lienzo cliente de proporción fija 440 × 204. VexFlow y sus fuentes se
 * cargan de forma diferida una sola vez para todos los pentagramas.
 */
export function VexFlowDiagram({
  variant,
  clef = "treble",
  position = 4,
  accidental = 0,
  showClef = true,
  showStem = true,
  label,
  decorative = false,
  className = "",
}: VexFlowDiagramProps) {
  const targetRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    let cancelled = false;
    loadVexFlow()
      .then((vexflow) => {
        if (cancelled) return;
        if (variant === "hero") {
          drawHeroScore(vexflow, target);
        } else if (variant === "clef") {
          drawClefDiagram(vexflow, target, clef);
        } else {
          drawStaffNote(vexflow, target, {
            clef,
            position,
            accidental,
            showClef,
            showStem,
          });
        }
        setFailed(false);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [variant, clef, position, accidental, showClef, showStem]);

  return (
    <div
      className={`relative w-full overflow-hidden ${className}`.trim()}
      style={{ aspectRatio: `${SCORE_WIDTH} / ${SCORE_HEIGHT}` }}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
    >
      <div
        ref={targetRef}
        className="vexflow-canvas absolute inset-0"
        aria-hidden="true"
      />
      {failed && !decorative && (
        <span className="sr-only">
          No se pudo dibujar la notación musical.
        </span>
      )}
    </div>
  );
}
