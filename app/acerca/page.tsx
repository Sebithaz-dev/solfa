import Link from "next/link";
import { StaffNote } from "@/components/music/StaffNote";
import { buttonClassName } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  CheckIcon,
  DownloadIcon,
  GitHubIcon,
  HeadphonesIcon,
  MusicIcon,
} from "@/components/ui/Icons";
import {
  AUTHOR_HANDLE,
  AUTHOR_NAME,
  REPOSITORY_URL,
} from "@/lib/site";

export const metadata = {
  title: "Acerca de SolFa",
  description:
    "Qué es SolFa, cómo funciona su lectura musical, su entrenamiento auditivo y su modo ritmo, cómo cuida tus datos y qué incluye su hoja de ruta.",
};

function Principle({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-bg/40 p-5">
      <h3 className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.01em] text-ink">
        <CheckIcon className="h-4 w-4 shrink-0 text-accent-strong" />
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{children}</p>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="animate-fade-up">
        <p className="eyebrow">Acerca de SolFa</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">
          Leer música no debería ser un privilegio
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          SolFa es una herramienta libre para practicar lectura musical,
          entrenamiento auditivo y ritmo desde el primer día. Sin cuentas, sin
          anuncios y sin pagos: solo un pentagrama, un sonido o un pulso y una
          decisión que tomar.
        </p>
      </header>

      <section className="mt-9 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
            Por qué existe SolFa
          </h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted sm:text-base">
            <p>
              Aprender a leer música requiere repetición consciente: ver una
              nota en el pentagrama, recordar qué representa y comprobar si la
              respuesta era correcta. Cuanta más claridad haya en esa
              comprobación, mejor se aprende.
            </p>
            <p>
              Por eso cada ejercicio de SolFa te dice al instante si has
              acertado, cuál era la nota correcta y por qué ocupa esa posición.
              Las rachas y los porcentajes están pensados para animar, no para
              presionar.
            </p>
            <p>
              El proyecto parte de una idea sencilla: el acceso a una práctica
              musical de calidad no debería depender de una suscripción.
            </p>
            <p>
              SolFa es un proyecto personal que {AUTHOR_NAME} ({AUTHOR_HANDLE})
              hace con cariño para acercar la lectura musical a todo el mundo.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card overflow-hidden p-4 sm:p-5">
            <div className="rounded-2xl border border-line/80 bg-bg/50 px-2 py-3">
              <StaffNote clef="treble" position={4} decorative />
            </div>
            <p className="mt-3 px-1 text-xs leading-relaxed text-muted">
              Do central (C4) en la primera línea adicional inferior de la clave
              de Sol.
            </p>
          </div>
          <div className="rounded-3xl bg-ink px-5 py-6 text-bg">
            <p className="font-display text-xl font-semibold tracking-[-0.015em] sm:text-2xl">
              Gratis para siempre.
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-bg/75">
              Código abierto con licencia MIT. Puedes usarlo, estudiarlo y
              adaptarlo.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
          Principios del proyecto
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Principle title="Sin cuentas ni servidores">
            Todo el progreso, las preferencias y las estadísticas se guardan en
            el almacenamiento local de tu navegador. No hay registro, no hay
            backend y no se envía tu actividad a ningún sitio.
          </Principle>
          <Principle title="Claves para todos los registros">
            Puedes practicar con clave de Sol, clave de Fa y las dos posiciones
            de la clave de Do (alto en 3.ª línea y tenor en 4.ª). El selector de
            instrumento es solo orientativo: nunca te obliga a una clave ni a un
            rango.
          </Principle>
          <Principle title="Sin bloqueos artificiales">
            Los ocho niveles están disponibles desde el principio. La app te
            sugiere el siguiente paso según tu avance, pero puedes elegir
            cualquier otro.
          </Principle>
          <Principle title="Corrección que enseña">
            Cuando fallas, ves marcada la opción o tecla correcta, el nombre de
            la nota y una explicación de su posición en el pentagrama. Las
            alteraciones ocasionales respetan el uso habitual: sostenidos y
            bemoles que aparecen de verdad en la música, y el teclado fijo de
            Do a Si acepta enarmónicos como Fa♯ y Sol♭.
          </Principle>
          <Principle title="Audio local y sin conexión">
            El entrenamiento auditivo, el metrónomo del modo ritmo y los breves
            avisos de acierto o error sintetizan cada sonido con Web Audio API
            en tu navegador. No descarga archivos de sonido ni depende de
            servicios externos, así que puedes practicar incluso sin conexión.
          </Principle>
          <Principle title="Ritmo sin frustración">
            En la lectura a tempo puedes pulsar una zona táctil grande con
            tolerancia ajustable, seguir el pulso con la barra espaciadora o
            cambiar a opción múltiple. La escuela de figuras, los seis niveles y
            el repaso adaptativo completan el trabajo rítmico sin bloquear el
            avance.
          </Principle>
          <Principle title="Funciona sin conexión">
            SolFa es una aplicación web instalable. Tras la primera visita,
            puedes abrirla desde tu pantalla de inicio y practicar sin conexión:
            las rutas, la notación musical y tus datos siguen disponibles en el
            dispositivo.
          </Principle>
        </div>
      </section>

      <section
        id="instalar"
        className="card mt-10 scroll-mt-24 p-6 sm:p-8"
        aria-labelledby="instalar-heading"
      >
        <p className="eyebrow">Instalación</p>
        <h2
          id="instalar-heading"
          className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl"
        >
          Instala SolFa en tu dispositivo
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
          Instalarla es opcional: la web funciona igual en el navegador. Si la
          instalas, tendrás un acceso directo propio y podrás practicar sin
          conexión después de la primera carga.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-bg/40 p-5">
            <h3 className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.01em] text-ink">
              <DownloadIcon className="h-4 w-4 shrink-0 text-accent-strong" />
              Android, Chrome y Edge
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Cuando el navegador lo permite, aparece el botón «Instalar SolFa»
              en la cabecera. También puedes abrir el menú del navegador y
              elegir «Instalar aplicación» o «Añadir a la pantalla de inicio».
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-bg/40 p-5">
            <h3 className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.01em] text-ink">
              <DownloadIcon className="h-4 w-4 shrink-0 text-accent-strong" />
              iPhone y iPad (Safari)
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              En iOS la instalación se hace desde Safari: toca el botón{" "}
              <strong className="font-semibold text-ink">Compartir</strong> y
              elige{" "}
              <strong className="font-semibold text-ink">
                Añadir a pantalla de inicio
              </strong>
              . Después, abre SolFa desde el icono nuevo para usarla a pantalla
              completa y sin conexión.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-5 lg:grid-cols-2">
        <div className="card p-6 sm:p-7">
          <p className="eyebrow">Qué incluye esta versión</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
            MVP de lectura, oído y ritmo musical
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted">
            {[
              "Notación musical con VexFlow y fuentes autohospedadas.",
              "Práctica libre configurable con selección equilibrada de notas.",
              "Respuesta con opciones de nota o con un teclado de piano fijo de Do a Si.",
              "Ocho niveles de diez preguntas con aprobación en ocho aciertos.",
              "Repaso adaptativo que prioriza las notas y posiciones falladas.",
              "Entrenamiento auditivo: reconocer notas e intervalos con audio sintetizado en el navegador.",
              "Modo ritmo: escuela de figuras y silencios, seis niveles progresivos, lectura a tempo con metrónomo local (pulsando o en opción múltiple) y repaso adaptativo de figuras, compases y patrones.",
              "Corrección inmediata con explicación de cada posición o intervalo y un breve aviso sonoro.",
              "Aplicación instalable y utilizable sin conexión tras la primera carga.",
              "Tema claro, oscuro o según el sistema, y diseño adaptable a móvil.",
              "Datos guardados solo en el navegador y opción de reiniciar progreso.",
            ].map((item) => (
              <li key={item} className="flex gap-2.5">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-strong" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-6 sm:p-7">
          <p className="eyebrow">Todavía no</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
            Hoja de ruta
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Estas ideas están sobre la mesa para versiones futuras. No forman
            parte del MVP actual:
          </p>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {[
              "Armaduras y tonalidades",
              "Acordes y armonía",
              "Cuentas opcionales para sincronizar",
            ].map((item) => (
              <li
                key={item}
                className="rounded-xl border border-dashed border-line bg-bg/40 px-3.5 py-2.5 text-sm text-muted"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="card mt-10 p-6 sm:p-8">
        <p className="eyebrow">Tecnología y licencias</p>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
          Construido con estándares abiertos
        </h2>
        <div className="mt-4 grid gap-5 text-sm leading-relaxed text-muted lg:grid-cols-2">
          <div className="space-y-3">
            <p>
              SolFa está hecho con Next.js, React, TypeScript y Tailwind CSS.
              La notación musical se dibuja en el navegador con VexFlow y las
              fuentes musicales libres Bravura y Academico, autohospedadas en el
              propio sitio.
            </p>
            <p>
              El código del proyecto se publica bajo licencia MIT. VexFlow usa
              licencia MIT; Bravura y Academico se distribuyen bajo SIL Open
              Font License 1.1. Puedes consultar los detalles en
              THIRD_PARTY_NOTICES.md dentro del repositorio.
            </p>
          </div>
          <dl className="space-y-3 rounded-2xl border border-line bg-bg/40 p-4">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">
                Navegador
              </dt>
              <dd className="mt-0.5">
                Funciona en navegadores modernos con JavaScript y
                almacenamiento local activados. Se puede instalar y usar sin
                conexión tras la primera carga.
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">
                Privacidad
              </dt>
              <dd className="mt-0.5">
                Sin analítica, sin cookies de terceros y sin peticiones a
                servidores propios para guardar datos.
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">
                Accesibilidad
              </dt>
              <dd className="mt-0.5">
                Navegación con teclado, foco visible, etiquetas descriptivas y
                respeto por la preferencia de movimiento reducido.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap">
        <Link href="/lectura/libre" className={buttonClassName({ size: "lg" })}>
          Practicar ahora
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
        <Link
          href="/ritmo"
          className={buttonClassName({
            variant: "secondary",
            size: "lg",
          })}
        >
          <MusicIcon className="h-4 w-4" />
          Practicar ritmo
        </Link>
        <Link
          href="/oido"
          className={buttonClassName({
            variant: "secondary",
            size: "lg",
          })}
        >
          <HeadphonesIcon className="h-4 w-4" />
          Entrenar el oído
        </Link>
        <Link
          href="/lectura/niveles"
          className={buttonClassName({ variant: "secondary", size: "lg" })}
        >
          Ver niveles
        </Link>
        <a
          href={REPOSITORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClassName({ variant: "secondary", size: "lg" })}
        >
          <GitHubIcon className="h-4 w-4" />
          Ver repositorio en GitHub
        </a>
      </div>
    </div>
  );
}
