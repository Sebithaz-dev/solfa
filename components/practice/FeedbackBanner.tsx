import type { ExerciseFeedback } from "@/lib/exercises/feedback";
import { CheckIcon, CloseIcon } from "@/components/ui/Icons";

export function FeedbackBanner({ feedback }: { feedback: ExerciseFeedback }) {
  const correct = feedback.tone === "correct";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-feedback mt-4 flex gap-3 rounded-2xl border p-4 sm:p-5 ${
        correct
          ? "border-success/30 bg-success-soft text-success-strong"
          : "border-danger/30 bg-danger-soft text-danger-strong"
      }`}
    >
      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface/65">
        {correct ? (
          <CheckIcon className="h-4 w-4" />
        ) : (
          <CloseIcon className="h-4 w-4" />
        )}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-bold sm:text-base">{feedback.title}</p>
        <p className="mt-0.5 text-sm leading-relaxed sm:text-[0.95rem]">
          {feedback.detail}
        </p>
        {feedback.tip && (
          <p className="mt-1.5 text-xs leading-relaxed opacity-85 sm:text-sm">
            {feedback.tip}
          </p>
        )}
      </div>
    </div>
  );
}
