"use client";

import { useSolFa } from "@/components/providers/SolFaProvider";
import { Button, buttonClassName } from "@/components/ui/Button";
import { PlayIcon } from "@/components/ui/Icons";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Toggle } from "@/components/ui/Toggle";
import {
  DIFFICULTY_OPTIONS,
  getInstrumentSuggestion,
  INSTRUMENT_OPTIONS,
  type FreePracticeSettings,
} from "@/lib/practice/settings";
import { ClefPicker } from "./ClefPicker";
import { RangePicker } from "./RangePicker";

interface FreePracticeSetupProps {
  onStart: () => void;
}

function SetupSkeleton() {
  return (
    <div
      className="card animate-pulse p-5 sm:p-7"
      aria-label="Cargando configuración"
      role="status"
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="h-24 rounded-2xl bg-surface-2" />
          <div className="h-24 rounded-2xl bg-surface-2" />
        </div>
        <div className="space-y-6">
          <div className="h-32 rounded-2xl bg-surface-2" />
          <div className="h-16 rounded-2xl bg-surface-2" />
          <div className="h-20 rounded-2xl bg-surface-2" />
        </div>
      </div>
    </div>
  );
}

export function FreePracticeSetup({ onStart }: FreePracticeSetupProps) {
  const { state, hydrated, setLastClef, setFreeSettings } = useSolFa();

  if (!hydrated) return <SetupSkeleton />;

  const clef = state.preferences.lastClef;
  const settings = state.preferences.freePractice;
  const instrumentInfo =
    INSTRUMENT_OPTIONS.find((option) => option.value === settings.instrument) ??
    INSTRUMENT_OPTIONS[0];
  const suggestion = getInstrumentSuggestion(settings.instrument, clef);

  const updateSettings = (partial: Partial<FreePracticeSettings>) => {
    setFreeSettings({ ...settings, ...partial });
  };

  const handleLedgerToggle = (checked: boolean) => {
    if (checked) {
      updateSettings({ includeLedgerLines: true });
    } else {
      updateSettings({
        includeLedgerLines: false,
        minPosition: 0,
        maxPosition: 8,
      });
    }
  };

  const applySuggestion = () => {
    if (!suggestion) return;
    updateSettings({
      includeLedgerLines: true,
      minPosition: suggestion.minPosition,
      maxPosition: suggestion.maxPosition,
    });
  };

  return (
    <form
      className="card overflow-hidden"
      onSubmit={(event) => {
        event.preventDefault();
        onStart();
      }}
    >
      <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-[0.92fr_1.08fr] lg:gap-9">
        <div className="space-y-6">
          <ClefPicker value={clef} onChange={setLastClef} />

          <div>
            <SegmentedControl
              name="instrumento"
              legend="Instrumento de referencia"
              value={settings.instrument}
              options={INSTRUMENT_OPTIONS.map((option) => ({
                value: option.value,
                label: option.label,
              }))}
              onChange={(instrument) => updateSettings({ instrument })}
              columns={2}
            />
            <div className="mt-2.5 rounded-2xl border border-line bg-bg/50 p-3">
              <p className="text-xs leading-relaxed text-muted">
                {instrumentInfo.hint}
              </p>
              {suggestion && (
                <button
                  type="button"
                  onClick={applySuggestion}
                  className={buttonClassName({
                    variant: "secondary",
                    size: "sm",
                    className: "mt-2.5",
                  })}
                >
                  Aplicar rango sugerido
                </button>
              )}
            </div>

            <div className="mt-3 rounded-2xl border border-dashed border-line bg-bg/30 p-4">
              <p className="text-xs font-semibold text-ink">
                ¿Cómo funciona la dificultad?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Fácil ofrece 3 opciones por pregunta, Normal 4 y Experto 6. La
                nota correcta siempre está entre ellas y las opciones nunca se
                repiten.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <RangePicker clef={clef} settings={settings} onChange={setFreeSettings} />

          <div className="space-y-3">
            <Toggle
              checked={settings.includeLedgerLines}
              onChange={handleLedgerToggle}
              label="Líneas adicionales"
              description="Permite notas fuera del pentagrama. Al desactivarlo, el rango vuelve a las cinco líneas."
            />
            <Toggle
              checked={settings.includeAccidentals}
              onChange={(checked) =>
                updateSettings({ includeAccidentals: checked })
              }
              label="Sostenidos y bemoles"
              description="Añade alteraciones ocasionales (♯ y ♭) a las notas naturales."
            />
          </div>

          <SegmentedControl
            name="dificultad"
            legend="Dificultad"
            value={settings.difficulty}
            options={DIFFICULTY_OPTIONS}
            onChange={(difficulty) => updateSettings({ difficulty })}
            columns={3}
          />
        </div>
      </div>

      <div className="flex flex-col-reverse items-stretch gap-3 border-t border-line bg-bg/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <p className="text-xs leading-relaxed text-muted sm:max-w-xs">
          Tus preferencias se guardan solo en este dispositivo.
        </p>
        <Button type="submit" size="lg" className="sm:min-w-[220px]">
          <PlayIcon className="h-4 w-4" />
          Empezar a practicar
        </Button>
      </div>
    </form>
  );
}
