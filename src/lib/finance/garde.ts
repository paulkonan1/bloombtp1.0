// Porte d'entrée de l'administration : connexion, vérification de l'appartenance, déconnexion.
// Chaque page appelle ouvrir() puis ne s'affiche qu'une fois la personne reconnue comme membre.
import { configure, messageErreur, supabase, type Membre } from './client';
import type { Entreprise } from './pdf';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;

const LIBELLE_ROLE = { admin: 'Administrateur', comptable: 'Comptable', lecteur: 'Lecture seule' } as const;

function montrer(zone: 'config' | 'chargement' | 'connexion' | 'refus' | 'app') {
  for (const z of ['config', 'chargement', 'connexion', 'refus', 'app']) $(`[data-zone="${z}"]`).hidden = z !== zone;
}

export const entreprise = (): Entreprise => JSON.parse(document.body.dataset.entreprise!) as Entreprise;

async function membreConnecte(): Promise<Membre | null> {
  const { data: session } = await supabase().auth.getSession();
  const uid = session.session?.user.id;
  if (!uid) return null;
  const { data, error } = await supabase().from('membres').select('user_id, nom, role').eq('user_id', uid).eq('actif', true).maybeSingle();
  if (error) throw error;
  return (data as Membre | null) ?? null;
}

async function deconnecter() {
  await supabase().auth.signOut().catch(() => undefined);
  location.reload();
}

/** Résout avec le membre connecté, une fois l'application affichée. */
export async function ouvrir(): Promise<Membre> {
  if (!configure) {
    montrer('config');
    return new Promise(() => undefined);
  }
  document.querySelectorAll<HTMLButtonElement>('[data-deconnexion]').forEach((b) => b.addEventListener('click', deconnecter));

  const formulaire = $<HTMLFormElement>('[data-form-connexion]');
  const erreur = $('[data-erreur-connexion]');

  for (;;) {
    let membre: Membre | null = null;
    let session = false;
    try {
      session = Boolean((await supabase().auth.getSession()).data.session);
      membre = session ? await membreConnecte() : null;
    } catch (e) {
      erreur.textContent = messageErreur(e);
      erreur.hidden = false;
      session = false;
    }

    if (membre) {
      $('[data-utilisateur]').textContent = `${membre.nom} · ${LIBELLE_ROLE[membre.role]}`;
      $('[data-compte]').hidden = false;
      document.body.dataset.role = membre.role;
      montrer('app');
      supabase().auth.onAuthStateChange((evenement) => {
        if (evenement === 'SIGNED_OUT') location.reload();
      });
      return membre;
    }

    if (session) {
      montrer('refus');
      return new Promise(() => undefined);
    }

    montrer('connexion');
    $<HTMLInputElement>('#connexion-email').focus();
    await new Promise<void>((suite) => {
      const envoyer = async (e: SubmitEvent) => {
        e.preventDefault();
        const bouton = formulaire.querySelector<HTMLButtonElement>('button[type="submit"]')!;
        const donnees = new FormData(formulaire);
        bouton.disabled = true;
        bouton.setAttribute('aria-busy', 'true');
        erreur.hidden = true;
        const { error } = await supabase()
          .auth.signInWithPassword({ email: String(donnees.get('email')).trim(), password: String(donnees.get('mot_de_passe')) })
          .catch((x: unknown) => ({ error: x }));
        bouton.disabled = false;
        bouton.removeAttribute('aria-busy');
        if (error) {
          erreur.textContent = messageErreur(error);
          erreur.hidden = false;
          return;
        }
        formulaire.removeEventListener('submit', envoyer);
        formulaire.reset();
        montrer('chargement');
        suite();
      };
      formulaire.addEventListener('submit', envoyer);
    });
  }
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
