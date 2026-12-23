// Keeps a copy of the game on the device so it opens with no internet.
// VERSION must change whenever any file below changes; devices then fetch the new copy
// the next time they are online, and show it the time after that.
const VERSION = "0fd79c6968";
const PREFIX = "hop-on-hop-off-";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(PREFIX + VERSION)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((all) => Promise.all(all.filter((k) => k.startsWith(PREFIX) && k !== PREFIX + VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  const path = url.href.slice(self.registration.scope.length).split(/[?#]/)[0];
  const isGame = path === "" || path === "index.html";
  if (!isGame && !FILES.includes(path)) return;
  e.respondWith(caches.match(isGame ? "./" : path, { cacheName: PREFIX + VERSION })
    .then((hit) => hit || fetch(e.request)));
});
