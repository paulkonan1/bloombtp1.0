import type { APIRoute } from 'astro';

// Consignes aux moteurs de recherche. Aucune adresse interne n'y figure : ce fichier est public,
// et les citer révélerait leur existence. Elles sont déjà hors de Google (404 ou « noindex »).
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
