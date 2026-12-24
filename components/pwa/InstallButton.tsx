"use client";

import { usePwa } from "@/components/providers/PwaProvider";
import { DownloadIcon } from "@/components/ui/Icons";

/**
 * Botón «Instalar SolFa». Solo se muestra cuando el navegador ha emitido
 * `beforeinstallprompt` (Chrome, Edge y navegadores compatibles).
 */
export function InstallButton() {
  const { canInstall, installApp } = usePwa();
  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => void installApp()}
      aria-label="Instalar SolFa"
      title="Instalar SolFa"
      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-accent-solid px-3.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-solid-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
    >
      <DownloadIcon className="h-4 w-4" />
      <span className="hidden sm:inline">Instalar SolFa</span>
      <span className="sm:hidden">Instalar</span>
    </button>
  );
}
