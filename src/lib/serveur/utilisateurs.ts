// Côté serveur uniquement : gestion des comptes et des rôles du système interne (création, droits,
// désactivation, suppression, mot de passe). Utilise la clé « service_role », qui contourne les règles RLS :
// ce fichier ne doit jamais être importé depuis un script de page. Chaque appel est précédé,
// dans /api/interne/utilisateurs, d'une vérification du droit « utilisateurs » de la personne connectée.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { DROITS, memesDroits, PERSONNALISE, type Droits, type RoleModele } from '../droits';

const lire = (cle: string) => process.env[cle] || (import.meta.env[cle] as string | undefined) || undefined;

export class ErreurUtilisateur extends Error {}

let instance: SupabaseClient | null = null;
function service(): SupabaseClient {
  const url = lire('PUBLIC_SUPABASE_URL');
  const cle = lire('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !cle) {
    throw new ErreurUtilisateur('La gestion des utilisateurs n’est pas configurée : ajoutez SUPABASE_SERVICE_ROLE_KEY sur le serveur.');
  }
  instance ??= createClient(url, cle, { auth: { persistSession: false, autoRefreshToken: false } });
  return instance;
}

export const gestionConfiguree = () => Boolean(lire('PUBLIC_SUPABASE_URL') && lire('SUPABASE_SERVICE_ROLE_KEY'));

const maintenant = () => new Date().toISOString();
const seulementDroits = (x: Droits): Droits => Object.fromEntries(DROITS.map((d) => [d, Boolean(x[d])])) as Droits;

// ——— Rôles ———————————————————————————————————————————————————————————————

export async function listerRoles(): Promise<RoleModele[]> {
  const { data, error } = await service().from('roles').select('*').order('systeme', { ascending: false }).order('created_at').order('nom');
  if (error) throw error;
  return data as RoleModele[];
}

async function lireRole(cle: string): Promise<RoleModele> {
  const { data, error } = await service().from('roles').select('*').eq('cle', cle).maybeSingle();
  if (error) throw error;
  if (!data) throw new ErreurUtilisateur('Rôle introuvable. Rechargez la page.');
  return data as RoleModele;
}

/** Clé technique tirée du nom : « Chef de chantier » → « chef_de_chantier ». */
function cleDe(nom: string): string {
  const base = nom
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 32);
  return base.length >= 2 ? base : `role_${Date.now().toString(36)}`;
}

export async function creerRole(nom: string, droits: Droits): Promise<void> {
  const { error } = await service().from('roles').insert({ cle: cleDe(nom), nom, systeme: false, ...seulementDroits(droits) });
  if (error) {
    if (error.code === '23505') throw new ErreurUtilisateur('Un rôle porte déjà ce nom.');
    throw error;
  }
}

/** Modifie un rôle et applique ses nouveaux droits à toutes les personnes qui l'ont. */
export async function modifierRole(cle: string, moi: string, nom: string, droits: Droits): Promise<number> {
  const role = await lireRole(cle);
  if (role.systeme) throw new ErreurUtilisateur('Les rôles de base ne se modifient pas. Créez plutôt un nouveau rôle.');
  const s = service();
  if (!droits.utilisateurs) {
    const { data: porteurs, error } = await s.from('membres').select('user_id').eq('role', cle);
    if (error) throw error;
    const ids = (porteurs ?? []).map((p) => p.user_id as string);
    if (ids.includes(moi)) throw new ErreurUtilisateur('Ce rôle est le vôtre : vous ne pouvez pas lui retirer la gestion des utilisateurs.');
    await garderUnGestionnaire(ids);
  }
  const { error } = await s.from('roles').update({ nom, ...seulementDroits(droits) }).eq('cle', cle);
  if (error) {
    if (error.code === '23505') throw new ErreurUtilisateur('Un rôle porte déjà ce nom.');
    throw error;
  }
  const { data, error: e2 } = await s.from('membres').update({ ...seulementDroits(droits), updated_at: maintenant() }).eq('role', cle).select('user_id');
  if (e2) throw e2;
  return data?.length ?? 0;
}

/** Supprime un rôle. Les personnes qui l'avaient gardent leurs droits, en « droits personnalisés ». */
export async function supprimerRole(cle: string): Promise<number> {
  const role = await lireRole(cle);
  if (role.systeme) throw new ErreurUtilisateur('Les rôles de base ne se suppriment pas.');
  const s = service();
  const { data, error } = await s.from('membres').update({ role: PERSONNALISE, updated_at: maintenant() }).eq('role', cle).select('user_id');
  if (error) throw error;
  const { error: e2 } = await s.from('roles').delete().eq('cle', cle);
  if (e2) throw e2;
  return data?.length ?? 0;
}

/** Le rôle choisi s'il correspond exactement aux cases cochées, sinon « personnalise ». */
async function roleFinal(cleChoisie: string, droits: Droits): Promise<string> {
  if (!cleChoisie || cleChoisie === PERSONNALISE) return PERSONNALISE;
  const role = await lireRole(cleChoisie);
  return memesDroits(role, droits) ? role.cle : PERSONNALISE;
}

// ——— Utilisateurs ————————————————————————————————————————————————————————

