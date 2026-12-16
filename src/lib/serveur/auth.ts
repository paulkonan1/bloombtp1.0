// Côté serveur : session Supabase dans des cookies, et vérification qu'une personne est membre.
// Le système interne (/admin, /api/interne) n'est servi qu'aux membres actifs : voir src/middleware.ts.
import { createServerClient, parseCookieHeader } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { AstroCookies } from 'astro';
import { COLONNES_MEMBRE, versMembre, type Membre } from '../droits';

const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const cle = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export const authConfiguree = Boolean(url && cle);

/** Adresse de la page de connexion : la seule page interne accessible sans être connecté. */
export const PAGE_CONNEXION = '/espace-interne';

/** Client Supabase qui lit et écrit la session dans les cookies de la requête. */
export function clientServeur(request: Request, cookies: AstroCookies): SupabaseClient {
  return createServerClient(url!, cle!, {
    cookieOptions: { secure: import.meta.env.PROD, sameSite: 'lax', path: '/' },
    cookies: {
      getAll: () => parseCookieHeader(request.headers.get('cookie') ?? '').map(({ name, value }) => ({ name, value: value ?? '' })),
      setAll: (liste) => {
        for (const { name, value, options } of liste) cookies.set(name, value, options);
      },
    },
  });
}

/** Le membre actif connecté, ou null. Vérifie le jeton auprès de Supabase (pas seulement le cookie). */
export async function membreConnecte(supabase: SupabaseClient): Promise<Membre | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const { data: membre } = await supabase.from('membres').select(COLONNES_MEMBRE).eq('user_id', data.user.id).eq('actif', true).maybeSingle();
  return membre ? versMembre(membre as unknown as Record<string, unknown>) : null;
}
