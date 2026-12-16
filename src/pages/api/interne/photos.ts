import type { APIRoute } from 'astro';
import { getEmplacements } from '../../../data';
import { ErreurPhoto, POIDS_MAX, ajouter, decrire, republier, retirer } from '../../../lib/serveur/photos';

// Le middleware a vérifié la connexion ; ici on exige en plus le droit « photos ».
// Astro refuse aussi les envois venant d'un autre site (vérification de l'origine).
export const prerender = false;

const repondre = (statut: number, corps: { ok: boolean; message?: string }) =>
  new Response(JSON.stringify(corps), {
    status: statut,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const emplacement = (cle: string) => getEmplacements().flatMap((g) => g.items).find((e) => e.cle === cle);
const description = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 200) : '');

const SUITE = {
  lancee: 'Le site se met à jour : la modification sera visible en ligne dans 2 à 3 minutes.',
  manuelle: 'La modification sera visible en ligne à la prochaine mise en ligne du site.',
  echec: 'La mise à jour automatique du site n’a pas démarré : relancez un déploiement sur Netlify (Deploys > Trigger deploy).',
};

export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.membre?.photos) return repondre(403, { ok: false, message: 'Vous n’avez pas le droit de gérer les photos du site.' });
  const supabase = locals.supabase!;

  let champs: FormData;
  try {
    champs = await request.formData();
  } catch {
    return repondre(400, { ok: false, message: 'Envoi illisible ou trop lourd.' });
  }
  const action = champs.get('action');
  const id = champs.get('id');

  try {
    if (action === 'retirer' || action === 'decrire') {
      if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/.test(id)) return repondre(400, { ok: false, message: 'Photo non précisée.' });
      if (action === 'retirer') {
        await retirer(supabase, id);
        return repondre(200, { ok: true, message: `Photo retirée. ${SUITE[await republier()]}` });
      }
      const alt = description(champs.get('alt'));
      if (alt.length < 5) return repondre(422, { ok: false, message: 'Décrivez la photo en quelques mots (ce qu’on y voit). Cette description est lue aux personnes malvoyantes.' });
      await decrire(supabase, id, alt);
      return repondre(200, { ok: true, message: `Description enregistrée. ${SUITE[await republier()]}` });
    }

    const cle = champs.get('emplacement');
    const cible = typeof cle === 'string' ? emplacement(cle) : undefined;
    if (!cible) return repondre(400, { ok: false, message: 'Emplacement inconnu. Rechargez la page.' });
    const alt = description(champs.get('alt'));
    if (alt.length < 5) return repondre(422, { ok: false, message: 'Décrivez la photo en quelques mots (ce qu’on y voit). Cette description est lue aux personnes malvoyantes.' });
    const fichier = champs.get('fichier');
    if (!(fichier instanceof File) || fichier.size === 0) return repondre(422, { ok: false, message: 'Choisissez une photo.' });
    if (fichier.size > POIDS_MAX) return repondre(413, { ok: false, message: 'Cette photo est trop lourde, même réduite. Essayez une autre photo.' });
    await ajouter(supabase, cible.cle, cible.multiple, Buffer.from(await fichier.arrayBuffer()), alt);
    return repondre(200, { ok: true, message: `Photo enregistrée. ${SUITE[await republier()]}` });
  } catch (e) {
    if (e instanceof ErreurPhoto) return repondre(422, { ok: false, message: e.message });
    console.error('[admin photos]', e);
    return repondre(500, { ok: false, message: 'L’enregistrement a échoué. Réessayez dans un instant.' });
  }
};

export const ALL: APIRoute = () => repondre(405, { ok: false, message: 'Méthode non autorisée.' });
