// Validation et envoi des demandes de contact. Importé par le navigateur et par la fonction serveur :
// ne rien importer d'autre ici que des types.
import type { DemandeContact, ResultatContact } from './types';

/** Mêmes règles des deux côtés : le navigateur pour aider, le serveur pour décider. */
export function validerDemande(d: DemandeContact): Partial<Record<keyof DemandeContact, string>> {
  const e: Partial<Record<keyof DemandeContact, string>> = {};
  if (!d.prenom.trim()) e.prenom = 'Indiquez votre prénom.';
  else if (d.prenom.length > 80) e.prenom = 'Ce prénom est trop long.';
  if (!d.nom.trim()) e.nom = 'Indiquez votre nom.';
  else if (d.nom.length > 80) e.nom = 'Ce nom est trop long.';
  if (!d.email.trim()) e.email = 'Indiquez votre adresse email.';
  else if (d.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) {
    e.email = 'Cette adresse email semble incomplète.';
  }
  if (d.telephone && !/^[+\d][\d\s().-]{5,29}$/.test(d.telephone.trim())) e.telephone = 'Ce numéro semble incomplet.';
  if (d.type === 'projet' && !d.activite) e.activite = 'Choisissez le type de travaux.';
  if (d.type === 'question' && !d.statut) e.statut = 'Dites-nous qui vous êtes.';
  if (!d.message.trim()) e.message = 'Décrivez votre demande en quelques lignes.';
  else if (d.message.length > 5000) e.message = 'Votre message dépasse 5 000 caractères.';
  if (!d.consentement) e.consentement = 'Votre accord est nécessaire pour que nous puissions vous répondre.';
  return e;
}

const ECHEC = 'L’envoi a échoué. Réessayez dans un instant ou écrivez-nous par email.';

/** Envoie la demande à la fonction serveur. */
export async function envoyerDemande(d: DemandeContact): Promise<ResultatContact> {
  const erreurs = validerDemande(d);
  if (Object.keys(erreurs).length) return { ok: false, erreurs };

  const reponse = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(d),
  });
  let corps: ResultatContact | null = null;
  try {
    corps = (await reponse.json()) as ResultatContact;
  } catch {
    // Réponse illisible : traitée comme un échec ci-dessous.
  }
  if (reponse.ok && corps?.ok) return { ok: true };
  if (corps && !corps.ok) return { ok: false, erreurs: corps.erreurs, message: corps.message ?? ECHEC };
  return { ok: false, message: ECHEC };
}
