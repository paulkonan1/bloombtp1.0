// Pages internes, côté navigateur. Le serveur a déjà vérifié que la personne est membre (src/middleware.ts) :
// on lit simplement qui elle est, et on renvoie vers la connexion si la session a expiré entre-temps.
import { supabase, type Membre } from './client';
import type { Entreprise } from './pdf';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;

export const entreprise = (): Entreprise => JSON.parse(document.body.dataset.entreprise!) as Entreprise;

/** Le membre connecté, tel que le serveur l'a reconnu. */
export async function ouvrir(): Promise<Membre> {
  supabase().auth.onAuthStateChange((evenement) => {
    if (evenement === 'SIGNED_OUT') location.assign('/espace-interne');
  });
  return JSON.parse(document.body.dataset.membre!) as Membre;
}

/** Message d'état en haut de page (succès ou erreur), annoncé aux lecteurs d'écran. */
export function annoncer(texte: string, erreur = false, action?: { libelle: string; faire: () => void }) {
  const etat = $('[data-etat]');
  etat.replaceChildren(document.createTextNode(texte));
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--contour btn--sm';
    b.textContent = action.libelle;
    b.addEventListener('click', action.faire);
    etat.append(' ', b);
  }
  etat.toggleAttribute('data-erreur', erreur);
  etat.hidden = false;
}
