// Verrou du système interne de BLOOM BTP.
// Tout ce qui est sous /admin et /api/interne n'est servi qu'à un membre actif, connecté.
// Pour un visiteur, ces adresses répondent « page introuvable » : rien n'indique qu'elles existent.
// Seule la page de connexion (PAGE_CONNEXION) est ouverte, et elle n'est liée nulle part sur le site.
import { defineMiddleware } from 'astro:middleware';
import { authConfiguree, clientServeur, membreConnecte, PAGE_CONNEXION } from './lib/serveur/auth';

// Ouvertes sans être connecté : la page de connexion et la déconnexion (session peut-être déjà expirée).
const OUVERTES = [PAGE_CONNEXION, '/api/interne/deconnexion'];
const estInterne = (chemin: string) => /^\/(admin|api\/interne)(\/|$)/.test(chemin) && !OUVERTES.includes(chemin);

async function introuvable(origine: string): Promise<Response> {
  // La vraie page 404 du site, pour qu'une adresse interne ne se distingue pas d'une adresse inexistante.
  const page = await fetch(new URL('/404', origine)).catch(() => null);
  const html = page ? await page.text() : 'Page introuvable';
  return new Response(html, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export const onRequest = defineMiddleware(async (ctx, next) => {
  // « /espace-interne/ » et « /espace-interne » désignent la même page.
  const chemin = ctx.url.pathname.replace(/\/+$/, '') || '/';
  if (ctx.isPrerendered || (!estInterne(chemin) && !OUVERTES.includes(chemin))) return next();

  if (!authConfiguree) return estInterne(chemin) ? introuvable(ctx.url.origin) : next();

  const supabase = clientServeur(ctx.request, ctx.cookies);
  const membre = await membreConnecte(supabase);
  ctx.locals.supabase = supabase;
  ctx.locals.membre = membre;

  if (estInterne(chemin) && !membre) {
    // L'application installée s'ouvre sur /admin/?app : on la renvoie vers la connexion.
    if (ctx.url.searchParams.has('app')) return ctx.redirect(PAGE_CONNEXION, 303);
    return introuvable(ctx.url.origin);
  }

  const reponse = await next();
  reponse.headers.set('Cache-Control', 'private, no-store');
  reponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
  reponse.headers.set('Referrer-Policy', 'same-origin');
  reponse.headers.set('X-Frame-Options', 'DENY');
  return reponse;
});
