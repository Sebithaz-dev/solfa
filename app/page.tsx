import Link from "next/link";
import { HeroScore } from "@/components/home/HeroScore";
import { buttonClassName } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  HeadphonesIcon,
  PlayIcon,
} from "@/components/ui/Icons";

const QUICK_LINKS = [
  {
    href: "/lectura/libre",
    title: "Práctica libre",
    description:
      "Elige clave, rango, método de respuesta y dificultad. Sin límite de preguntas.",
  },
  {
    href: "/lectura/niveles",
    title: "Niveles",
    description:
      "Ocho etapas progresivas, desde reconocer líneas y espacios hasta leer con soltura.",
  },
  {
    href: "/ritmo",
    title: "Modo ritmo",
    description:
      "Figuras, silencios y compases con metrónomo local, lectura a tempo y repaso adaptativo.",
  },
  {
    href: "/oido",
    title: "Entrenamiento auditivo",
    description:
      "Reconoce notas e intervalos con audio generado en tu propio navegador.",
  },
] as const;

export default function HomePage() {
  return (
    <>
      <section className="hero-glow relative overflow-hidden">
        <div className="mx-auto max-w-4xl px-5 pb-12 pt-16 text-center sm:px-8 sm:pb-16 sm:pt-24">
          <p className="animate-fade-up inline-flex items-center justify-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-accent-strong">
            <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
            SolFa · Lectura, oído y ritmo
            <span className="h-px w-6 bg-accent/60" aria-hidden="true" />
          </p>

          <h1 className="animate-fade-up mt-6 text-balance font-display text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.04em] text-ink [animation-delay:60ms] sm:text-6xl lg:text-7xl">
            La música empieza{" "}
            <span className="text-accent-strong">por una nota.</span>
          </h1>

          <p className="animate-fade-up mx-auto mt-5 max-w-xl text-balance text-base leading-relaxed text-muted [animation-delay:100ms] sm:text-lg">
            Practica lectura en el pentagrama, entrena el oído y trabaja el
            ritmo con ejercicios breves, claros y sin distracciones.
          </p>

          <div className="animate-fade-up mt-8 flex flex-col items-center justify-center gap-3 [animation-delay:140ms] sm:flex-row">
            <Link
              href="/lectura/libre"
              className={buttonClassName({
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              <PlayIcon className="h-4 w-4" />
              Empezar a practicar
            </Link>
            <Link
              href="/oido"
              className={buttonClassName({
                variant: "secondary",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              <HeadphonesIcon className="h-4 w-4" />
              Entrenar el oído
            </Link>
          </div>

          <p className="animate-fade-up mt-6 text-xs text-muted [animation-delay:180ms] sm:text-sm">
            Gratis, sin registro y sin anuncios.
          </p>
        </div>

        <div className="mx-auto max-w-3xl px-5 pb-16 sm:px-8 sm:pb-24">
          <div className="animate-fade-up relative overflow-hidden rounded-[2rem] border border-line/80 bg-surface/85 px-3 py-5 shadow-card backdrop-blur-sm [animation-delay:220ms] sm:px-8 sm:py-8">
            <div className="flex items-center justify-between gap-3 px-2 sm:px-1">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-muted sm:text-sm">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-accent"
                  aria-hidden="true"
                />
                Lectura en clave de Sol
              </span>
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted/80 sm:text-xs">
                Do central = C4
              </span>
            </div>

            <div className="mt-3 rounded-2xl bg-bg/35 px-1 py-1 sm:mt-4 sm:px-3 sm:py-2">
              <HeroScore />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-2 text-xs text-muted sm:px-1 sm:text-sm">
              <span>La nota resaltada ocupa la 3.ª línea.</span>
              <span className="font-medium text-ink">¿Qué nota será?</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-16 sm:px-8 sm:pb-24">
        <div className="flex items-end justify-between gap-4 border-b border-line/70 pb-4">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
            Elige por dónde empezar
          </h2>
          <span className="hidden text-sm text-muted sm:inline">
            Cuatro formas de practicar
          </span>
        </div>

        <div className="divide-y divide-line/70">
          {QUICK_LINKS.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-4 rounded-2xl py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg sm:gap-6 sm:py-7"
            >
              <span
                className="font-display text-sm tabular-nums text-muted/70"
                aria-hidden="true"
              >
                0{index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-semibold tracking-[-0.015em] text-ink transition-colors duration-200 group-hover:text-accent-strong sm:text-2xl">
                  {item.title}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">
                  {item.description}
                </span>
              </span>
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line/80 text-muted transition-all duration-200 group-hover:border-accent group-hover:bg-accent-soft group-hover:text-accent-strong"
                aria-hidden="true"
              >
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-muted">
          <span>Progreso guardado en tu navegador</span>
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line" />
          <span>Funciona sin conexión</span>
        </p>
      </section>
    </>
  );
}
