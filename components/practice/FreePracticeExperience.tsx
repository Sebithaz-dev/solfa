"use client";

import { useState } from "react";
import { useSolFa } from "@/components/providers/SolFaProvider";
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
        <header className="max-w-2xl">
          <p className="eyebrow">Práctica libre</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
            Prepara tu sesión
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Un ajuste por pantalla. Elige cómo leer y cómo responder; tus
            preferencias quedan guardadas en este dispositivo.
          </p>
        </header>

        <div className="mt-8">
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
  );
}
