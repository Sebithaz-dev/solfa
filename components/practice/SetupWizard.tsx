"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  PlayIcon,
} from "@/components/ui/Icons";

export type SetupWizardDirection = "forward" | "back";

interface SetupWizardProps {
  ariaLabel: string;
  /** Identificador del paso visible; se usa como clave de la animación. */
  stepId: string;
  /** Índice de base cero del paso actual dentro de los pasos visibles. */
  stepIndex: number;
  stepCount: number;
  stepName: string;
  direction: SetupWizardDirection;
  title: string;
  description: string;
  children: ReactNode;
  isFirst: boolean;
  isSummary: boolean;
  onBack: () => void;
  onNext: () => void;
  onStart: () => void;
  startLabel?: string;
}

/**
 * Estructura compartida de los asistentes de configuración: tarjeta con
 * progreso por pasos, transición deslizada entre pasos y navegación inferior.
 */
export function SetupWizard({
  ariaLabel,
  stepId,
  stepIndex,
  stepCount,
  stepName,
  direction,
  title,
  description,
  children,
  isFirst,
  isSummary,
  onBack,
  onNext,
  onStart,
  startLabel = "Empezar",
}: SetupWizardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStepRef = useRef(stepId);

  useEffect(() => {
    if (previousStepRef.current === stepId) return;
    previousStepRef.current = stepId;

    headingRef.current?.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    cardRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [stepId]);

  const progressPercent = ((stepIndex + 1) / stepCount) * 100;

  return (
    <section
      ref={cardRef}
      aria-label={ariaLabel}
      className="card scroll-mt-44 overflow-hidden sm:scroll-mt-24"
    >
      <header className="border-b border-line bg-bg/20 px-5 pb-4 pt-5 sm:px-8 sm:pb-5 sm:pt-6">
        <div className="flex items-center justify-between gap-4">
          <p className="eyebrow">Configuración de la sesión</p>
          <span className="shrink-0 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-muted">
            Paso {stepIndex + 1} de {stepCount}
          </span>
        </div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-label="Progreso de la configuración"
          aria-valuemin={1}
          aria-valuemax={stepCount}
          aria-valuenow={stepIndex + 1}
          aria-valuetext={`Paso ${stepIndex + 1} de ${stepCount}: ${stepName}`}
        >
          <div
            className="h-full rounded-full bg-accent-solid transition-[width] duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <div className="min-h-[22rem] px-5 py-6 sm:min-h-[25rem] sm:px-8 sm:py-8">
        <div
          key={stepId}
          className={
            direction === "forward"
              ? "animate-wizard-forward"
              : "animate-wizard-back"
          }
        >
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink outline-none sm:text-3xl"
          >
            {title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>
          <div className="mt-6">{children}</div>
        </div>
      </div>

      <footer className="flex flex-col gap-3 border-t border-line bg-bg/35 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Button
          variant="secondary"
          size="lg"
          onClick={onBack}
          disabled={isFirst}
          className="w-full sm:w-auto sm:shrink-0 sm:px-5"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Atrás
        </Button>

        {isSummary ? (
          <Button
            size="lg"
            onClick={onStart}
            className="w-full sm:w-auto sm:min-w-[240px]"
          >
            <PlayIcon className="h-4 w-4" />
            {startLabel}
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={onNext}
            className="w-full sm:w-auto sm:min-w-[170px]"
          >
            Siguiente
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
        )}
      </footer>
    </section>
  );
}
