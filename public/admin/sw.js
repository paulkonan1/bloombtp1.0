// Service worker de l'application interne (portée /admin/).
// Il garde l'interface en cache pour qu'elle s'ouvre vite et hors ligne.
// Les données (Supabase) ne passent jamais par ce cache : elles restent toujours à jour.
const CACHE = 'gestion-bloom-v1';
const COQUILLE = ['/admin/', '/admin/comptabilite/', '/admin/manifest.webmanifest', '/admin/icone-192.png', '/marque/logo-480.png', '/favicon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((cles) => Promise.all(cles.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  const url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin) return;

  // Pages : le réseau d'abord (toujours la dernière version), le cache si hors ligne.
  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r)
        .then((rep) => {
          if (rep.ok) caches.open(CACHE).then((c) => c.put(r, rep.clone()));
          return rep;
        })
        .catch(() => caches.match(r, { ignoreSearch: true }).then((rep) => rep ?? caches.match('/admin/'))),
    );
    return;
  }

  // Fichiers compilés (noms uniques) et images de la marque : le cache d'abord.
  if (url.pathname.startsWith('/_astro/') || url.pathname.startsWith('/marque/') || url.pathname.startsWith('/admin/')) {
    e.respondWith(
      caches.match(r).then(
        (enCache) =>
          enCache ??
          fetch(r).then((rep) => {
            if (rep.ok) {
              const copie = rep.clone();
              caches.open(CACHE).then((c) => c.put(r, copie));
            }
            return rep;
          }),
      ),
    );
  }
});
