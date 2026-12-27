"use client";

import { useState, useSyncExternalStore } from "react";
import { CloseIcon, InfoIcon } from "@/components/ui/Icons";

const NOTICE_STORAGE_KEY = "solfa:levels-notice-dismissed";

const subscribe = () => () => {};

function shouldShowNotice(): boolean {
  try {
    return window.sessionStorage.getItem(NOTICE_STORAGE_KEY) !== "1";
  } catch {
    return true;
  }
}

const getServerSnapshot = () => false;

export function LevelsNotice() {
  const [dismissed, setDismissed] = useState(false);
  const showNotice = useSyncExternalStore(
    subscribe,
    shouldShowNotice,
    getServerSnapshot,
  );

  if (!showNotice || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(NOTICE_STORAGE_KEY, "1");
    } catch {
      // El aviso se oculta solo durante esta vista si no hay almacenamiento.
    }
  };

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-label="Aviso sobre niveles progresivos"
      className="fixed inset-x-4 bottom-4 z-40 animate-fade-up sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[22rem]"
    >
      <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-strong"
          aria-hidden="true"
        >
          <InfoIcon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">
            Niveles en desarrollo
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Esta sección aún está en desarrollo y revisión. Puedes practicar
            con normalidad, pero algunos detalles pueden cambiar.
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Cerrar advertencia"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
