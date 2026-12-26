"use client";

import type { ReactNode } from "react";
import { CheckIcon } from "@/components/ui/Icons";

interface SetupOptionCardProps {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}

export function SetupOptionCard({
  active,
  onClick,
  children,
  className = "",
}: SetupOptionCardProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`relative flex h-full w-full flex-col overflow-hidden rounded-3xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:translate-y-0 sm:p-5 ${
        active
          ? "border-accent bg-accent-soft/65 shadow-card"
          : "border-line bg-bg/35 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-accent-soft/25 hover:shadow-sm"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-200 sm:right-4 sm:top-4 ${
          active
            ? "scale-100 border-accent-solid bg-accent-solid text-on-accent"
            : "scale-90 border-line bg-surface text-transparent"
        }`}
      >
        <CheckIcon className="h-4 w-4" />
      </span>
      {children}
    </button>
  );
}
