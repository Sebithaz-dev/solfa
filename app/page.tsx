import Link from "next/link";
import { EarModeIllustration } from "@/components/ear/EarIllustrations";
import { HeroScore } from "@/components/home/HeroScore";
import { StaffNote } from "@/components/music/StaffNote";
import { buttonClassName } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  BookIcon,
  CheckIcon,
  HeadphonesIcon,
  PlayIcon,
  SlidersIcon,
  SparklesIcon,
} from "@/components/ui/Icons";

const CLEF_CARDS = [
  {
    clef: "treble",
    position: 2,
    title: "Clave de Sol",
    caption: "Sol (G4) en la 2.ª línea",
    description:
      "La referencia está en la segunda línea. Es la clave más habitual para voces agudas, violín, flauta o guitarra.",
  },
  {
    clef: "alto",
    position: 4,
    title: "Clave de Do",
    caption: "Do (C4) en la 3.ª línea",
    description:
      "El Do central cambia de sitio: en la 3.ª línea (alto) o en la 4.ª (tenor). Muy útil para viola y violonchelo.",
  },
  {
    clef: "bass",
    position: 6,
    title: "Clave de Fa",
    caption: "Fa (F3) en la 4.ª línea",
    description:
      "La referencia está en la cuarta línea. Se usa para registros graves como violonchelo, contrabajo o fagot.",
  },
] as const;

const FREE_POINTS = [
  "Configura clave, método de respuesta, instrumento, rango y dificultad paso a paso.",
  "Responde eligiendo entre opciones de nota o tocando un teclado de piano fijo de Do a Si.",
  "Preguntas ilimitadas, con corrección y explicación al instante.",
];

