import type { APIRoute } from 'astro';
import { PAGE_CONNEXION } from '../../../lib/serveur/auth';

export const prerender = false;

// Le middleware a déjà vérifié la session. Supabase efface ses cookies au moment du signOut.
export const POST: APIRoute = async ({ locals, redirect }) => {
  await locals.supabase?.auth.signOut().catch(() => undefined);
  return redirect(PAGE_CONNEXION, 303);
};
