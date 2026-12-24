/* SolFa service worker: precache completo y navegación offline. */

// <generated-precache>
const BUILD_ID = "WbW5IfqY_Fa5ea1lihEvN";
const PRECACHE_VEXFLOW = [
  "/_next/static/chunks/18p7584845f5u.js"
];
const PRECACHE_STATIC = [
  "/_next/static/WbW5IfqY_Fa5ea1lihEvN/_buildManifest.js",
  "/_next/static/WbW5IfqY_Fa5ea1lihEvN/_clientMiddlewareManifest.js",
  "/_next/static/WbW5IfqY_Fa5ea1lihEvN/_ssgManifest.js",
  "/_next/static/chunks/0cz1d0mv5g_q7.js",
  "/_next/static/chunks/0d5m4m03i_1ub.js",
  "/_next/static/chunks/0g0zj6ezjw7l5.js",
  "/_next/static/chunks/0ov0d2m-1_c9w.js",
  "/_next/static/chunks/0qv_oxi4ps1ql.js",
  "/_next/static/chunks/0v1x9q0isugvs.js",
  "/_next/static/chunks/13q07k1264dfp.js",
  "/_next/static/chunks/18p7584845f5u.js",
  "/_next/static/chunks/1g58ljk5wido3.css",
  "/_next/static/chunks/1rr1uepekpcg0.js",
  "/_next/static/chunks/2wo-pts_i-nzh.js",
  "/_next/static/chunks/2zlsjnqijgy2r.js",
  "/_next/static/chunks/3-tnfsmfboyis.js",
  "/_next/static/chunks/3b2e2hlmp0878.js",
  "/_next/static/chunks/3r70-368iukne.js",
  "/_next/static/chunks/3thedanhuqjbt.js",
  "/_next/static/chunks/3x-_0g4zqnc97.js",
  "/_next/static/chunks/turbopack-2lihmh2pdnr2x.js",
  "/_next/static/media/27446c6183f483f6-s.17cpaqf5jwrt7.woff2",
  "/_next/static/media/47faf0e9117ce2e3-s.3z_x6eowsw16y.woff2",
  "/_next/static/media/660acf689794c992-s.p.2_mbdogr7ni8i.woff2",
  "/_next/static/media/77325a6a4c36b5c4-s.p.201ddt4no241u.woff2",
  "/_next/static/media/a03793faf9ebb2f1-s.35y3qw_ed6cx3.woff2",
  "/_next/static/media/icon.1n3s6mi80ftl3.svg"
];
// </generated-precache>

const CACHE_PREFIX = "solfa-";
const STATIC_CACHE = `${CACHE_PREFIX}static-${BUILD_ID}`;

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
];

const BASE_ASSETS = [
  "/manifest.webmanifest",
  "/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/fonts/bravura.woff2",
  "/fonts/academico.woff2",
];

function precacheUrls() {
  return [
    ...new Set([
      ...APP_ROUTES,
      ...BASE_ASSETS,
      ...PRECACHE_STATIC,
      ...PRECACHE_VEXFLOW,
    ]),
  ];
}

async function precache() {
  const cache = await caches.open(STATIC_CACHE);
  await Promise.all(
    precacheUrls().map(async (url) => {
      const response = await fetch(
        new Request(url, { credentials: "same-origin", cache: "reload" }),
      );
      if (!response.ok) {
        throw new Error(`No se pudo precachear ${url}: ${response.status}`);
      }
      await cache.put(url, response);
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
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== STATIC_CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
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
