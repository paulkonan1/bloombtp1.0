import type { APIRoute } from 'astro';
import { getActivites, getSite } from '../../data';
import { validerDemande } from '../../data/contact';
import type { DemandeContact, ResultatContact } from '../../data/types';
import { chargerConfig, debitDepasse, empreinteIp, enregistrer, envoyerEmails, noterEmail } from '../../lib/serveur/contact';

export const prerender = false;

const repondre = (statut: number, corps: ResultatContact) =>
  new Response(JSON.stringify(corps), {
    status: statut,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const INDISPONIBLE = 'Le formulaire est momentanément indisponible. Écrivez-nous par email en attendant.';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Texte nettoyé et borné, ou undefined. Tout ce qui n'est pas une chaîne est ignoré. */
function texte(v: unknown, max: number, multiligne = false): string | undefined {
  if (typeof v !== 'string') return undefined;
  // Les champs d'une seule ligne perdent leurs retours à la ligne : ils finissent dans des objets d'email.
  const propre = (multiligne ? v : v.replace(/\s+/g, ' ')).replace(/\u0000/g, '').trim();
  return propre ? propre.slice(0, max) : undefined;
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  // Une page d'un autre site ne doit pas pouvoir poster ici.
  const origine = request.headers.get('origin');
  if (origine) {
    let hote = '';
    try {
      hote = new URL(origine).host;
    } catch {
      // Origine illisible (« null », par exemple) : refusée comme une origine étrangère.
    }
    if (hote !== new URL(request.url).host) return repondre(403, { ok: false, message: 'Requête refusée.' });
  }
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
    return repondre(415, { ok: false, message: 'Format de requête non pris en charge.' });
  }
  const brut = await request.text();
  if (brut.length > 20_000) return repondre(413, { ok: false, message: 'Votre message est trop long.' });
  let recu: Record<string, unknown>;
  try {
    const analyse: unknown = JSON.parse(brut);
    if (!analyse || typeof analyse !== 'object' || Array.isArray(analyse)) throw new Error('forme');
    recu = analyse as Record<string, unknown>;
  } catch {
    return repondre(400, { ok: false, message: 'Requête illisible.' });
  }

  // Champ piège rempli : c'est un robot. On répond oui et on ne fait rien.
  if (texte(recu.siteWeb, 200)) return repondre(200, { ok: true });

  const demande: DemandeContact = {
    type: recu.type === 'question' ? 'question' : 'projet',
    prenom: texte(recu.prenom, 200) ?? '',
    nom: texte(recu.nom, 200) ?? '',
    email: (texte(recu.email, 400) ?? '').toLowerCase(),
    telephone: texte(recu.telephone, 60),
    societe: texte(recu.societe, 120),
    fonction: texte(recu.fonction, 120),
    activite: texte(recu.activite, 80),
    statut: texte(recu.statut, 80),
    message: texte(recu.message, 6000, true) ?? '',
    consentement: recu.consentement === true,
    origine: texte(recu.origine, 200),
    provenance: texte(recu.provenance, 120),
    cle: texte(recu.cle, 40) ?? '',
  };

  const erreurs = validerDemande(demande);
  const site = await getSite();
  const activites = await getActivites();
  if (demande.type === 'projet' && demande.activite && demande.activite !== 'autre' && !activites.some((a) => a.slug === demande.activite)) {
    erreurs.activite = 'Choisissez le type de travaux dans la liste.';
  }
  if (demande.type === 'question' && demande.statut && !site.statuts.includes(demande.statut)) {
    erreurs.statut = 'Choisissez votre situation dans la liste.';
  }
  if (demande.origine && !demande.origine.startsWith('/')) demande.origine = undefined;
  if (Object.keys(erreurs).length) return repondre(422, { ok: false, erreurs, message: 'Certains champs sont à corriger.' });
  if (!UUID.test(demande.cle)) return repondre(400, { ok: false, message: 'Rechargez la page puis renvoyez votre message.' });

  const charge = chargerConfig();
  if ('manquantes' in charge) {
    if (import.meta.env.DEV) {
      // En développement, sans clés : rien n'est enregistré ni envoyé. Le formulaire reste testable.
      console.warn(`[contact] Simulation : variables manquantes (${charge.manquantes.join(', ')}). Demande ${demande.type} non enregistrée.`);
      return repondre(200, { ok: true });
    }
    console.error(`[contact] Configuration incomplète : ${charge.manquantes.join(', ')}`);
    return repondre(503, { ok: false, message: INDISPONIBLE });
  }
  const { config } = charge;

  let id: string | null;
  try {
    const ipHash = empreinteIp(clientAddress, config.sel);
    if (await debitDepasse(config, ipHash)) {
      return repondre(429, { ok: false, message: 'Vous avez envoyé plusieurs messages coup sur coup. Réessayez dans une heure.' });
    }
    id = await enregistrer(config, demande, ipHash);
  } catch (e) {
    console.error('[contact] Enregistrement impossible :', e instanceof Error ? e.message : 'erreur inconnue');
    return repondre(503, { ok: false, message: INDISPONIBLE });
  }

  // Déjà enregistrée (double clic, nouvel essai) : rien à refaire.
  if (!id) return repondre(200, { ok: true });

  // La demande est en base : un email en échec ne la fait pas perdre, il est noté sur la ligne.
  const libelle = activites.find((a) => a.slug === demande.activite)?.nom ?? 'à préciser';
  let statut: 'envoye' | 'echec' = 'envoye';
  try {
    await envoyerEmails(config, demande, site, libelle, id);
  } catch (e) {
    statut = 'echec';
    console.error('[contact] Email non envoyé :', e instanceof Error ? e.message : 'erreur inconnue');
  }
  try {
    await noterEmail(config, id, statut);
  } catch (e) {
    console.error('[contact] Statut email non noté :', e instanceof Error ? e.message : 'erreur inconnue');
  }
  return repondre(200, { ok: true });
};

export const ALL: APIRoute = () => repondre(405, { ok: false, message: 'Méthode non autorisée.' });
