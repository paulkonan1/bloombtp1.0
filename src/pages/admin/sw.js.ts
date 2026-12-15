import type { APIRoute } from 'astro';

// Service worker de l'application interne (portée /admin/), servi seulement aux membres connectés.
// Il ne garde en cache que les fichiers techniques (scripts, styles, icônes) :
// jamais de page ni de donnée, pour que rien d'interne ne reste sur l'appareil après déconnexion.
export const prerender = false;

const code = `
const CACHE = 'gestion-bloom-v2';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

const HORS_LIGNE = '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<title>Hors ligne</title><body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;text-align:center;padding:1rem">'
  + '<div><h1>Pas de connexion internet</h1><p>La gestion interne a besoin d’internet. Réessayez quand vous serez en ligne.</p>'
  + '<p><button onclick="location.reload()" style="font:inherit;padding:.6rem 1.2rem">Réessayer</button></p></div>';

self.addEventListener('fetch', (e) => {
  const r = e.request;
  const url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin) return;

  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).catch(() => new Response(HORS_LIGNE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
    return;
  }

  // Fichiers compilés (noms uniques) et images de la marque : le cache d'abord.
  if (url.pathname.startsWith('/_astro/') || url.pathname.startsWith('/marque/')) {
    e.respondWith(
      caches.match(r).then((enCache) => enCache || fetch(r).then((rep) => {
        if (rep.ok) {
          const copie = rep.clone();
          caches.open(CACHE).then((c) => c.put(r, copie));
        }
        return rep;
      })),
    );
  }
});
`;

export const GET: APIRoute = () =>
  new Response(code, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Service-Worker-Allowed': '/admin/' } });
