// Service Worker AppleAnalyzer Pro
const CACHE_VERSION = "v1";
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `runtime-${CACHE_VERSION}`;

const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/index-pro.html",
  "/css/style.css",
  "/css/style-pro.css",
  "/js/app.js",
  "/js/app-pro.js",
  "/js/analyzer.js",
  "/js/advanced-apple-analyzer.js",
  "/js/ai-engine.js",
  "/js/auth-manager.js",
  "/js/storage.js",
  "/js/enhanced-storage.js",
  "/js/analytics-dashboard.js",
  "/js/batch-analyzer.js",
  "/js/lazy-modules.js",
  "/js/worker-client.js",
  "/js/analysis-worker.js",
  "/offline.html",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => ![STATIC_CACHE, RUNTIME_CACHE].includes(k))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Stratégies: cache-first pour statiques, network-first pour requêtes same-origin dynamiques
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Ignorer les requêtes non GET
  if (req.method !== "GET") return;

  // Assets statiques connus → cache-first
  if (STATIC_ASSETS.some((p) => url.pathname === p)) {
    event.respondWith(cacheFirst(req));
    return;
  }

  // Requêtes même origine → network-first avec fallback cache puis offline
  if (url.origin === self.location.origin) {
    event.respondWith(networkFirst(req));
    return;
  }

  // CDN/externes → stale-while-revalidate
  event.respondWith(staleWhileRevalidate(req));
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  const cache = await caches.open(STATIC_CACHE);
  cache.put(request, res.clone());
  return res;
}

async function networkFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  try {
    const res = await fetch(request);
    cache.put(request, res.clone());
    return res;
  } catch (_) {
    const cached = await caches.match(request);
    return cached || (await caches.match("/offline.html"));
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then((res) => {
      cache.put(request, res.clone());
      return res;
    })
    .catch(() => cached || caches.match("/offline.html"));
  return cached || networkPromise;
}
