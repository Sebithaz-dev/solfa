import Link from "next/link";
import type { ReactNode } from "react";
import { HeroStaffBackdrop } from "@/components/practice/LecturaIllustrations";
import { ArrowLeftIcon } from "@/components/ui/Icons";

interface EditorialHeroProps {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  backHref?: string;
  backLabel?: string;
  children?: ReactNode;
}

export function EditorialHero({
  eyebrow,
  title,
  description,
  backHref,
  backLabel,
  children,
}: EditorialHeroProps) {
  return (
    <section className="hero-glow relative overflow-hidden">
      <HeroStaffBackdrop className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className="relative mx-auto max-w-5xl px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8">
        {backHref && backLabel && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            {backLabel}
          </Link>
        )}

        <div
          className={`mx-auto max-w-3xl animate-fade-up text-center ${
            backHref ? "mt-6 sm:mt-8" : ""
          }`}
        >
          <p className="inline-flex items-center justify-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-accent-strong">
            <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
            {eyebrow}
            <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
          </p>

          <h1 className="mt-5 text-balance font-display text-[2.5rem] font-semibold leading-[1.02] tracking-[-0.04em] text-ink sm:text-5xl lg:text-[3.6rem]">
            {title}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-balance text-base leading-relaxed text-muted sm:text-lg">
            {description}
          </p>

          {children ? <div className="mt-6">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
