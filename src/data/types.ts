export interface Photo {
  /** Adresse de la photo (stockage Supabase, ou chemin sous /public). Vraies photographies uniquement. */
  src: string;
  alt: string;
}

export interface Chiffre {
  valeur: string;
  unite: string;
}

export interface Etape {
  titre: string;
  accroche: string;
  texte: string;
}

export interface Activite {
  slug: string;
  nom: string;
  resume: string;
  titre: string;
  texte: string[];
  photo?: Photo;
}

export interface Produit {
  slug: string;
  activite: string;
  nom: string;
  resume: string;
  titre: string;
  texte: string[];
  expertises: Etape[];
  vedette?: boolean;
  photo?: Photo;
}

export interface Section {
  titre: string;
  texte: string[];
  photo?: Photo;
}

export interface Realisation {
  slug: string;
  produit: string;
  nom: string;
  ville: string;
  region: string;
  maitreOuvrage: string;
  maitreOeuvre: string;
  /** AAAA-MM */
  livraison: string;
  resume: string;
  sections: Section[];
  chiffres: Chiffre[];
  galerie: Photo[];
  couverture?: Photo;
}

export type CategorieActualite = 'actualite' | 'communique';

export interface Actualite {
  slug: string;
  titre: string;
  /** AAAA-MM-JJ */
  date: string;
  auteur: string;
  categorie: CategorieActualite;
  chapo: string;
  corps: string[];
  aLaUne?: boolean;
  photo?: Photo;
}

export type Bloc =
  | { type: 'texte'; titre: string; texte: string[]; photo?: Photo }
  | { type: 'chiffres'; titre: string; items: Chiffre[] }
  | { type: 'cartes'; titre: string; items: { titre: string; texte: string }[] }
  | { type: 'onglets'; titre: string; items: Etape[] };

export type Rubrique = 'entreprise' | 'engagement' | 'legal';

export interface PageEditoriale {
  slug: string;
  rubrique: Rubrique;
  titre: string;
  resume: string;
  blocs: Bloc[];
}

export interface Jalon {
  annee: string;
  periode: string;
  titre: string;
  texte: string;
}

export interface Zone {
  nom: string;
  texte: string;
}

export interface Site {
  nom: string;
  slogan: string;
  /** Vrai tant que les textes, chiffres et projets sont des exemples à remplacer : le site reste alors hors de Google (noindex). */
  contenuExemple: boolean;
  promesse: string[];
  description: string;
  email: string;
  /** Numéros au format international, avec espaces pour la lecture. */
  telephones: string[];
  adresse: string[];
  reseaux: { nom: string; url: string }[];
  chiffres: Chiffre[];
  zones: Zone[];
  statuts: string[];
}

export interface DemandeContact {
  type: 'projet' | 'question';
  prenom: string;
  nom: string;
  email: string;
  telephone?: string;
  societe?: string;
  fonction?: string;
  activite?: string;
  statut?: string;
  message: string;
  consentement: boolean;
  origine?: string;
  /** Comment le visiteur est arrivé sur le site : Google, Facebook, accès direct… */
  provenance?: string;
  /** Champ piège : doit rester vide. */
  siteWeb?: string;
  cle: string;
}

export type ResultatContact =
  | { ok: true }
  | { ok: false; erreurs?: Partial<Record<keyof DemandeContact, string>>; message?: string };
