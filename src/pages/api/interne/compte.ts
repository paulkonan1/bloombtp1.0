import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';
import { verifierMotDePasse } from '../../../lib/droits';

// Chaque personne connectée change son propre mot de passe, après avoir confirmé l'actuel.
export const prerender = false;

const repondre = (statut: number, corps: { ok: boolean; message?: string }) =>
  new Response(JSON.stringify(corps), {
    status: statut,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

export const POST: APIRoute = async ({ request, locals }) => {
  const supabase = locals.supabase!;
  const { data: session } = await supabase.auth.getUser();
  const email = session.user?.email;
  if (!email) return repondre(401, { ok: false, message: 'Session expirée. Reconnectez-vous.' });

  const f = await request.formData().catch(() => null);
  const actuel = typeof f?.get('actuel') === 'string' ? String(f.get('actuel')) : '';
  const nouveau = typeof f?.get('nouveau') === 'string' ? String(f.get('nouveau')) : '';
  const confirmation = typeof f?.get('confirmation') === 'string' ? String(f.get('confirmation')) : '';

  const refus = verifierMotDePasse(nouveau);
  if (refus) return repondre(422, { ok: false, message: refus });
  if (nouveau !== confirmation) return repondre(422, { ok: false, message: 'Les deux saisies du nouveau mot de passe ne sont pas identiques.' });
  if (nouveau === actuel) return repondre(422, { ok: false, message: 'Le nouveau mot de passe doit être différent de l’actuel.' });

  // Vérifie le mot de passe actuel avec un client à part, sans toucher à la session en cours.
  const verif = createClient(import.meta.env.PUBLIC_SUPABASE_URL, import.meta.env.PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: mauvais } = await verif.auth.signInWithPassword({ email, password: actuel });
  if (mauvais) return repondre(422, { ok: false, message: 'Le mot de passe actuel est incorrect.' });
  await verif.auth.signOut({ scope: 'local' }).catch(() => undefined);

  const { error } = await supabase.auth.updateUser({ password: nouveau });
  if (error) {
    if (/password/i.test(error.message)) return repondre(422, { ok: false, message: 'Mot de passe refusé : choisissez-en un plus long ou plus varié.' });
    console.error('[compte]', error);
    return repondre(500, { ok: false, message: 'Le changement a échoué. Réessayez dans un instant.' });
  }
  return repondre(200, { ok: true, message: 'Votre mot de passe a été changé.' });
};

export const ALL: APIRoute = () => repondre(405, { ok: false, message: 'Méthode non autorisée.' });
