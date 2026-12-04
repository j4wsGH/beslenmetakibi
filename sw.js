/* V27.1 — GitHub Pages için güvenli önbellek.
   Önce ağ (güncel dosya), ağ yoksa önbellek. Böylece yeni sürüm yüklenince eski JS/CSS takılı kalmaz. */
const CACHE_NAME = "su-takip-v27-1";
const CORE_ASSETS = ["./", "index.html", "css/styles.css?v=27.1", "js/storage.js?v=27.1", "js/calculations.js?v=27.1", "js/app.js?v=27.1", "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", (event) => {
  /* Tek bir dosya 404 olsa bile kurulum iptal olmasın diye dosyalar tek tek alınır. */
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(CORE_ASSETS.map((url) =>
        fetch(new Request(url, { cache: "reload" })).then((res) => (res.ok ? cache.put(url, res) : null)).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copy)); } return res; })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("index.html") : undefined)))
  );
});
