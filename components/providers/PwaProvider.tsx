"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaContextValue {
  readonly isOffline: boolean;
  readonly canInstall: boolean;
  readonly installApp: () => Promise<void>;
  readonly updateAvailable: boolean;
  readonly applyUpdate: () => void;
}

const PwaContext = createContext<PwaContextValue | null>(null);

// La versión cambia en cada despliegue de Vercel (se inyecta en el build) y
// se usa como query del SW para detectar actualizaciones aunque el código sea
// idéntico.
const APP_VERSION = (process.env.NEXT_PUBLIC_SOLFA_VERSION ?? "dev").trim() || "dev";

const SW_URL = `/sw.js?v=${encodeURIComponent(APP_VERSION)}`;

async function prepareOfflineNotation(registration: ServiceWorkerRegistration) {
  if (!navigator.onLine) return;

  try {
    // Esperamos a que el SW esté activo para poder pedirle que guarde también
    // los recursos que ya se hubieran cargado antes de ser controlados.
    const readyRegistration = await navigator.serviceWorker.ready;
    const { loadVexFlow } = await import("@/components/music/vexflow");
    await loadVexFlow();

    const urls = new Set(["/fonts/bravura.woff2", "/fonts/academico.woff2"]);
    for (const entry of performance.getEntriesByType("resource")) {
      if (!entry.name.startsWith(window.location.origin)) continue;
      const url = new URL(entry.name);
      if (
        url.pathname.startsWith("/_next/static/") ||
        url.pathname.startsWith("/fonts/")
      ) {
        urls.add(url.pathname);
      }
    }

    const activeWorker = readyRegistration.active ?? registration.active;
    if (activeWorker) {
      activeWorker.postMessage({
        type: "CACHE_URLS",
        urls: [...urls],
      });
    }
  } catch {
    // Si falla la precarga, la notación se cargará y cacheará al usarla.
  }
}

function scheduleIdle(task: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(() => task(), { timeout: 2500 });
  } else {
    setTimeout(task, 800);
  }
}

const noop = () => {};

const SERVER_VALUE: PwaContextValue = {
  isOffline: false,
  canInstall: false,
  installApp: async () => {},
  updateAvailable: false,
  applyUpdate: noop,
};

export function PwaProvider({ children }: { children: ReactNode }) {
  const [isOffline, setIsOffline] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const reloadOnControllerChangeRef = useRef(false);

  // Estado de conexión para el aviso «Sin conexión». `navigator.onLine` no
  // siempre es fiable tras una recarga servida por el service worker, así que
  // comprobamos también la red con una petición mínima sin caché.
  useEffect(() => {
    let cancelled = false;
    let probing = false;

    const probeConnectivity = async () => {
      if (probing || cancelled) return;
      probing = true;
      try {
        // Cedemos el turno para no actualizar estado de forma síncrona al montar.
        await Promise.resolve();
        if (cancelled) return;
        if (!navigator.onLine) {
          setIsOffline(true);
          return;
        }
        const response = await fetch("/sw.js", {
          method: "HEAD",
          cache: "no-store",
          signal: AbortSignal.timeout(4000),
        });
        if (!cancelled) setIsOffline(!response.ok && response.status >= 500);
      } catch {
        if (!cancelled) setIsOffline(true);
      } finally {
        probing = false;
      }
    };

    const handleOnline = () => {
      setIsOffline(false);
      void probeConnectivity();
    };
    const handleOffline = () => setIsOffline(true);
    const handleFocus = () => {
      if (document.visibilityState === "visible") void probeConnectivity();
    };

    void probeConnectivity();

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, []);

  // El botón de instalación solo aparece cuando el navegador lo permite.
  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => setInstallPrompt(null);

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  // Registro del service worker solo en producción.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    let cancelled = false;

    const handleControllerChange = () => {
      // Solo recargamos cuando la persona usuaria ha pedido actualizar.
      if (reloadOnControllerChangeRef.current) {
        window.location.reload();
      }
    };

    const trackInstalling = (registration: ServiceWorkerRegistration) => {
      const worker = registration.installing;
      if (!worker) return;
      const handleStateChange = () => {
        if (
          worker.state === "installed" &&
          navigator.serviceWorker.controller
        ) {
          setUpdateAvailable(true);
        }
      };
      worker.addEventListener("statechange", handleStateChange);
    };

    const trackRegistration = (registration: ServiceWorkerRegistration) => {
      registrationRef.current = registration;
      if (registration.waiting && navigator.serviceWorker.controller) {
        setUpdateAvailable(true);
      }
      if (registration.installing) trackInstalling(registration);
      registration.addEventListener("updatefound", () => {
        trackInstalling(registration);
      });
    };

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      handleControllerChange,
    );

    navigator.serviceWorker
      .register(SW_URL, { scope: "/", updateViaCache: "none" })
      .then((registration) => {
        if (cancelled) return;
        trackRegistration(registration);
        // Precargamos VexFlow en segundo plano para poder dibujar notación
        // sin conexión tras la primera visita, incluso en rutas sin pentagrama.
        scheduleIdle(() => {
          if (!cancelled) void prepareOfflineNotation(registration);
        });
      })
      .catch(() => {
        // Sin service worker la app sigue funcionando con normalidad.
      });

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        handleControllerChange,
      );
    };
  }, []);

  const installApp = useCallback(async () => {
    const promptEvent = installPrompt;
    if (!promptEvent) return;
    setInstallPrompt(null);
    try {
      await promptEvent.prompt();
      await promptEvent.userChoice;
    } catch {
      // Si el navegador cancela el diálogo, no hay nada que hacer.
    }
  }, [installPrompt]);

  const applyUpdate = useCallback(() => {
    const waiting = registrationRef.current?.waiting;
    if (!waiting) return;
    reloadOnControllerChangeRef.current = true;
    waiting.postMessage({ type: "SKIP_WAITING" });
  }, []);

  const value = useMemo<PwaContextValue>(
    () => ({
      isOffline,
      canInstall: installPrompt !== null,
      installApp,
      updateAvailable,
      applyUpdate,
    }),
    [isOffline, installPrompt, installApp, updateAvailable, applyUpdate],
  );

  return (
    <PwaContext.Provider value={value}>{children}</PwaContext.Provider>
  );
}

export function usePwa(): PwaContextValue {
  const context = useContext(PwaContext);
  return context ?? SERVER_VALUE;
}
