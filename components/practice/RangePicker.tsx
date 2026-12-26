"use client";

import { useState } from "react";
import { Toggle } from "@/components/ui/Toggle";
import { ChevronRightIcon, SlidersIcon } from "@/components/ui/Icons";
import { spanishNoteName } from "@/lib/music/pitch";
import { getPitchAtPosition } from "@/lib/music/staff";
import type { ClefId, Pitch } from "@/lib/music/types";
import {
  RANGE_PRESETS,
  type FreePracticeSettings,
} from "@/lib/practice/settings";
import { SetupOptionCard } from "./SetupOptionCard";

interface RangePickerProps {
  clef: ClefId;
  settings: FreePracticeSettings;
  onChange: (settings: FreePracticeSettings) => void;
}

function inclusiveRange(start: number, end: number): number[] {
  const values: number[] = [];
  for (let value = start; value <= end; value += 1) values.push(value);
  return values;
}

function compactPitch(pitch: Pitch): string {
  return `${spanishNoteName(pitch)}${pitch.octave}`;
}

function pitchLabel(clef: ClefId, position: number): string {
  return compactPitch(getPitchAtPosition(clef, position));
}

function isPresetActive(
  settings: FreePracticeSettings,
  preset: (typeof RANGE_PRESETS)[number],
): boolean {
  const presetUsesLedger = preset.minPosition < 0 || preset.maxPosition > 8;
  return (
    settings.minPosition === preset.minPosition &&
    settings.maxPosition === preset.maxPosition &&
    settings.includeLedgerLines === presetUsesLedger
  );
}

export function RangePicker({ clef, settings, onChange }: RangePickerProps) {
  const [customOpen, setCustomOpen] = useState(false);

  const lowerBound = settings.includeLedgerLines ? -6 : 0;
  const upperBound = settings.includeLedgerLines ? 16 : 8;

  const lowOptions = inclusiveRange(
    lowerBound,
    Math.min(settings.maxPosition - 2, upperBound),
  );
  const highOptions = inclusiveRange(
    Math.max(settings.minPosition + 2, lowerBound),
    upperBound,
  );

  const lowLabel = pitchLabel(clef, settings.minPosition);
  const highLabel = pitchLabel(clef, settings.maxPosition);

  const update = (partial: Partial<FreePracticeSettings>) => {
    onChange({ ...settings, ...partial });
  };

  const handleLedgerToggle = (checked: boolean) => {
    if (checked) {
      update({ includeLedgerLines: true });
    } else {
      update({
        includeLedgerLines: false,
        minPosition: 0,
        maxPosition: 8,
      });
    }
  };

  return (
    <div>
      {settings.answerMethod === "keyboard" && (
        <p className="mb-4 rounded-2xl border border-line bg-bg/40 px-4 py-3 text-xs leading-relaxed text-muted sm:text-sm">
          <span className="font-semibold text-ink">
            Teclado fijo de Do a Si.
          </span>{" "}
          Siempre verás la misma octava, sin nombres de notas. Elige aquí qué
          notas aparecerán en el pentagrama; si están en otra octava,
          responderás pulsando la tecla con su mismo nombre.
        </p>
      )}

      <div
        role="group"
        aria-label="Rangos predefinidos"
        className="grid grid-cols-2 gap-3"
      >
        {RANGE_PRESETS.map((preset) => {
          const active = isPresetActive(settings, preset);
          const presetUsesLedger =
            preset.minPosition < 0 || preset.maxPosition > 8;
          return (
            <SetupOptionCard
              key={preset.id}
              active={active}
              onClick={() =>
                update({
                  minPosition: preset.minPosition,
                  maxPosition: preset.maxPosition,
                  includeLedgerLines: presetUsesLedger,
                })
              }
            >
              <span className="block pr-7 text-sm font-semibold leading-tight text-ink sm:pr-8">
                {preset.label}
              </span>
              <span className="mt-1.5 block text-xs font-medium text-muted">
                {pitchLabel(clef, preset.minPosition)} –{" "}
                {pitchLabel(clef, preset.maxPosition)}
              </span>
              <span className="mt-2.5 inline-flex w-fit rounded-full border border-line bg-surface/75 px-2 py-0.5 text-[10px] font-semibold leading-tight text-muted">
                {presetUsesLedger
                  ? "Con líneas adicionales"
                  : "Dentro del pentagrama"}
              </span>
            </SetupOptionCard>
          );
        })}
      </div>

      <div className="mt-4">
        <Toggle
          checked={settings.includeLedgerLines}
          onChange={handleLedgerToggle}
          label="Líneas adicionales"
          description="Permite notas fuera del pentagrama. Al desactivarlo, el rango vuelve a las cinco líneas."
        />
      </div>

      <div className="mt-3 rounded-2xl border border-line bg-bg/40">
        <button
          type="button"
          aria-expanded={customOpen}
          onClick={() => setCustomOpen((open) => !open)}
          className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-colors hover:bg-accent-soft/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-ink">
            <SlidersIcon className="h-4 w-4 shrink-0 text-accent-strong" />
            Ajuste personalizado
          </span>
          <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted">
            {lowLabel} – {highLabel}
            <ChevronRightIcon
              className={`h-4 w-4 transition-transform duration-200 ${
                customOpen ? "rotate-90" : ""
              }`}
            />
          </span>
        </button>

        {customOpen && (
          <div className="animate-fade-up border-t border-line p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-muted">
                  Nota más grave
                </span>
                <select
                  value={settings.minPosition}
                  onChange={(event) =>
                    update({ minPosition: Number(event.target.value) })
                  }
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                >
                  {lowOptions.map((position) => (
                    <option key={position} value={position}>
                      {pitchLabel(clef, position)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-muted">
                  Nota más aguda
                </span>
                <select
                  value={settings.maxPosition}
                  onChange={(event) =>
                    update({ maxPosition: Number(event.target.value) })
                  }
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                >
                  {highOptions.map((position) => (
                    <option key={position} value={position}>
                      {pitchLabel(clef, position)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
