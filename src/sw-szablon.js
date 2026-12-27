// Service worker. Przy budowaniu dostaje na początku stałe WERSJA i PLIKI (patrz vite.config.ts).
// Celowo nie ma tu skipWaiting: nowa wersja pobiera się w tle, a włącza dopiero,
// gdy aplikacja zostanie zamknięta i uruchomiona ponownie. Nigdy w trakcie grania.

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(WERSJA).then((c) => c.addAll(PLIKI.map((p) => new Request(p, { cache: "reload" })))),
  );
});

self.addEventListener("activate", (e) => {
  // Pod tym samym adresem github.io mogą być inne strony: kasujemy tylko własne stare wersje.
  e.waitUntil(
    caches
      .keys()
      .then((nazwy) =>
        Promise.all(nazwy.filter((n) => n.startsWith("piano-") && n !== WERSJA).map((n) => caches.delete(n))),
      ),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.open(WERSJA).then(async (c) => {
      const zapisane = await c.match(e.request.mode === "navigate" ? "./index.html" : e.request, {
        ignoreSearch: true,
        ignoreVary: true,
      });
      return zapisane ?? fetch(e.request);
    }),
  );
});
