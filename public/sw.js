/*
 * SolFa service worker.
 *
 * Estrategia:
 * - Instalación: precachea las rutas principales y recursos base. Descubre los
 *   chunks CSS/JS/fuentes reales de cada página a partir del HTML servido, sin
 *   listas generadas en el build (Vercel puede reescribir las rutas estáticas
 *   a /_next/static/immutable/...).
 * - Navegación: red primero, con respaldo en la caché.
 * - Recursos estáticos: caché primero.
 * - La versión llega en la URL del script (?v=...) y separa las cachés entre
 *   despliegues. El chunk diferido de VexFlow y sus fuentes se añaden a la
 *   caché mediante el mensaje CACHE_URLS desde la app.
 */

const VERSION =
  new URL(self.location.href).searchParams.get("v") || "v1";

const CACHE_PREFIX = "solfa-";
const STATIC_CACHE = `${CACHE_PREFIX}static-${VERSION}`;

const APP_ROUTES = [
  "/",
  "/acerca",
  "/lectura",
  "/lectura/libre",
  "/lectura/niveles",
  "/lectura/niveles/1",
  "/lectura/niveles/2",
  "/lectura/niveles/3",
  "/lectura/niveles/4",
  "/lectura/niveles/5",
  "/lectura/niveles/6",
  "/lectura/niveles/7",
  "/lectura/niveles/8",
  "/lectura/repaso",
  "/ritmo",
  "/oido",
];

const BASE_ASSETS = [
  "/manifest.webmanifest",
  "/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icon.svg",
  "/fonts/bravura.woff2",
  "/fonts/academico.woff2",
];

const STATIC_ASSET_PATTERN =
  /\/_next\/static\/[A-Za-z0-9._~\/-]+\.(?:js|css|woff2?|ttf|otf|svg|png|jpe?g|webp|ico|json)/g;

function extractStaticAssets(text) {
  return [...new Set(text.match(STATIC_ASSET_PATTERN) ?? [])];
}

function isCacheableStaticUrl(url) {
  return (
    url.origin === self.location.origin &&
    (url.pathname.startsWith("/_next/static/") ||
      url.pathname.startsWith("/fonts/"))
  );
}

async function fetchAndCache(cache, url) {
  const response = await fetch(
    new Request(url, { credentials: "same-origin", cache: "reload" }),
  );
  if (!response.ok) {
    throw new Error(`No se pudo precachear ${url}: ${response.status}`);
  }
  await cache.put(url, response.clone());
  return response;
}

async function precache() {
  const cache = await caches.open(STATIC_CACHE);

  await Promise.all(BASE_ASSETS.map((url) => fetchAndCache(cache, url)));

  const assetUrls = new Set();
  await Promise.all(
    APP_ROUTES.map(async (route) => {
      const response = await fetchAndCache(cache, route);
      const html = await response.text();
      for (const asset of extractStaticAssets(html)) assetUrls.add(asset);
    }),
  );

  await Promise.all(
    [...assetUrls].map(async (url) => {
      try {
        const response = await fetchAndCache(cache, url);
        if (url.endsWith(".css")) {
          const css = await response.text();
          const nested = extractStaticAssets(css).filter(
            (asset) => !assetUrls.has(asset),
          );
          await Promise.all(
            nested.map((asset) =>
              fetchAndCache(cache, asset).catch(() => undefined),
            ),
          );
        }
      } catch (error) {
        // Un recurso secundario no debe impedir la instalación del SW.
        console.warn("[sw] Recurso omitido en precache:", url, error);
      }
    }),
  );
}

async function cacheAdditionalUrls(urls) {
  const cache = await caches.open(STATIC_CACHE);
  await Promise.all(
    urls.map(async (rawUrl) => {
      try {
        const url = new URL(rawUrl, self.location.origin);
        if (!isCacheableStaticUrl(url)) return;
        const cacheKey = `${url.origin}${url.pathname}`;
        const existing = await cache.match(cacheKey, { ignoreSearch: true });
        if (existing) return;
        const response = await fetch(
          new Request(url.href, {
            credentials: "same-origin",
            cache: "reload",
          }),
        );
        if (response.ok) await cache.put(cacheKey, response);
      } catch {
        // Sin red no se pueden añadir recursos nuevos; se reintentará después.
      }
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) => key.startsWith(CACHE_PREFIX) && key !== STATIC_CACHE,
          )
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data) return;

  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }

  if (data.type === "CACHE_URLS" && Array.isArray(data.urls)) {
    event.waitUntil(cacheAdditionalUrls(data.urls));
  }
});

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/fonts/") ||
    pathname.startsWith("/icons/") ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/apple-touch-icon.png" ||
    pathname === "/icon.svg"
  );
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;

  const response = await fetch(request);
  if (response && response.ok) {
    await cache.put(request, response.clone());
  }
  return response;
}

async function handleNavigation(request) {
  const url = new URL(request.url);
  const cache = await caches.open(STATIC_CACHE);

  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(url.pathname, response.clone());
    }
    return response;
  } catch {
    const cached =
      (await cache.match(url.pathname, { ignoreSearch: true })) ||
      (await cache.match("/", { ignoreSearch: true }));
    if (cached) return cached;

    return new Response(
      "<!doctype html><html lang=\"es\"><meta charset=\"utf-8\"><title>SolFa</title><body><h1>Sin conexión</h1><p>Abre SolFa con conexión al menos una vez para poder usarlo sin red.</p></body></html>",
      {
        status: 503,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      },
    );
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request));
    return;
  }

  // Las peticiones RSC y de prefetch van a red. Si fallan sin conexión, Next
  // recurre automáticamente a una navegación completa, que sí está cacheada.
  if (
    request.headers.get("RSC") === "1" ||
    request.headers.get("Next-Router-Prefetch") === "1"
  ) {
    event.respondWith(fetch(request));
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});
