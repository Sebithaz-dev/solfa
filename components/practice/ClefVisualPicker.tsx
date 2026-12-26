"use client";

import { VexFlowDiagram } from "@/components/music/VexFlowDiagram";
import { CLEF_IDS } from "@/lib/music/clefs";
import type { ClefId } from "@/lib/music/types";
import { SetupOptionCard } from "./SetupOptionCard";

const CLEF_CARD_COPY: Readonly<
  Record<ClefId, { readonly title: string; readonly hint: string }>
> = {
  treble: { title: "Clave de Sol", hint: "2.ª línea · registro agudo" },
  alto: { title: "Do alto", hint: "3.ª línea · viola" },
  tenor: { title: "Do tenor", hint: "4.ª línea · violonchelo" },
  bass: { title: "Clave de Fa", hint: "4.ª línea · registro grave" },
};

interface ClefVisualPickerProps {
  value: ClefId;
  onChange: (clef: ClefId) => void;
}

export function ClefVisualPicker({ value, onChange }: ClefVisualPickerProps) {
  return (
    <div
      role="group"
      aria-label="Clave musical"
      className="grid grid-cols-2 gap-3 sm:gap-4"
    >
      {CLEF_IDS.map((clef) => {
        const copy = CLEF_CARD_COPY[clef];
        const active = value === clef;
        return (
          <SetupOptionCard
            key={clef}
            active={active}
            onClick={() => onChange(clef)}
          >
            <span className="block rounded-2xl border border-line/80 bg-surface/85 px-1.5 py-1.5 text-staff sm:px-2">
              <VexFlowDiagram
                variant="clef"
                clef={clef}
                decorative
                className="text-staff"
              />
            </span>
            <span className="mt-3 block pr-8 text-sm font-semibold leading-tight text-ink sm:text-base">
              {copy.title}
            </span>
            <span className="mt-1 block text-xs leading-relaxed text-muted">
              {copy.hint}
            </span>
          </SetupOptionCard>
        );
      })}
    </div>
  );
}
