"use client";

import { useState } from "react";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { HeadphonesIcon } from "@/components/ui/Icons";
import { stopAudio, unlockAudio } from "@/lib/audio/synth";
import type { EarTrainingSettings } from "@/lib/ear/settings";
import { formatAccuracy } from "@/lib/stats/format";
import { EarRunner } from "./EarRunner";
import { EarSetup } from "./EarSetup";

interface ActiveEarSession {
  readonly id: number;
  readonly settings: EarTrainingSettings;
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "auto" });
}

export function EarTrainingExperience() {
  const { state, hydrated, recordEarAnswer } = useSolFa();
  const [active, setActive] = useState<ActiveEarSession | null>(null);

  const handleStart = () => {
    // Desbloquea el audio dentro del gesto de pulsar «Empezar a entrenar».
    unlockAudio();
    setActive({ id: 1, settings: state.preferences.earTraining });
    scrollToTop();
  };

  const handleRepeat = () => {
    unlockAudio();
    setActive((current) =>
      current ? { ...current, id: current.id + 1 } : current,
    );
    scrollToTop();
  };

  const handleExit = () => {
    stopAudio();
    setActive(null);
    scrollToTop();
  };

  if (!hydrated || !active) {
    const earStats = hydrated ? state.earStats : null;
    return (
      <>
        <header className="max-w-2xl">
          <p className="eyebrow">Entrenamiento auditivo</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
            Entrena tu oído, un sonido cada vez
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Escucha con calma, elige la respuesta y comprueba al instante. Sin
            pentagrama: aquí manda el oído.
          </p>
          {earStats && earStats.totalAnswered > 0 && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-medium text-muted sm:text-sm">
              <HeadphonesIcon className="h-4 w-4 text-accent-strong" />
              Tu historial de oído: {earStats.totalAnswered} ejercicios ·{" "}
              {formatAccuracy(
                earStats.totalCorrect,
                earStats.totalAnswered,
              )}{" "}
              de acierto
            </p>
          )}
        </header>

        <div className="mt-8">
          <EarSetup onStart={handleStart} />
        </div>
      </>
    );
  }

  return (
    <EarRunner
      key={active.id}
      settings={active.settings}
      onExit={handleExit}
      onRepeat={handleRepeat}
      onAnswer={(correct, stats) =>
        recordEarAnswer(correct, stats.streak)
      }
    />
  );
}
