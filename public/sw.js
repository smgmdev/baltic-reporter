/*
 * Service worker for the Baltic Reporter PWA.
 *
 * Hand-written (no build plugin) so it stays compatible with this project's
 * customised Next 16 build, and served verbatim from /sw.js. Strategy is tuned
 * for a news site:
 *   - navigations  -> network-first (always try for fresh news), fall back to
 *                     the last cached copy, then an offline page;
 *   - static assets -> cache-first (the /_next/static/* files are content-hashed
 *                     and immutable, so this is safe and fast);
 *   - cross-origin  -> left untouched (Supabase images, GA, fonts) so we never
 *                     serve stale or opaque third-party responses.
 *
 * Bump VERSION to roll caches when the strategy changes.
 */
const VERSION = "v1";
const PRECACHE = `baltic-reporter-precache-${VERSION}`;
const RUNTIME = `baltic-reporter-runtime-${VERSION}`;
const OFFLINE_URL = "/offline.html";

const PRECACHE_URLS = [
  OFFLINE_URL,
  "/icon-192.png",
  "/icon-512.png",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(PRECACHE).then((cache) => cache.addAll(PRECACHE_URLS)),
  );
  // Activate this worker as soon as it finishes installing.
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k !== PRECACHE && k !== RUNTIME)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    /\.(?:css|js|woff2?|ttf|png|jpe?g|webp|avif|gif|svg|ico)$/.test(url.pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // Same-origin only; let the browser handle cross-origin requests directly.
  if (url.origin !== self.location.origin) return;

  // Page navigations: network-first with cache + offline-page fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(request);
          const cache = await caches.open(RUNTIME);
          cache.put(request, fresh.clone());
          return fresh;
        } catch {
          const cached = await caches.match(request);
          return cached || (await caches.match(OFFLINE_URL));
        }
      })(),
    );
    return;
  }

  // Content-hashed static assets: cache-first, fetch + store on miss.
  if (isStaticAsset(url)) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        try {
          const fresh = await fetch(request);
          if (fresh.ok) {
            const cache = await caches.open(RUNTIME);
            cache.put(request, fresh.clone());
          }
          return fresh;
        } catch {
          return cached || Response.error();
        }
      })(),
    );
  }
});
