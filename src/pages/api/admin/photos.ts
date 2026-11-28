import type { APIRoute } from 'astro';
import { getEmplacements } from '../../../data';
import { ErreurPhoto, POIDS_MAX, ajouter, decrire, retirer } from '../../../lib/serveur/photos';

export const prerender = false;

const repondre = (statut: number, corps: { ok: boolean; message?: string }) =>
  new Response(JSON.stringify(corps), {
    status: statut,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

/**
 * L'administration n'existe que sur l'ordinateur du propriétaire, avec « npm run dev ».
 * En ligne, cette route répond 404 : elle n'a pas de connexion par mot de passe et ne doit pas être exposée.
 */
function refus(request: Request): Response | null {
  if (!import.meta.env.DEV) return repondre(404, { ok: false, message: 'Introuvable.' });
  const hote = new URL(request.url).hostname;
  if (hote !== 'localhost' && hote !== '127.0.0.1') return repondre(403, { ok: false, message: 'Accès réservé à cet ordinateur.' });
  const origine = request.headers.get('origin');
  if (origine) {
    let h = '';
    try {
      h = new URL(origine).host;
    } catch {
      // Origine illisible : refusée.
    }
    if (h !== new URL(request.url).host) return repondre(403, { ok: false, message: 'Requête refusée.' });
  }
  return null;
}

const emplacement = (cle: string) => getEmplacements().flatMap((g) => g.items).find((e) => e.cle === cle);
const description = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 200) : '');

export const POST: APIRoute = async ({ request }) => {
  const non = refus(request);
  if (non) return non;

  let champs: FormData;
  try {
    champs = await request.formData();
  } catch {
    return repondre(400, { ok: false, message: 'Envoi illisible.' });
  }
  const action = champs.get('action');
  const cle = champs.get('emplacement');
  const cible = typeof cle === 'string' ? emplacement(cle) : undefined;
  if (!cible) return repondre(400, { ok: false, message: 'Emplacement inconnu. Rechargez la page.' });
  const src = champs.get('src');

  try {
    if (action === 'retirer') {
      if (typeof src !== 'string') return repondre(400, { ok: false, message: 'Photo non précisée.' });
      await retirer(cible.cle, src);
      return repondre(200, { ok: true, message: 'Photo retirée.' });
    }

    const alt = description(champs.get('alt'));
    if (alt.length < 5) {
      return repondre(422, { ok: false, message: 'Décrivez la photo en quelques mots (ce qu’on y voit). Cette description est lue aux personnes malvoyantes.' });
    }

    if (action === 'decrire') {
      if (typeof src !== 'string') return repondre(400, { ok: false, message: 'Photo non précisée.' });
      await decrire(cible.cle, src, alt);
      return repondre(200, { ok: true, message: 'Description enregistrée.' });
    }

    const fichier = champs.get('fichier');
    if (!(fichier instanceof File) || fichier.size === 0) return repondre(422, { ok: false, message: 'Choisissez une photo.' });
    if (fichier.size > POIDS_MAX) return repondre(413, { ok: false, message: 'Cette photo dépasse 25 Mo.' });
    await ajouter(cible.cle, cible.multiple, Buffer.from(await fichier.arrayBuffer()), alt);
    return repondre(200, { ok: true, message: 'Photo enregistrée.' });
  } catch (e) {
    if (e instanceof ErreurPhoto) return repondre(422, { ok: false, message: e.message });
    console.error('[admin photos]', e);
    return repondre(500, { ok: false, message: 'L’enregistrement a échoué. Regardez le terminal pour le détail.' });
  }
};

export const ALL: APIRoute = ({ request }) => refus(request) ?? repondre(405, { ok: false, message: 'Méthode non autorisée.' });
