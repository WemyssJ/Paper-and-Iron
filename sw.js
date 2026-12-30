// Serves the copy of the game kept on this device. The page does all the downloading (see Offline.ts); this only hands files out.
const HOME = new URL('./', self.location).href;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(HOME) || request.url.includes('?fresh=')) return;
  let name = request.url.slice(HOME.length).replace(/[?#].*$/, '');
  if (name === 'files.json' || name === 'sw.js') return;
  if (!name) name = 'index.html';
  e.respondWith((async () => {
    const cache = await caches.open('sootfall'), current = await cache.match(HOME + '@current');
    if (current) {
      const file = (await current.json()).files.find((f) => f.url === name), kept = file && await cache.match(`${HOME}${file.url}?v=${file.sha}`);
      if (kept) return kept;
    }
    // A page still open on the version before asks for pieces the current one no longer has.
    return (name !== 'index.html' && await cache.match(HOME + name, { ignoreSearch: true })) || fetch(request);
  })());
});
