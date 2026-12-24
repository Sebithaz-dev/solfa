"use client";

import { usePwa } from "@/components/providers/PwaProvider";
import { Button } from "@/components/ui/Button";
import { RotateIcon, WifiOffIcon } from "@/components/ui/Icons";

/** Avisos globales de conexión y de nueva versión del service worker. */
export function PwaNotices() {
  const { isOffline, updateAvailable, applyUpdate } = usePwa();

  if (!isOffline && !updateAvailable) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto flex max-w-full items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink shadow-[var(--shadow-card)]"
        >
          <WifiOffIcon className="h-4 w-4 shrink-0 text-accent-strong" />
          <span>
            Sin conexión. Puedes seguir practicando; tu avance se guarda en este
            dispositivo.
          </span>
        </div>
      )}

      {updateAvailable && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-ink shadow-[var(--shadow-card)]"
        >
          <span className="font-medium">
            Hay una versión nueva de SolFa disponible.
          </span>
          <Button size="sm" onClick={applyUpdate}>
            <RotateIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>
        </div>
      )}
    </div>
  );
}
