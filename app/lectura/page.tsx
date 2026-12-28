import Link from "next/link";
import { ProgressSummary } from "@/components/practice/ProgressSummary";
import { ReviewSummaryCard } from "@/components/practice/ReviewSummaryCard";
import {
  HeroStaffBackdrop,
  LevelsIllustration,
  PracticeIllustration,
} from "@/components/practice/LecturaIllustrations";
import {
  ArrowRightIcon,
  HeadphonesIcon,
  MusicIcon,
} from "@/components/ui/Icons";

export const metadata = {
  title: "Lectura musical",
  description:
    "Elige entre práctica libre, ocho niveles progresivos y repaso adaptativo para entrenar tu lectura musical. También puedes entrenar el oído o practicar ritmo con metrónomo local.",
};

const READING_PATHS = [
  {
    href: "/lectura/libre",
    title: "Práctica libre",
    description:
      "Clave, rango, alteraciones y dificultad a tu medida. Sin límite de preguntas.",
    Illustration: PracticeIllustration,
  },
  {
    href: "/lectura/niveles",
    title: "Niveles progresivos",
    description:
      "Ocho etapas con explicación breve. Diez preguntas por nivel y ocho para aprobar.",
    Illustration: LevelsIllustration,
  },
] as const;

export default function LecturaPage() {
  return (
    <>
      <section className="hero-glow relative overflow-hidden">
        <HeroStaffBackdrop className="pointer-events-none absolute inset-0 h-full w-full" />
        <div className="relative mx-auto max-w-4xl animate-fade-up px-5 pb-12 pt-16 text-center sm:px-8 sm:pb-16 sm:pt-24">
          <p className="inline-flex items-center justify-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-accent-strong">
            <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
            Lectura musical
            <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
          </p>

          <h1 className="mt-6 text-balance font-display text-[2.6rem] font-semibold leading-[1] tracking-[-0.04em] text-ink sm:text-5xl lg:text-6xl">
            De una nota a{" "}
            <span className="text-accent-strong">leer con soltura.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-balance text-base leading-relaxed text-muted sm:text-lg">
            Practica libremente, avanza por niveles o repasa tus fallos. Tú
            decides el ritmo y tu progreso se queda en este dispositivo.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 pb-16 sm:px-8 sm:pb-20">
        <div className="flex items-end justify-between gap-4 border-b border-line/70 pb-4">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
            Elige por dónde empezar
          </h2>
          <span className="hidden text-sm text-muted sm:inline">
            Tres formas de practicar
          </span>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {READING_PATHS.map((item, index) => {
            const Illustration = item.Illustration;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group relative flex h-full flex-col overflow-hidden rounded-[1.8rem] border border-line/75 bg-surface/80 p-4 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-accent/35 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg sm:p-5"
              >
                <span className="relative block overflow-hidden rounded-[1.35rem] border border-line/60 bg-bg/50">
                  <Illustration className="h-40 w-full transition-transform duration-500 ease-out group-hover:scale-[1.035] sm:h-44" />
                  <span
                    className="absolute left-4 top-4 inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-line/70 bg-surface/85 px-2.5 font-display text-xs font-semibold tabular-nums text-muted backdrop-blur-sm"
                    aria-hidden="true"
                  >
                    0{index + 1}
                  </span>
                </span>

                <span className="flex flex-1 flex-col px-1 pb-1 pt-5 sm:px-2">
                  <span className="block font-display text-2xl font-semibold tracking-[-0.015em] text-ink transition-colors duration-200 group-hover:text-accent-strong">
                    {item.title}
                  </span>
                  <span className="mt-2 block text-sm leading-relaxed text-muted">
                    {item.description}
                  </span>
                  <span className="mt-auto flex justify-end pt-5">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line/80 text-muted transition-all duration-200 group-hover:border-accent group-hover:bg-accent-soft group-hover:text-accent-strong"
                      aria-hidden="true"
                    >
                      <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}

          <ReviewSummaryCard />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 pb-16 sm:px-8 sm:pb-24">
        <ProgressSummary />

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col items-center justify-between gap-4 rounded-[1.75rem] border border-line/70 bg-surface/55 px-6 py-5 text-center sm:flex-row sm:text-left">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
                <MusicIcon className="h-5 w-5" />
              </span>
              <p className="text-sm text-muted">
                ¿Quieres trabajar figuras, compases y pulso?
              </p>
            </div>
            <Link
              href="/ritmo"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full text-sm font-semibold text-accent-strong transition-colors hover:text-accent-solid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
            >
              Ir a modo ritmo
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 rounded-[1.75rem] border border-line/70 bg-surface/55 px-6 py-5 text-center sm:flex-row sm:text-left">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
                <HeadphonesIcon className="h-5 w-5" />
              </span>
              <p className="text-sm text-muted">
                ¿También quieres practicar de oído?
              </p>
            </div>
            <Link
              href="/oido"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full text-sm font-semibold text-accent-strong transition-colors hover:text-accent-solid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
            >
              Ir a entrenamiento auditivo
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
