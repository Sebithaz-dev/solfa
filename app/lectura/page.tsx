import Link from "next/link";
import { ProgressSummary } from "@/components/practice/ProgressSummary";
import { ReviewSummaryCard } from "@/components/practice/ReviewSummaryCard";
import { buttonClassName } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  BookIcon,
  HeadphonesIcon,
  SlidersIcon,
} from "@/components/ui/Icons";

export const metadata = {
  title: "Lectura musical",
  description:
    "Elige entre práctica libre, ocho niveles progresivos y repaso adaptativo para entrenar tu lectura musical. También puedes entrenar el oído con notas e intervalos.",
};

export default function LecturaPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="max-w-2xl animate-fade-up">
        <p className="eyebrow">Lectura musical</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
          ¿Cómo quieres practicar hoy?
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          Tres caminos con el mismo objetivo: reconocer notas con rapidez y
          seguridad. Puedes alternarlos libremente; tu avance y tus fallos
          quedan guardados en este dispositivo.
        </p>
      </header>

      <div className="mt-8">
        <ProgressSummary />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <article className="card flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
              <SlidersIcon className="h-6 w-6" />
            </span>
            <span className="rounded-full border border-line bg-bg/60 px-2.5 py-1 text-[11px] font-medium text-muted">
              Sin límite de preguntas
            </span>
          </div>
          <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
            Práctica libre
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            Configura la sesión a tu medida: clave, rango de notas, líneas
            adicionales, sostenidos y bemoles, y número de opciones. Recibe
            corrección inmediata y termina cuando quieras.
          </p>
          <div className="mt-7 flex flex-1 items-end">
            <Link
              href="/lectura/libre"
              className={buttonClassName({ size: "lg", className: "w-full sm:w-auto" })}
            >
              Configurar práctica libre
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </article>

        <article className="card flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
              <BookIcon className="h-6 w-6" />
            </span>
            <span className="rounded-full border border-line bg-bg/60 px-2.5 py-1 text-[11px] font-medium text-muted">
              10 preguntas · 8 para aprobar
            </span>
          </div>
          <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
            Niveles progresivos
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
            Ocho niveles con explicaciones breves: desde distinguir líneas y
            espacios hasta leer notas con alteraciones y líneas adicionales.
            Todos están abiertos para que empieces donde necesites.
          </p>
          <div className="mt-7 flex flex-1 items-end">
            <Link
              href="/lectura/niveles"
              className={buttonClassName({
                variant: "secondary",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              Ver los ocho niveles
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </article>
      </div>

      <div className="mt-5">
        <ReviewSummaryCard />
      </div>

      <section className="card mt-5 flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
            <HeadphonesIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="eyebrow">Entrenamiento auditivo</p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
              ¿Y si practicas escuchando?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              Reconoce notas e intervalos al oído con audio sintetizado en tu
              navegador y corrección inmediata. Tu historial de oído se guarda
              aparte del de lectura.
            </p>
          </div>
        </div>
        <Link
          href="/oido"
          className={buttonClassName({
            variant: "secondary",
            size: "lg",
            className: "w-full shrink-0 sm:w-auto",
          })}
        >
          Ir al entrenamiento auditivo
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </section>

      <aside className="mt-8 rounded-2xl border border-line bg-surface/50 px-5 py-4 text-sm leading-relaxed text-muted">
        <strong className="font-semibold text-ink">Cómo se guarda el avance:</strong>{" "}
        los niveles aprobados, las estadísticas y los fallos pendientes de
        repaso se almacenan por clave en el navegador de este dispositivo. El
        entrenamiento auditivo guarda su propio historial. Puedes reiniciar el
        progreso cuando quieras desde el panel superior sin perder tus
        preferencias.
      </aside>
    </div>
  );
}
