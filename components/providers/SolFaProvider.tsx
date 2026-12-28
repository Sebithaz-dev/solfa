"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { isClefId } from "@/lib/music/clefs";
import type { ClefId } from "@/lib/music/types";
import { getLevel } from "@/lib/levels/definitions";
import type { LevelId } from "@/lib/levels/definitions";
import {
  normalizeFreeSettings,
  type FreePracticeSettings,
} from "@/lib/practice/settings";
import {
  normalizeEarSettings,
  type EarTrainingSettings,
} from "@/lib/ear/settings";
import {
  createDefaultState,
  createEmptyLevelProgress,
  isThemePreference,
  type PersistedState,
  type ThemePreference,
} from "@/lib/storage/schema";
import {
  createEmptyReviewState,
  recordReviewResult,
} from "@/lib/review/review";
import {
  getRhythmLevel,
  type RhythmLevelId,
} from "@/lib/rhythm/levels";
import {
  createEmptyRhythmReviewState,
  recordRhythmReviewResult,
  type RhythmReviewOutcome,
} from "@/lib/rhythm/review";
import {
  normalizeRhythmSettings,
  type RhythmSettings,
} from "@/lib/rhythm/settings";
import {
  loadPersistedState,
  savePersistedState,
} from "@/lib/storage/localStorage";

export type ResolvedTheme = "light" | "dark";

interface SolFaContextValue {
  state: PersistedState;
  hydrated: boolean;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
  setLastClef: (clef: ClefId) => void;
  setFreeSettings: (settings: FreePracticeSettings) => void;
  setEarSettings: (settings: EarTrainingSettings) => void;
  setRhythmSettings: (settings: RhythmSettings) => void;
  recordAnswer: (
    correct: boolean,
    currentStreak: number,
    clef: ClefId,
    candidateKey: string,
  ) => void;
  recordEarAnswer: (correct: boolean, currentStreak: number) => void;
  recordRhythmAnswer: (
    correct: boolean,
    currentStreak: number,
    reviewOutcomes: readonly RhythmReviewOutcome[],
  ) => void;
  recordLevelAttempt: (
    clef: ClefId,
    levelId: LevelId,
    correct: number,
    passed: boolean,
  ) => void;
  recordRhythmLevelAttempt: (
    levelId: RhythmLevelId,
    correct: number,
    passed: boolean,
  ) => void;
  resetProgress: () => void;
}

const SolFaContext = createContext<SolFaContextValue | null>(null);

const EMPTY_STATS = {
  totalAnswered: 0,
  totalCorrect: 0,
  totalIncorrect: 0,
  bestStreak: 0,
} as const;

function subscribeNoop(): () => void {
  return () => {};
}

function getClientHydrated(): boolean {
  return true;
}

function getServerHydrated(): boolean {
  return false;
}

function subscribeSystemTheme(onChange: () => void): () => void {
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getClientSystemDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getServerSystemDark(): boolean {
  return false;
}

const noop = () => {};

/**
 * Valor estable para el HTML del servidor y la primera pasada de hidratación.
 * El contenido dependiente de LocalStorage muestra su esqueleto o sus valores
 * por defecto hasta que el proveedor hidratado toma el control en cliente.
 */
const SERVER_VALUE: SolFaContextValue = {
  state: createDefaultState(),
  hydrated: false,
  resolvedTheme: "light",
  setTheme: noop,
  setLastClef: noop,
  setFreeSettings: noop,
  setEarSettings: noop,
  setRhythmSettings: noop,
  recordAnswer: noop,
  recordEarAnswer: noop,
  recordRhythmAnswer: noop,
  recordLevelAttempt: noop,
  recordRhythmLevelAttempt: noop,
  resetProgress: noop,
};

export function SolFaProvider({ children }: { children: ReactNode }) {
  // `false` en servidor y durante la hidratación; `true` inmediatamente después.
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    getClientHydrated,
    getServerHydrated,
  );

  if (!hydrated) {
    return (
      <SolFaContext.Provider value={SERVER_VALUE}>
        {children}
      </SolFaContext.Provider>
    );
  }

  return <HydratedSolFaProvider>{children}</HydratedSolFaProvider>;
}

