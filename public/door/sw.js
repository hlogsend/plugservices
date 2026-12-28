/* PlugServices Door — service worker. Scope: this folder only.
   - Holds the app's own files so the door opens with no signal.
   - Network first, but only for 2.5 s: venue Wi-Fi that is "connected" and
     dead is the normal case, and staff must not wait on it.
   - Never touches the ticket server. Guest data lives in IndexedDB, not here.
   - The cache name must NOT start with "plug-": the main site's /sw.js deletes
     every "plug-*" cache that is not its own.
   Bump VERSION with every release. */
const VERSION = '1';
const CACHE = 'door-' + VERSION;
const FILES = ['./', 'door.css', 'door.js', 'core.js', 'api.js', 'store.js', 'scanner.js', 'feedback.js', 'i18n.js', 'demo.js', 'demo-qr.svg',
  'decode-worker.js', 'vendor/jsqr-1.4.0.js', 'fonts/plus-jakarta-sans-latin-wght-normal.woff2', 'icons/icon-192.png', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('door-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key);
    const net = fetch(e.request).then((r) => { if (r.ok && r.type === 'basic') cache.put(key, r.clone()); return r; });
    if (!hit) return net;
    return Promise.race([net.then((r) => (r.ok ? r : hit)).catch(() => hit), new Promise((r) => setTimeout(() => r(hit), 2500))]);
  })());
});
