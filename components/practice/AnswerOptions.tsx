"use client";

import type { AnswerOption } from "@/lib/exercises/types";
import { CheckIcon, CloseIcon } from "@/components/ui/Icons";

interface AnswerOptionsProps {
  options: readonly AnswerOption[];
  selectedAnswerId: string | null;
  correctAnswerId: string;
  onSelect: (answerId: string) => void;
}

function gridClasses(count: number): string {
  if (count === 2) return "grid-cols-2";
  if (count === 3) return "grid-cols-3";
  if (count === 4) return "grid-cols-2 sm:grid-cols-4";
  if (count === 5) return "grid-cols-2 sm:grid-cols-5";
  return "grid-cols-2 sm:grid-cols-3";
}

export function AnswerOptions({
  options,
  selectedAnswerId,
  correctAnswerId,
  onSelect,
}: AnswerOptionsProps) {
  const answered = selectedAnswerId !== null;

  return (
    <div className={`grid gap-2.5 ${gridClasses(options.length)}`}>
      {options.map((option, index) => {
        const isCorrect = option.id === correctAnswerId;
        const isSelected = option.id === selectedAnswerId;

        let stateClasses =
          "border-line bg-bg/50 text-ink hover:-translate-y-0.5 hover:border-accent hover:bg-accent-soft/60 hover:shadow-sm active:translate-y-0";
        if (answered) {
          if (isCorrect) {
            stateClasses =
              "border-success bg-success-soft text-success-strong";
          } else if (isSelected) {
            stateClasses = "border-danger bg-danger-soft text-danger-strong";
          } else {
            stateClasses = "border-line bg-bg/30 text-muted opacity-55";
          }
        }

        const spanClasses =
          options.length === 5 && index === 4 ? "col-span-2 sm:col-span-1" : "";

        return (
          <button
            key={option.id}
            type="button"
            disabled={answered}
            onClick={() => onSelect(option.id)}
            className={`flex min-h-[3.5rem] items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-center text-base font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-default sm:min-h-[3.75rem] sm:text-lg ${stateClasses} ${spanClasses}`}
          >
            {answered && isCorrect && (
              <CheckIcon className="h-4 w-4 shrink-0" />
            )}
            {answered && isSelected && !isCorrect && (
              <CloseIcon className="h-4 w-4 shrink-0" />
            )}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