export interface Utilisateur extends Droits {
  user_id: string;
  nom: string;
  email: string;
  role: string;
  actif: boolean;
  derniere_connexion: string | null;
  created_at: string;
}

export async function listerUtilisateurs(): Promise<Utilisateur[]> {
  const s = service();
  const { data: membres, error } = await s.from('membres').select('*').order('nom');
  if (error) throw error;
  const { data: comptes, error: e2 } = await s.auth.admin.listUsers({ perPage: 1000 });
  if (e2) throw e2;
  const parId = new Map(comptes.users.map((u) => [u.id, u]));
  return (membres as (Utilisateur & { email: string | null })[]).map((m) => ({
    ...m,
    email: parId.get(m.user_id)?.email ?? m.email ?? '',
    derniere_connexion: parId.get(m.user_id)?.last_sign_in_at ?? null,
  }));
}

/** Refuse ce qui laisserait le système sans personne active capable de gérer les utilisateurs. */
async function garderUnGestionnaire(sauf: string[]): Promise<void> {
  let requete = service().from('membres').select('user_id', { count: 'exact', head: true }).eq('utilisateurs', true).eq('actif', true);
  if (sauf.length) requete = requete.not('user_id', 'in', `(${sauf.join(',')})`);
  const { count, error } = await requete;
  if (error) throw error;
  if (!count) throw new ErreurUtilisateur('Il doit toujours rester au moins une personne active qui gère les utilisateurs.');
}

export async function creerUtilisateur(nom: string, email: string, motDePasse: string, cleRole: string, droits: Droits): Promise<void> {
  const s = service();
  const role = await roleFinal(cleRole, droits);
  const { data, error } = await s.auth.admin.createUser({ email, password: motDePasse, email_confirm: true, user_metadata: { nom } });
  if (error) {
    if (/already|registered|exists/i.test(error.message)) throw new ErreurUtilisateur('Un compte existe déjà avec cette adresse email.');
    if (/password/i.test(error.message)) throw new ErreurUtilisateur('Mot de passe refusé : choisissez-en un plus long ou plus varié.');
    throw error;
  }
  const { error: e2 } = await s.from('membres').insert({ user_id: data.user.id, nom, email, role, actif: true, ...seulementDroits(droits) });
  if (e2) {
    await s.auth.admin.deleteUser(data.user.id).catch(() => undefined);
    throw e2;
  }
}

export async function modifierUtilisateur(cible: string, moi: string, nom: string, cleRole: string, droits: Droits): Promise<void> {
  if (cible === moi && !droits.utilisateurs) {
    throw new ErreurUtilisateur('Vous ne pouvez pas retirer votre propre droit de gérer les utilisateurs.');
  }
  if (!droits.utilisateurs) await garderUnGestionnaire([cible]);
  const role = await roleFinal(cleRole, droits);
  const { data, error } = await service()
    .from('membres')
    .update({ nom, role, ...seulementDroits(droits), updated_at: maintenant() })
    .eq('user_id', cible)
    .select('user_id');
  if (error) throw error;
  if (!data?.length) throw new ErreurUtilisateur('Utilisateur introuvable. Rechargez la page.');
}

/** Désactiver : la personne ne peut plus se connecter, mais son nom reste dans l'historique des bons. */
export async function activerUtilisateur(cible: string, moi: string, actif: boolean): Promise<void> {
  if (cible === moi && !actif) throw new ErreurUtilisateur('Vous ne pouvez pas désactiver votre propre compte.');
  if (!actif) await garderUnGestionnaire([cible]);
  const s = service();
  const { error } = await s.from('membres').update({ actif, updated_at: maintenant() }).eq('user_id', cible);
  if (error) throw error;
  // Bloque aussi la connexion elle-même, et coupe les sessions ouvertes à leur prochain renouvellement.
  const { error: e2 } = await s.auth.admin.updateUserById(cible, { ban_duration: actif ? 'none' : '876000h' });
  if (e2) throw e2;
}

export async function supprimerUtilisateur(cible: string, moi: string): Promise<void> {
  if (cible === moi) throw new ErreurUtilisateur('Vous ne pouvez pas supprimer votre propre compte.');
  await garderUnGestionnaire([cible]);
  const { error } = await service().auth.admin.deleteUser(cible);
  if (error) {
    // Les bons et les photos gardent leur auteur : une personne qui en a saisi ne peut pas disparaître.
    if (/foreign key|violates|referenced|Database error/i.test(error.message)) {
      throw new ErreurUtilisateur('Cette personne a saisi des bons ou ajouté des photos : désactivez-la plutôt, son nom doit rester dans l’historique.');
    }
    throw error;
  }
}

/** Réinitialise le mot de passe d'une personne (mot de passe oublié). */
export async function reinitialiserMotDePasse(cible: string, motDePasse: string): Promise<void> {
  const { error } = await service().auth.admin.updateUserById(cible, { password: motDePasse });
  if (error) {
    if (/password/i.test(error.message)) throw new ErreurUtilisateur('Mot de passe refusé : choisissez-en un plus long ou plus varié.');
    throw error;
  }
}

/** Lit les cases cochées d'un formulaire. */
export const droitsDuFormulaire = (f: FormData): Droits => Object.fromEntries(DROITS.map((d) => [d, f.get(d) === 'on'])) as Droits;
