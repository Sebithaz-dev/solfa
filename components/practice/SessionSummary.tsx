import type { ReactNode } from "react";
import type { SessionStats } from "@/lib/exercises/types";
import { SessionStatsGrid } from "./SessionStatsGrid";

interface SessionSummaryProps {
  eyebrow: string;
  title: string;
  description: string;
  icon: ReactNode;
  stats: SessionStats;
  children: ReactNode;
}

export function SessionSummary({
  eyebrow,
  title,
  description,
  icon,
  stats,
  children,
}: SessionSummaryProps) {
  return (
    <section className="card animate-fade-up relative overflow-hidden">
      <div className="hero-glow relative overflow-hidden px-5 pb-9 pt-10 text-center sm:px-8 sm:pb-12 sm:pt-14">
        <div className="relative mx-auto flex max-w-xl flex-col items-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-[1.35rem] border border-accent/15 bg-surface/85 text-accent-strong shadow-sm">
            {icon}
          </span>
          <p className="eyebrow mt-5">{eyebrow}</p>
          <h1 className="mt-3 text-balance font-display text-4xl font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-lg text-balance text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>
        </div>
      </div>

      <div className="border-t border-line/70 bg-bg/25 px-5 py-6 sm:px-8 sm:py-7">
        <SessionStatsGrid stats={stats} />
      </div>

      <div className="flex flex-col gap-3 border-t border-line/70 px-5 py-6 sm:flex-row sm:flex-wrap sm:justify-center sm:px-8">
        {children}
      </div>
    </section>
  );
}
