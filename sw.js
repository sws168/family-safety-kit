const CACHE_NAME = "family-safety-kit-v10";
const cachePrefix = "family-safety-kit-";
const assets = [
  "./index.html",
  "./styles.css",
  "./app.js",
  "./catalog.js",
  "./topics.js",
  "./missions.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./assets/family-at-home.jpg",
  "./assets/safety-scouts.jpg",
  "./assets/check-the-number.jpg",
  "./assets/family-plan.jpg",
  "./assets/safety-scenes.jpg",
];
const cacheable = new Set(assets.map((path) => new URL(path, self.registration.scope).href));
const home = new URL("./index.html", self.registration.scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll([...cacheable].map((url) => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(cachePrefix) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const inScope = url.href.startsWith(self.registration.scope);
  const target = request.mode === "navigate" && inScope ? home : request.url;
  if (!cacheable.has(target)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(target)) ?? fetch(request);
  })());
});
