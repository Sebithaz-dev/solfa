import Link from "next/link";
import { GitHubIcon } from "@/components/ui/Icons";
import { AUTHOR_HANDLE, AUTHOR_NAME, REPOSITORY_URL } from "@/lib/site";
import { LogoMark } from "./LogoMark";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface/45">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <LogoMark className="h-9 w-9" />
          <div>
            <p className="font-display text-xl font-semibold leading-none tracking-[-0.02em] text-ink">
              SolFa
            </p>
            <p className="mt-1.5 text-sm text-muted">
              Lectura, oído y ritmo musical libres para la comunidad.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:items-end">
          <nav
            aria-label="Navegación del pie"
            className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted"
          >
            <Link href="/" className="transition-colors hover:text-ink">
              Inicio
            </Link>
            <Link
              href="/lectura"
              className="transition-colors hover:text-ink"
            >
              Lectura musical
            </Link>
            <Link href="/ritmo" className="transition-colors hover:text-ink">
              Modo ritmo
            </Link>
            <Link href="/oido" className="transition-colors hover:text-ink">
              Entrenamiento auditivo
            </Link>
            <Link href="/acerca" className="transition-colors hover:text-ink">
              Acerca de SolFa
            </Link>
            <a
              href={REPOSITORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
            >
              <GitHubIcon className="h-4 w-4" />
              Código en GitHub
            </a>
          </nav>
          <p className="text-xs text-muted">
            Proyecto gratuito y de código abierto · Licencia MIT
          </p>
          <p className="text-xs text-muted">
            Hecho con cariño por {AUTHOR_NAME} ({AUTHOR_HANDLE}).
          </p>
        </div>
      </div>
    </footer>
  );
}
