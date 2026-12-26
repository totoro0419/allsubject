const id = 'allsubject-v3'
const urls =
  './ index.html app.webmanifest icon.svg style.css alpine.svg art.js scope.js math.js japanese.js kanji.js reading.js science.js society.js map.js math-guide.js rs-guide.js jp-guide.js challenge.js rs-notes.md lab.js app.js'.split(
    ' ',
  )
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const c = await caches.open(id)
      await c.addAll(urls.map((u) => new Request(u, { cache: 'reload' })))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key !== id && key.startsWith('allsubject-')) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  if (event.request.method === 'GET' && event.request.url.startsWith(self.registration.scope))
    event.respondWith(
      (async () => {
        const c = await caches.open(id)
        return (await c.match(event.request, { ignoreSearch: true })) || fetch(event.request)
      })(),
    )
})
