// Retire the old cache-first worker. Keep personal study data and other sites intact.
// No fetch handler: subsequent requests use the new deployment directly.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  await self.registration.unregister();
})()));
