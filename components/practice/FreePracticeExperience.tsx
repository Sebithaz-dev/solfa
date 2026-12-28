"use client";

import { useState } from "react";
import { EditorialHero } from "@/components/layout/EditorialHero";
import { useSolFa } from "@/components/providers/SolFaProvider";
import { unlockAudio } from "@/lib/audio/synth";
import type { SessionConfig } from "@/lib/exercises/session";
import type { ClefId } from "@/lib/music/types";
import { CLEFS } from "@/lib/music/clefs";
import { formatPitchWithScientific } from "@/lib/music/pitch";
import { getPitchAtPosition } from "@/lib/music/staff";
import {
  buildFreePracticeRule,
  OPTION_COUNTS,
  type FreePracticeSettings,
} from "@/lib/practice/settings";
import { FreePracticeSetup } from "./FreePracticeSetup";
import { PracticeRunner } from "./PracticeRunner";

interface ActiveSession {
  readonly id: number;
  readonly clef: ClefId;
  readonly settings: FreePracticeSettings;
  readonly config: SessionConfig;
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "auto" });
}

export function FreePracticeExperience() {
  const { state, hydrated, recordAnswer } = useSolFa();
  const [active, setActive] = useState<ActiveSession | null>(null);

  const handleStart = () => {
    unlockAudio();
    const clef = state.preferences.lastClef;
    const settings = state.preferences.freePractice;
    const rule = buildFreePracticeRule(settings);
    setActive({
      id: 1,
      clef,
      settings,
      config: {
        clef,
        rule,
        totalQuestions: null,
        passThreshold: null,
      },
    });
    scrollToTop();
  };

  const handleExit = () => {
    setActive(null);
    scrollToTop();
  };

  if (!hydrated || !active) {
    return (
      <>
        <EditorialHero
          eyebrow="Práctica libre"
          title={
            <>
              Prepara tu sesión{" "}
              <span className="text-accent-strong">a tu medida.</span>
            </>
          }
          description="Un ajuste por pantalla. Elige cómo leer y cómo responder; tus preferencias quedan guardadas en este dispositivo."
          backHref="/lectura"
          backLabel="Volver a lectura musical"
        />

        <div className="mx-auto max-w-5xl px-5 pb-16 sm:px-8 sm:pb-20">
          <FreePracticeSetup onStart={handleStart} />
        </div>
      </>
    );
  }

  const { clef, settings } = active;
  const low = formatPitchWithScientific(
    getPitchAtPosition(clef, settings.minPosition),
  );
  const high = formatPitchWithScientific(
    getPitchAtPosition(clef, settings.maxPosition),
  );
  const methodSummary =
    settings.answerMethod === "keyboard"
      ? "Teclado de piano"
      : `Nombres de notas · ${OPTION_COUNTS[settings.difficulty]} opciones`;
  const description = `${methodSummary} · ${low} a ${high} · ${
    settings.includeAccidentals ? "con" : "sin"
  } alteraciones`;

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <PracticeRunner
        key={active.id}
        config={active.config}
        eyebrow="Práctica libre"
        title={CLEFS[clef].displayName}
        description={description}
        exitLabel="Ajustes"
        summaryMode="free"
        answerMethod={settings.answerMethod}
        onExit={handleExit}
        onRepeat={() =>
          setActive((current) =>
            current ? { ...current, id: current.id + 1 } : current,
          )
        }
        onAnswer={(correct, stats, exercise) =>
          recordAnswer(
            correct,
            stats.streak,
            exercise.clef,
            exercise.candidateKey,
          )
        }
      />
    </div>
  );
}
