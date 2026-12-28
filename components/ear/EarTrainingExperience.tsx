"use client";

import { useState } from "react";
import { EditorialHero } from "@/components/layout/EditorialHero";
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
        <EditorialHero
          eyebrow="Entrenamiento auditivo"
          title={
            <>
              Entrena tu oído,{" "}
              <span className="text-accent-strong">un sonido cada vez.</span>
            </>
          }
          description="Escucha con calma, elige la respuesta y comprueba al instante. Sin pentagrama: aquí manda el oído."
          backHref="/"
          backLabel="Volver a inicio"
        >
          {earStats && earStats.totalAnswered > 0 && (
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-medium text-muted sm:text-sm">
              <HeadphonesIcon className="h-4 w-4 text-accent-strong" />
              Tu historial de oído: {earStats.totalAnswered} ejercicios ·{" "}
              {formatAccuracy(
                earStats.totalCorrect,
                earStats.totalAnswered,
              )}{" "}
              de acierto
            </p>
          )}
        </EditorialHero>

        <div className="mx-auto max-w-5xl px-5 pb-16 sm:px-8 sm:pb-20">
          <EarSetup onStart={handleStart} />
        </div>
      </>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <EarRunner
        key={active.id}
        settings={active.settings}
        onExit={handleExit}
        onRepeat={handleRepeat}
        onAnswer={(correct, stats) =>
          recordEarAnswer(correct, stats.streak)
        }
      />
    </div>
  );
}
