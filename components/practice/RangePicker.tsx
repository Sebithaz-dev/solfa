"use client";

import {
  formatPitchWithScientific,
} from "@/lib/music/pitch";
import { getPitchAtPosition } from "@/lib/music/staff";
import type { ClefId } from "@/lib/music/types";
import {
  RANGE_PRESETS,
  type FreePracticeSettings,
} from "@/lib/practice/settings";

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

function isPresetActive(
  settings: FreePracticeSettings,
  preset: (typeof RANGE_PRESETS)[number],
): boolean {
  const presetUsesLedger =
    preset.minPosition < 0 || preset.maxPosition > 8;
  return (
    settings.minPosition === preset.minPosition &&
    settings.maxPosition === preset.maxPosition &&
    settings.includeLedgerLines === presetUsesLedger
  );
}

export function RangePicker({ clef, settings, onChange }: RangePickerProps) {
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

  const update = (partial: Partial<FreePracticeSettings>) => {
    onChange({ ...settings, ...partial });
  };

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink">Rango de notas</h3>
        <span className="text-xs text-muted">De grave a agudo</span>
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted">
            Nota más grave
          </span>
          <select
            value={settings.minPosition}
            onChange={(event) =>
              update({ minPosition: Number(event.target.value) })
            }
            className="w-full rounded-xl border border-line bg-bg/60 px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
          >
            {lowOptions.map((position) => (
              <option key={position} value={position}>
                {formatPitchWithScientific(getPitchAtPosition(clef, position))}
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
            className="w-full rounded-xl border border-line bg-bg/60 px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
          >
            {highOptions.map((position) => (
              <option key={position} value={position}>
                {formatPitchWithScientific(getPitchAtPosition(clef, position))}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {RANGE_PRESETS.map((preset) => {
          const active = isPresetActive(settings, preset);
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() =>
                update({
                  minPosition: preset.minPosition,
                  maxPosition: preset.maxPosition,
                  includeLedgerLines:
                    preset.minPosition < 0 || preset.maxPosition > 8,
                })
              }
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                active
                  ? "border-accent bg-accent-soft text-accent-strong"
                  : "border-line bg-bg/50 text-muted hover:border-accent/60 hover:text-ink"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
