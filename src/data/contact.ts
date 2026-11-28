// Validation et envoi des demandes de contact. Importé par le navigateur : ne rien importer d'autre ici.
import type { DemandeContact, ResultatContact } from './types';

// Validation partagée par le navigateur et, plus tard, par la fonction serveur.
export function validerDemande(d: DemandeContact): Partial<Record<keyof DemandeContact, string>> {
  const e: Partial<Record<keyof DemandeContact, string>> = {};
  if (!d.prenom.trim()) e.prenom = 'Indiquez votre prénom.';
  if (!d.nom.trim()) e.nom = 'Indiquez votre nom.';
  if (!d.email.trim()) e.email = 'Indiquez votre adresse email.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = 'Cette adresse email semble incomplète.';
  if (d.telephone && !/^[+\d][\d\s().-]{5,}$/.test(d.telephone.trim())) e.telephone = 'Ce numéro semble incomplet.';
  if (d.type === 'projet' && !d.activite) e.activite = 'Choisissez le type de travaux.';
  if (d.type === 'question' && !d.statut) e.statut = 'Dites-nous qui vous êtes.';
  if (!d.message.trim()) e.message = 'Décrivez votre demande en quelques lignes.';
  else if (d.message.length > 5000) e.message = 'Votre message dépasse 5 000 caractères.';
  if (!d.consentement) e.consentement = 'Votre accord est nécessaire pour que nous puissions vous répondre.';
  return e;
}

const clesEnvoyees = new Set<string>();

/**
 * Envoi d'une demande. Version factice : rien ne quitte le navigateur.
 * replica-backend la remplacera par un POST /api/contact, sans changer la signature.
 */
export async function envoyerDemande(d: DemandeContact): Promise<ResultatContact> {
  const erreurs = validerDemande(d);
  if (Object.keys(erreurs).length) return { ok: false, erreurs };
  if (d.siteWeb) return { ok: true }; // robot : on répond oui et on n'enregistre rien
  await new Promise((r) => setTimeout(r, 700));
  if (d.message.trim().toLowerCase() === 'test-echec') {
    return { ok: false, message: 'L’envoi a échoué. Réessayez dans un instant ou écrivez-nous par email.' };
  }
  clesEnvoyees.add(d.cle); // un second envoi avec la même clé ne crée rien de plus
  return { ok: true };
}
