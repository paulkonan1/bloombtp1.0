import type { APIRoute } from 'astro';

// Suivi des messages des clients : marquer traité, rouvrir, supprimer.
// Le middleware a vérifié la connexion ; le droit « messages » est vérifié ici et par la base (RLS).
export const prerender = false;

const repondre = (statut: number, corps: { ok: boolean; message?: string }) =>
  new Response(JSON.stringify(corps), {
    status: statut,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const UUID = /^[0-9a-f-]{36}$/;

export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.membre?.messages) return repondre(403, { ok: false, message: 'Vous n’avez pas le droit de gérer les messages.' });
  const supabase = locals.supabase!;
  const f = await request.formData().catch(() => null);
  const id = typeof f?.get('id') === 'string' ? String(f.get('id')) : '';
  const action = f?.get('action');
  if (!UUID.test(id)) return repondre(400, { ok: false, message: 'Message non précisé.' });

  const maintenant = new Date().toISOString();
  if (action === 'traiter' || action === 'rouvrir') {
    const { data, error } = await supabase
      .from('contact_requests')
      .update({ handled_at: action === 'traiter' ? maintenant : null, updated_at: maintenant })
      .eq('id', id)
      .select('id');
    if (error || !data?.length) return repondre(500, { ok: false, message: 'Le message n’a pas pu être mis à jour.' });
    return repondre(200, { ok: true, message: action === 'traiter' ? 'Message marqué comme traité.' : 'Message remis à traiter.' });
  }
  if (action === 'supprimer') {
    const { data, error } = await supabase.from('contact_requests').delete().eq('id', id).select('id');
    if (error || !data?.length) return repondre(500, { ok: false, message: 'Le message n’a pas pu être supprimé.' });
    return repondre(200, { ok: true, message: 'Message supprimé.' });
  }
  return repondre(400, { ok: false, message: 'Action inconnue.' });
};

export const ALL: APIRoute = () => repondre(405, { ok: false, message: 'Méthode non autorisée.' });
