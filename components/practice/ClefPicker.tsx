"use client";

import { useId } from "react";
import { CLEFS, CLEF_FAMILIES, getClefFamily } from "@/lib/music/clefs";
import type { ClefId } from "@/lib/music/types";

interface ClefPickerProps {
  value: ClefId;
  onChange: (clef: ClefId) => void;
  legend?: string;
  className?: string;
}

const C_POSITIONS: readonly ClefId[] = ["alto", "tenor"];

export function ClefPicker({
  value,
  onChange,
  legend = "Clave musical",
  className = "",
}: ClefPickerProps) {
  const id = useId();
  const activeFamily = getClefFamily(value);

  return (
    <fieldset className={className}>
      <legend className="mb-2 text-sm font-semibold text-ink">{legend}</legend>

      <div className="grid grid-cols-3 gap-2">
        {CLEF_FAMILIES.map((family) => {
          const active = family.id === activeFamily.id;
          return (
            <label
              key={family.id}
              className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border px-2 py-3 text-center transition-colors focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 focus-within:ring-offset-surface ${
                active
                  ? "border-accent bg-accent-soft text-ink shadow-sm"
                  : "border-line bg-bg/50 text-ink hover:border-accent/60 hover:bg-accent-soft/30"
              }`}
            >
              <input
                type="radio"
                name={`${id}-family`}
                value={family.id}
                checked={active}
                onChange={() => onChange(family.defaultClef)}
                className="sr-only"
              />
              <span className="font-display text-[1.05rem] font-semibold leading-tight tracking-[-0.01em] sm:text-lg">
                {family.label}
              </span>
              <span
                className={`mt-1 text-[11px] leading-tight sm:text-xs ${
                  active ? "text-accent-strong" : "text-muted"
                }`}
              >
                {family.detail}
              </span>
            </label>
          );
        })}
      </div>

      {activeFamily.id === "C" && (
        <div className="mt-3 rounded-2xl border border-line bg-bg/50 p-2.5">
          <p className="px-1 pb-2 text-xs font-medium text-muted">
            Posición de la clave de Do
          </p>
          <div className="grid grid-cols-2 gap-2">
            {C_POSITIONS.map((clefId) => {
              const clef = CLEFS[clefId];
              const active = value === clefId;
              return (
                <label
                  key={clefId}
                  className={`relative flex cursor-pointer flex-col rounded-xl border px-3 py-2.5 transition-colors focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 focus-within:ring-offset-bg ${
                    active
                      ? "border-accent bg-accent-soft text-ink"
                      : "border-line bg-surface text-ink hover:border-accent/60"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${id}-c-position`}
                    value={clefId}
                    checked={active}
                    onChange={() => onChange(clefId)}
                    className="sr-only"
                  />
                  <span className="text-sm font-semibold leading-tight">
                    {clefId === "alto" ? "Do alto" : "Do tenor"}
                  </span>
                  <span
                    className={`mt-1 text-[11px] leading-tight ${
                      active ? "text-accent-strong" : "text-muted"
                    }`}
                  >
                    {clef.positionLabel} ·{" "}
                    {clefId === "alto" ? "viola" : "violonchelo"}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </fieldset>
  );
}
