// Droits d'utilisation du système interne. Mêmes noms que les colonnes des tables « membres » et « roles »
// (supabase/migrations/0004_droits.sql, 0005_roles.sql et 0006_messages.sql). Partagé par le serveur et le navigateur.

export const DROITS = ['compta_voir', 'compta_saisir', 'compta_annuler', 'compta_supprimer', 'photos', 'messages', 'utilisateurs'] as const;
export type Droit = (typeof DROITS)[number];
export type Droits = Record<Droit, boolean>;

export const LIBELLE_DROIT: Record<Droit, string> = {
  compta_voir: 'Voir la comptabilité et exporter en PDF',
  compta_saisir: 'Créer et modifier des bons',
  compta_annuler: 'Annuler des bons',
  compta_supprimer: 'Supprimer définitivement des bons',
  photos: 'Gérer les photos du site',
  messages: 'Lire les messages des clients',
  utilisateurs: 'Gérer les utilisateurs, les rôles et les droits',
};

/** Rôle d'une personne dont les cases ont été ajustées à la main. */
export const PERSONNALISE = 'personnalise';

export interface RoleModele extends Droits {
  cle: string;
  nom: string;
  /** Rôle de base : ni modifiable ni supprimable. */
  systeme: boolean;
}

export const memesDroits = (a: Droits, b: Droits) => DROITS.every((d) => a[d] === b[d]);

export interface Membre extends Droits {
  user_id: string;
  nom: string;
  /** Clé du rôle (table « roles »). */
  role: string;
  /** Nom lisible du rôle. */
  role_nom: string;
}

/** Colonnes à lire pour connaître une personne, son rôle et ses droits. */
export const COLONNES_MEMBRE = `user_id, nom, role, infos_role:roles(nom), ${DROITS.join(', ')}`;

/** Met en forme une ligne lue avec COLONNES_MEMBRE. */
export function versMembre(ligne: Record<string, unknown>): Membre {
  const { infos_role, ...reste } = ligne as { infos_role?: { nom: string } | null } & Omit<Membre, 'role_nom'>;
  return { ...reste, role_nom: infos_role?.nom ?? 'Droits personnalisés' };
}

/** Règle commune des mots de passe. Renvoie le motif du refus, ou null. */
export function verifierMotDePasse(m: string): string | null {
  if (m.length < 10) return 'Le mot de passe doit faire au moins 10 caractères.';
  if (m.length > 72) return 'Le mot de passe est trop long (72 caractères au plus).';
  return null;
}
