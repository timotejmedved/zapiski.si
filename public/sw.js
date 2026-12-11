const CACHE_PREFIX = "zapiski-pwa-";
const STATIC_CACHE = `${CACHE_PREFIX}static-v1`;
const RUNTIME_CACHE = `${CACHE_PREFIX}runtime-v1`;
const OFFLINE_URL = "/offline";
const MAX_RUNTIME_ENTRIES = 40;

const PRECACHE_ASSETS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/logo.png",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

const PRIVATE_PATH_PREFIXES = [
  "/api",
  "/trpc",
  "/sign-in",
  "/sign-up",
  "/moj-racun",
  "/nalozi",
  "/forum/nova",
];

const STATIC_EXT_REGEX =
  /\.(?:png|jpe?g|webp|gif|svg|ico|woff2?|ttf|otf|css|js)$/i;

function isLocalDevHost(hostname) {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]"
  );
}

function isPrivateRequest(url) {
  if (
    PRIVATE_PATH_PREFIXES.some(
      (prefix) =>
        url.pathname === prefix || url.pathname.startsWith(`${prefix}/`)
    )
  ) {
    return true;
  }
  for (const key of url.searchParams.keys()) {
    if (key.startsWith("__clerk")) return true;
  }
  return false;
}

function isRscRequest(request, url) {
  return (
    request.headers.get("RSC") === "1" ||
    request.headers.get("Next-Router-Prefetch") === "1" ||
    request.headers.get("Next-Router-State-Tree") !== null ||
    url.searchParams.has("_rsc")
  );
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      await Promise.allSettled(
        PRECACHE_ASSETS.map(async (assetUrl) => {
          const response = await fetch(
            new Request(assetUrl, { cache: "reload" })
          );
          if (response.ok) {
            await cache.put(assetUrl, response);
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith(CACHE_PREFIX) &&
              key !== STATIC_CACHE &&
              key !== RUNTIME_CACHE
          )
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;
  if (url.pathname.startsWith("/_next/webpack-hmr")) return;
  if (isRscRequest(request, url)) return;

  // 1. Document navigations: Network-first with cached page -> /offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          if (
            networkResponse.ok &&
            networkResponse.type === "basic" &&
            !isPrivateRequest(url)
          ) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, networkResponse.clone());
            trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES).catch(() => {});
          }
          return networkResponse;
        } catch {
          if (!isPrivateRequest(url)) {
            const cachedPage = await caches.match(request);
            if (cachedPage) return cachedPage;
          }
          const offlineFallback = await caches.match(OFFLINE_URL);
          if (offlineFallback) return offlineFallback;
          return new Response("Brez internetne povezave.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
      })()
    );
    return;
  }

  // Never intercept private/auth endpoints or Next.js dynamic image endpoints
  if (isPrivateRequest(url)) return;

  // 2. Hashed Next.js build assets
  if (url.pathname.startsWith("/_next/static/")) {
    if (isLocalDevHost(url.hostname)) {
      return;
    }
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok && response.type === "basic") {
          cache.put(request, response.clone());
        }
        return response;
      })()
    );
    return;
  }

  // 3. Static icons, logos, and same-origin media: Stale-while-revalidate
  if (
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/logo.png" ||
    url.pathname === "/manifest.webmanifest" ||
    STATIC_EXT_REGEX.test(url.pathname)
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response.ok && response.type === "basic") {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }

        const networkResponse = await networkPromise;
        if (networkResponse) return networkResponse;
        return new Response("", { status: 504 });
      })()
    );
  }
});
