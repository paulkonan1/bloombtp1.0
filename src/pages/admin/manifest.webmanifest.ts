import type { APIRoute } from 'astro';
import { getSite } from '../../data';

// Servi seulement aux membres connectés (src/middleware.ts), comme toute l'application interne.
export const prerender = false;

export const GET: APIRoute = async () => {
  const site = await getSite();
  const manifeste = {
    name: `Gestion ${site.nom}`,
    short_name: 'Gestion BLOOM',
    description: `Système interne de ${site.nom} : comptabilité et configuration du site.`,
    lang: 'fr',
    id: '/admin/',
    // « ?app » : si la session a expiré, le serveur renvoie vers la connexion au lieu de la page 404.
    start_url: '/admin/?app',
    scope: '/admin/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#161b31',
    icons: [
      { src: '/marque/app-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/marque/app-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/marque/app-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Nouveau bon de sortie', url: '/admin/comptabilite/?app&nouveau=sortie' },
      { name: 'Nouveau bon d’entrée', url: '/admin/comptabilite/?app&nouveau=entree' },
      { name: 'Comptabilité', url: '/admin/comptabilite/?app' },
    ],
  };
  return new Response(JSON.stringify(manifeste), { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } });
};