function HydratedSolFaProvider({ children }: { children: ReactNode }) {
  // Solo se monta en cliente: lee LocalStorage una única vez como estado
  // inicial, sin efectos que disparen renders en cascada.
  const [state, setState] = useState<PersistedState>(loadPersistedState);

  const systemPrefersDark = useSyncExternalStore(
    subscribeSystemTheme,
    getClientSystemDark,
    getServerSystemDark,
  );

  const resolvedTheme: ResolvedTheme =
    state.preferences.theme === "system"
      ? systemPrefersDark
        ? "dark"
        : "light"
      : state.preferences.theme;

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  const setTheme = useCallback((theme: ThemePreference) => {
    if (!isThemePreference(theme)) return;
    setState((previous) => ({
      ...previous,
      preferences: { ...previous.preferences, theme },
    }));
  }, []);

  const setLastClef = useCallback((clef: ClefId) => {
    if (!isClefId(clef)) return;
    setState((previous) =>
      previous.preferences.lastClef === clef
        ? previous
        : {
            ...previous,
            preferences: { ...previous.preferences, lastClef: clef },
          },
    );
  }, []);

  const setFreeSettings = useCallback((settings: FreePracticeSettings) => {
    const normalized = normalizeFreeSettings(settings);
    setState((previous) => ({
      ...previous,
      preferences: {
        ...previous.preferences,
        freePractice: normalized,
      },
    }));
  }, []);

  const setEarSettings = useCallback((settings: EarTrainingSettings) => {
    const normalized = normalizeEarSettings(settings);
    setState((previous) => ({
      ...previous,
      preferences: {
        ...previous.preferences,
        earTraining: normalized,
      },
    }));
  }, []);

  const setRhythmSettings = useCallback((settings: RhythmSettings) => {
    const normalized = normalizeRhythmSettings(settings);
    setState((previous) => ({
      ...previous,
      preferences: {
        ...previous.preferences,
        rhythm: normalized,
      },
    }));
  }, []);

  const recordAnswer = useCallback(
    (correct: boolean, currentStreak: number, clef: ClefId, candidateKey: string) => {
      const safeStreak =
        Number.isFinite(currentStreak) && currentStreak > 0
          ? Math.trunc(currentStreak)
          : 0;
      setState((previous) => {
        const stats = previous.stats;
        return {
          ...previous,
          stats: {
            totalAnswered: stats.totalAnswered + 1,
            totalCorrect: stats.totalCorrect + (correct ? 1 : 0),
            totalIncorrect: stats.totalIncorrect + (correct ? 0 : 1),
            bestStreak: Math.max(
              stats.bestStreak,
              correct ? safeStreak : 0,
            ),
          },
          review: recordReviewResult(
            previous.review,
            clef,
            candidateKey,
            correct,
          ),
        };
      });
    },
    [],
  );

  const recordEarAnswer = useCallback(
    (correct: boolean, currentStreak: number) => {
      const safeStreak =
        Number.isFinite(currentStreak) && currentStreak > 0
          ? Math.trunc(currentStreak)
          : 0;
      setState((previous) => {
        const stats = previous.earStats;
        return {
          ...previous,
          earStats: {
            totalAnswered: stats.totalAnswered + 1,
            totalCorrect: stats.totalCorrect + (correct ? 1 : 0),
            totalIncorrect: stats.totalIncorrect + (correct ? 0 : 1),
            bestStreak: Math.max(
              stats.bestStreak,
              correct ? safeStreak : 0,
            ),
          },
        };
      });
    },
    [],
  );

  const recordRhythmAnswer = useCallback(
    (
      correct: boolean,
      currentStreak: number,
      reviewOutcomes: readonly RhythmReviewOutcome[],
    ) => {
      const safeStreak =
        Number.isFinite(currentStreak) && currentStreak > 0
          ? Math.trunc(currentStreak)
          : 0;
      setState((previous) => {
        const stats = previous.rhythmStats;
        let rhythmReview = previous.rhythmReview;
        for (const outcome of reviewOutcomes) {
          rhythmReview = recordRhythmReviewResult(
            rhythmReview,
            outcome.key,
            outcome.correct,
          );
        }
        return {
          ...previous,
          rhythmStats: {
            totalAnswered: stats.totalAnswered + 1,
            totalCorrect: stats.totalCorrect + (correct ? 1 : 0),
            totalIncorrect: stats.totalIncorrect + (correct ? 0 : 1),
            bestStreak: Math.max(
              stats.bestStreak,
              correct ? safeStreak : 0,
            ),
          },
          rhythmReview,
        };
      });
    },
    [],
  );

  const recordRhythmLevelAttempt = useCallback(
    (levelId: RhythmLevelId, correct: number, passed: boolean) => {
      const level = getRhythmLevel(levelId);
      if (!level) return;
      const safeCorrect = Math.max(
        0,
        Math.min(level.questionCount, Math.trunc(correct)),
      );
      const playedAt = Date.now();

      setState((previous) => {
        const previousEntry = previous.progress.rhythmLevels[levelId];
        return {
          ...previous,
          progress: {
            ...previous.progress,
            rhythmLevels: {
              ...previous.progress.rhythmLevels,
              [levelId]: {
                attempts: (previousEntry?.attempts ?? 0) + 1,
                bestCorrect: Math.max(
                  previousEntry?.bestCorrect ?? 0,
                  safeCorrect,
                ),
                passed: Boolean(previousEntry?.passed || passed),
                lastPlayedAt: playedAt,
              },
            },
          },
        };
      });
    },
    [],
  );

  const recordLevelAttempt = useCallback(
    (clef: ClefId, levelId: LevelId, correct: number, passed: boolean) => {
      const level = getLevel(levelId);
      if (!level) return;

      const safeCorrect = Math.max(
        0,
        Math.min(level.questionCount, Math.trunc(correct)),
      );
      const playedAt = Date.now();

      setState((previous) => {
        const previousForClef = previous.progress.levels[clef];
        const previousEntry = previousForClef[levelId];
        return {
          ...previous,
          progress: {
            ...previous.progress,
            levels: {
              ...previous.progress.levels,
              [clef]: {
                ...previousForClef,
                [levelId]: {
                  attempts: (previousEntry?.attempts ?? 0) + 1,
                  bestCorrect: Math.max(
                    previousEntry?.bestCorrect ?? 0,
                    safeCorrect,
                  ),
                  passed: Boolean(previousEntry?.passed || passed),
                  lastPlayedAt: playedAt,
                },
              },
            },
          },
        };
      });
    },
    [],
  );

  const resetProgress = useCallback(() => {
    setState((previous) => ({
      ...previous,
      progress: {
        levels: createEmptyLevelProgress(),
        rhythmLevels: {},
      },
      stats: { ...EMPTY_STATS },
      earStats: { ...EMPTY_STATS },
      rhythmStats: { ...EMPTY_STATS },
      review: createEmptyReviewState(),
      rhythmReview: createEmptyRhythmReviewState(),
    }));
  }, []);

  const value = useMemo<SolFaContextValue>(
    () => ({
      state,
      hydrated: true,
      resolvedTheme,
      setTheme,
      setLastClef,
      setFreeSettings,
      setEarSettings,
      setRhythmSettings,
      recordAnswer,
      recordEarAnswer,
      recordRhythmAnswer,
      recordLevelAttempt,
      recordRhythmLevelAttempt,
      resetProgress,
    }),
    [
      state,
      resolvedTheme,
      setTheme,
      setLastClef,
      setFreeSettings,
      setEarSettings,
      setRhythmSettings,
      recordAnswer,
      recordEarAnswer,
      recordRhythmAnswer,
      recordLevelAttempt,
      recordRhythmLevelAttempt,
      resetProgress,
    ],
  );

  return (
    <SolFaContext.Provider value={value}>{children}</SolFaContext.Provider>
  );
}

export function useSolFa(): SolFaContextValue {
  const context = useContext(SolFaContext);
  if (!context) {
    throw new Error("useSolFa debe usarse dentro de SolFaProvider");
  }
  return context;
}
