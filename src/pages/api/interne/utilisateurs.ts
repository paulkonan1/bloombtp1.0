import type { APIRoute } from 'astro';
import {
  ErreurUtilisateur,
  activerUtilisateur,
  creerRole,
  creerUtilisateur,
  droitsDuFormulaire,
  modifierRole,
  modifierUtilisateur,
  reinitialiserMotDePasse,
  supprimerRole,
  supprimerUtilisateur,
} from '../../../lib/serveur/utilisateurs';
import { verifierMotDePasse } from '../../../lib/droits';

// Le middleware a vérifié la connexion ; ici on exige en plus le droit « utilisateurs ».
// Astro refuse aussi les envois venant d'un autre site (vérification de l'origine).
export const prerender = false;

const repondre = (statut: number, corps: { ok: boolean; message?: string }) =>
  new Response(JSON.stringify(corps), {
    status: statut,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const texte = (v: FormDataEntryValue | null, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const brut = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v : '');
const UUID = /^[0-9a-f-]{36}$/;
const CLE_ROLE = /^[a-z0-9_]{2,40}$/;

const personnes = (n: number) => (n > 1 ? `${n} personnes` : `${n} personne`);

export const POST: APIRoute = async ({ request, locals }) => {
  const moi = locals.membre;
  if (!moi?.utilisateurs) return repondre(403, { ok: false, message: 'Vous n’avez pas le droit de gérer les utilisateurs.' });

  let f: FormData;
  try {
    f = await request.formData();
  } catch {
    return repondre(400, { ok: false, message: 'Envoi illisible.' });
  }
  const action = f.get('action');
  const cible = texte(f.get('user_id'), 36);
  const cleRole = texte(f.get('role'), 40);

  try {
    // ——— Rôles
    if (action === 'role_creer' || action === 'role_modifier') {
      const nom = texte(f.get('nom'), 60);
      if (nom.length < 2) return repondre(422, { ok: false, message: 'Donnez un nom au rôle (2 caractères au moins).' });
      if (action === 'role_creer') {
        await creerRole(nom, droitsDuFormulaire(f));
        return repondre(200, { ok: true, message: `Rôle « ${nom} » créé. Vous pouvez maintenant l’attribuer.` });
      }
      if (!CLE_ROLE.test(cleRole)) return repondre(400, { ok: false, message: 'Rôle non précisé.' });
      const n = await modifierRole(cleRole, moi.user_id, nom, droitsDuFormulaire(f));
      return repondre(200, { ok: true, message: `Rôle « ${nom} » enregistré${n ? ` : droits mis à jour pour ${personnes(n)}` : ''}.` });
    }
    if (action === 'role_supprimer') {
      if (!CLE_ROLE.test(cleRole)) return repondre(400, { ok: false, message: 'Rôle non précisé.' });
      const n = await supprimerRole(cleRole);
      return repondre(200, {
        ok: true,
        message: `Rôle supprimé.${n ? ` ${personnes(n)} ${n > 1 ? 'gardent' : 'garde'} les mêmes droits, en « droits personnalisés ».` : ''}`,
      });
    }

    // ——— Utilisateurs
    if (action === 'creer') {
      const nom = texte(f.get('nom'), 120);
      const email = texte(f.get('email'), 254).toLowerCase();
      const motDePasse = brut(f.get('mot_de_passe'));
      if (!nom) return repondre(422, { ok: false, message: 'Indiquez le nom de la personne.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return repondre(422, { ok: false, message: 'Adresse email invalide.' });
      const refus = verifierMotDePasse(motDePasse);
      if (refus) return repondre(422, { ok: false, message: refus });
      await creerUtilisateur(nom, email, motDePasse, cleRole, droitsDuFormulaire(f));
      return repondre(200, { ok: true, message: `Compte créé pour ${nom}. Transmettez-lui son mot de passe de vive voix ; il pourra le changer dans « Mon compte ».` });
    }

    if (!UUID.test(cible)) return repondre(400, { ok: false, message: 'Utilisateur non précisé.' });

    if (action === 'modifier') {
      const nom = texte(f.get('nom'), 120);
      if (!nom) return repondre(422, { ok: false, message: 'Indiquez le nom de la personne.' });
      await modifierUtilisateur(cible, moi.user_id, nom, cleRole, droitsDuFormulaire(f));
      return repondre(200, { ok: true, message: `Droits de ${nom} enregistrés. Ils s’appliquent dès sa prochaine page.` });
    }
    if (action === 'desactiver' || action === 'reactiver') {
      await activerUtilisateur(cible, moi.user_id, action === 'reactiver');
      return repondre(200, { ok: true, message: action === 'reactiver' ? 'Compte réactivé.' : 'Compte désactivé : cette personne ne peut plus se connecter.' });
    }
    if (action === 'supprimer') {
      await supprimerUtilisateur(cible, moi.user_id);
      return repondre(200, { ok: true, message: 'Compte supprimé.' });
    }
    if (action === 'reinitialiser') {
      const motDePasse = brut(f.get('mot_de_passe'));
      const refus = verifierMotDePasse(motDePasse);
      if (refus) return repondre(422, { ok: false, message: refus });
      await reinitialiserMotDePasse(cible, motDePasse);
      return repondre(200, { ok: true, message: 'Mot de passe réinitialisé. Transmettez-le de vive voix ; la personne pourra le changer dans « Mon compte ».' });
    }
    return repondre(400, { ok: false, message: 'Action inconnue.' });
  } catch (e) {
    if (e instanceof ErreurUtilisateur) return repondre(422, { ok: false, message: e.message });
    console.error('[utilisateurs]', e);
    return repondre(500, { ok: false, message: 'L’opération a échoué. Réessayez dans un instant.' });
  }
};

export const ALL: APIRoute = () => repondre(405, { ok: false, message: 'Méthode non autorisée.' });