const LEVEL_POINTS = [
  "Ocho niveles con una explicación breve antes de empezar.",
  "Diez preguntas por nivel: aprueba con ocho aciertos.",
  "Todos los niveles están abiertos; empieza por donde te apetezca.",
];

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5 text-sm leading-relaxed text-muted">
      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-strong" />
      <span>{children}</span>
    </li>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="hero-glow relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-16 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-soft/70 px-3.5 py-1.5 text-xs font-semibold text-accent-strong sm:text-sm">
              <SparklesIcon className="h-4 w-4" />
              Gratis, sin registro y de código abierto
            </p>

            <h1 className="mt-6 font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[4.15rem]">
              Aprende a leer música{" "}
              <span className="text-accent-strong">a tu ritmo.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              SolFa convierte el reconocimiento de notas en un hábito diario.
              Practica lectura con claves de Sol, Do y Fa o entrena el oído con
              notas e intervalos, sin cuentas ni complicaciones.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/lectura/libre"
                className={buttonClassName({ size: "lg", className: "sm:min-w-[225px]" })}
              >
                <PlayIcon className="h-4 w-4" />
                Empezar práctica libre
              </Link>
              <Link
                href="/lectura/niveles"
                className={buttonClassName({
                  variant: "secondary",
                  size: "lg",
                  className: "sm:min-w-[200px]",
                })}
              >
                Explorar niveles
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            <dl className="mt-9 flex flex-wrap gap-x-7 gap-y-3">
              {[
                { value: "3", label: "claves" },
                { value: "8", label: "niveles" },
                { value: "100 %", label: "en tu navegador" },
              ].map((item) => (
                <div key={item.label} className="flex items-baseline gap-2">
                  <dt className="sr-only">{item.label}</dt>
                  <dd className="font-display text-2xl font-semibold leading-none text-ink">
                    {item.value}
                  </dd>
                  <dd className="text-sm text-muted">{item.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="animate-fade-up [animation-delay:120ms]">
            <div className="card relative overflow-hidden p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent-strong">
                    <BookIcon className="h-4 w-4" />
                  </span>
                  Lectura en clave de Sol
                </span>
                <span className="hidden rounded-full border border-line bg-bg/60 px-2.5 py-1 text-[11px] font-medium text-muted sm:inline">
                  Do central = C4
                </span>
              </div>

              <div className="mt-3 rounded-2xl border border-line/80 bg-bg/45 px-1 py-2 sm:mt-4 sm:px-3 sm:py-4">
                <HeroScore />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted sm:text-sm">
                <span>La nota resaltada ocupa la 3.ª línea.</span>
                <span className="rounded-full bg-accent-soft px-2.5 py-1 font-semibold text-accent-strong">
                  ¿Qué nota será?
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
              {["Sin anuncios", "Sin instalar nada", "Progreso local"].map(
                (item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-line/80 bg-surface/60 px-2 py-3 text-center text-xs font-medium text-muted sm:text-sm"
                  >
                    {item}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">Tres formas de mirar el pentagrama</p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl">
            Una clave para cada registro
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Cada clave coloca una nota de referencia en una línea distinta. Con
            SolFa practicas las tres familias y decides si quieres profundizar
            en la posición alto o tenor de la clave de Do.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {CLEF_CARDS.map((card) => (
            <article
              key={card.clef}
              className="card flex flex-col overflow-hidden p-5 transition-transform duration-300 hover:-translate-y-0.5 sm:p-6"
            >
              <div className="rounded-2xl border border-line/80 bg-bg/50 px-2 py-3">
                <StaffNote
                  clef={card.clef}
                  position={card.position}
                  decorative
                />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.1em] text-accent-strong">
                {card.caption}
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {card.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface/40">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">Dentro de lectura musical</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl">
              Elige tu propio camino
            </h2>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <article className="card flex flex-col p-6 sm:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
                <SlidersIcon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
                Práctica libre
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                Tú decides qué practicar y durante cuánto tiempo. Ajusta la
                sesión a lo que estés trabajando hoy.
              </p>
              <ul className="mt-5 space-y-2.5">
                {FREE_POINTS.map((point) => (
                  <Bullet key={point}>{point}</Bullet>
                ))}
              </ul>
              <div className="mt-7 flex flex-1 items-end">
                <Link
                  href="/lectura/libre"
                  className={buttonClassName({ className: "w-full sm:w-auto" })}
                >
                  Configurar práctica libre
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </article>

            <article className="card flex flex-col p-6 sm:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-strong">
                <BookIcon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
                Ocho niveles progresivos
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                Un recorrido pensado para ir de lo más básico a la lectura
                completa, sin prisas y sin desbloqueos forzados.
              </p>
              <ul className="mt-5 space-y-2.5">
                {LEVEL_POINTS.map((point) => (
                  <Bullet key={point}>{point}</Bullet>
                ))}
              </ul>
              <div className="mt-7 flex flex-1 items-end">
                <Link
                  href="/lectura/niveles"
                  className={buttonClassName({
                    variant: "secondary",
                    className: "w-full sm:w-auto",
                  })}
                >
                  Ver los niveles
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="card grid gap-8 overflow-hidden p-6 sm:p-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent-soft/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-accent-strong">
              <HeadphonesIcon className="h-3.5 w-3.5" />
              Nuevo · Entrenamiento auditivo
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-4xl">
              Entrena el oído, un sonido cada vez
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Reconoce una nota por su sonido o la distancia entre dos notas
              seguidas. Escucha las veces que necesites, elige entre opciones y
              recibe corrección al instante con un consejo breve.
            </p>
            <ul className="mt-5 space-y-2.5">
              <Bullet>
                Dos modos: reconocer notas e identificar intervalos.
              </Bullet>
              <Bullet>
                Audio sintetizado en tu navegador, sin archivos externos y
                funcional sin conexión.
              </Bullet>
              <Bullet>
                Tu progreso de oído se guarda aparte del de lectura musical.
              </Bullet>
            </ul>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/oido"
                className={buttonClassName({ size: "lg" })}
              >
                Configurar entrenamiento auditivo
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-bg/45 p-4 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    mode: "note",
                    title: "Reconocer notas",
                    detail: "Suena una nota y eliges su nombre.",
                  },
                  {
                    mode: "interval",
                    title: "Reconocer intervalos",
                    detail: "Suenan dos notas y eliges la distancia.",
                  },
                ] as const
              ).map((card) => (
                <div
                  key={card.mode}
                  className="rounded-2xl border border-line bg-surface p-3"
                >
                  <EarModeIllustration
                    mode={card.mode}
                    className="h-24 w-full"
                  />
                  <p className="mt-3 text-sm font-semibold text-ink">
                    {card.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {card.detail}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-2xl border border-line bg-surface/70 px-4 py-3 text-xs leading-relaxed text-muted sm:text-sm">
              <strong className="font-semibold text-ink">100 % local:</strong>{" "}
              cada sonido se genera con Web Audio API en tu dispositivo, incluso
              sin conexión.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-3xl bg-ink px-6 py-8 text-bg sm:flex-row sm:items-center sm:px-10">
          <div>
            <p className="font-display text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
              Tu siguiente nota empieza aquí.
            </p>
            <p className="mt-1.5 text-sm text-bg/70">
              Elige una clave y haz tu primera ronda de ejercicios.
            </p>
          </div>
          <Link
            href="/lectura"
            className={buttonClassName({
              size: "lg",
              className: "shrink-0 bg-accent-solid text-on-accent hover:bg-accent-solid-hover",
            })}
          >
            Ir a lectura musical
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
