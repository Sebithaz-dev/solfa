"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSolFa } from "@/components/providers/SolFaProvider";
import type { SessionConfig, SessionState } from "@/lib/exercises/session";
import {
  getLevel,
  getNextLevel,
  TOTAL_LEVELS,
  type LevelId,
} from "@/lib/levels/definitions";
import { PracticeRunner } from "./PracticeRunner";

function LevelPracticeSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando nivel"
      className="animate-pulse space-y-5"
    >
      <div className="space-y-3">
        <div className="h-3 w-24 rounded-full bg-surface-2" />
        <div className="h-9 w-64 max-w-full rounded-xl bg-surface-2" />
        <div className="h-4 w-full max-w-xl rounded-full bg-surface-2" />
      </div>
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-16 rounded-2xl bg-surface-2" />
        ))}
      </div>
      <div className="card h-80" />
    </div>
  );
}

export function LevelPractice({ levelId }: { levelId: LevelId }) {
  const { state, hydrated, recordAnswer, recordLevelAttempt } = useSolFa();
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);

  const level = getLevel(levelId);
  if (!level) return null;
  if (!hydrated) return <LevelPracticeSkeleton />;

  const clef = state.preferences.lastClef;
  const nextLevel = getNextLevel(level.id);
  const config: SessionConfig = {
    clef,
    rule: level.rule,
    totalQuestions: level.questionCount,
    passThreshold: level.passThreshold,
  };

  const handleComplete = (finalState: SessionState) => {
    recordLevelAttempt(
      clef,
      level.id,
      finalState.stats.correct,
      finalState.passed === true,
    );
  };

  return (
    <PracticeRunner
      key={`${clef}-${attempt}`}
      config={config}
      eyebrow={`Nivel ${level.number} de ${TOTAL_LEVELS}`}
      title={level.title}
      description={level.explanation}
      exitLabel="Salir"
      summaryMode="level"
      onExit={() => router.push("/lectura/niveles")}
      onRepeat={() => setAttempt((value) => value + 1)}
      onAnswer={(correct, stats, exercise) =>
        recordAnswer(
          correct,
          stats.streak,
          exercise.clef,
          exercise.candidateKey,
        )
      }
      onComplete={handleComplete}
      nextHref={
        nextLevel ? `/lectura/niveles/${nextLevel.id}` : undefined
      }
      nextLabel={
        nextLevel ? `Siguiente: ${nextLevel.title}` : undefined
      }
    />
  );
}
