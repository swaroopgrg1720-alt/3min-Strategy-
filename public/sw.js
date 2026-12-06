// Minimal service worker: makes the admin chat installable. It never caches,
// so messages are always live from the network.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
