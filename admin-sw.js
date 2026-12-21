// Minimal service worker so Chrome/Edge offer "Install app" for /admin. It does not cache anything (admin data must always be fresh).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
