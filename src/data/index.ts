// Couche de données. Aujourd'hui : fichiers locaux. Demain (replica-backend) : même signatures,
// autre source. Les écrans n'importent que ce fichier.
import { activites as activitesBrutes, produits as produitsBruts } from './activites';
import { actualites as actualitesBrutes, jalons, pages as pagesBrutes } from './editorial';
import manifeste from './photos.json';
import { realisations as realisationsBrutes } from './realisations';
import { site } from './site';
import type {
  Activite, Actualite, Jalon, PageEditoriale, Photo, Produit, Realisation, Rubrique, Site,
} from './types';

export type * from './types';

// --- Photos ---------------------------------------------------------------
// photos.json est écrit par la page d'administration (/admin/photos). Chaque clé désigne un emplacement
// du site ; la valeur est une photo, ou une liste de photos pour une galerie.
const photos = manifeste as Record<string, Photo | Photo[]>;

export function getPhoto(cle: string): Photo | undefined {
  const p = photos[cle];
  return p && !Array.isArray(p) ? p : undefined;
}

export function getGalerie(cle: string): Photo[] {
  const p = photos[cle];
  return Array.isArray(p) ? p : [];
}

const activites: Activite[] = activitesBrutes.map((a) => ({ ...a, photo: getPhoto(`activite:${a.slug}`) ?? a.photo }));
const produits: Produit[] = produitsBruts.map((p) => ({ ...p, photo: getPhoto(`produit:${p.slug}`) ?? p.photo }));
const realisations: Realisation[] = realisationsBrutes.map((r) => ({
  ...r,
  couverture: getPhoto(`realisation:${r.slug}:couverture`) ?? r.couverture,
  sections: r.sections.map((s, i) => ({ ...s, photo: getPhoto(`realisation:${r.slug}:section-${i + 1}`) ?? s.photo })),
  galerie: [...r.galerie, ...getGalerie(`realisation:${r.slug}:galerie`)],
}));
const actualites: Actualite[] = actualitesBrutes.map((a) => ({ ...a, photo: getPhoto(`actualite:${a.slug}`) ?? a.photo }));
const pages: PageEditoriale[] = pagesBrutes.map((p) => ({
  ...p,
  blocs: p.blocs.map((b, i) => (b.type === 'texte' ? { ...b, photo: getPhoto(`page:${p.slug}:bloc-${i + 1}`) ?? b.photo } : b)),
}));

export interface Emplacement {
  cle: string;
  libelle: string;
  /** Adresse de la page publique où la photo apparaît. */
  page: string;
  multiple: boolean;
}

/** Tous les emplacements photo du site, groupés pour la page d'administration. */
export function getEmplacements(): { titre: string; items: Emplacement[] }[] {
  const un = (cle: string, libelle: string, page: string): Emplacement => ({ cle, libelle, page, multiple: false });
  const sansMarques = (t: string) => t.replace(/\*\*/g, '');
  return [
    {
      titre: 'Accueil',
      items: [
        un('accueil:fond', 'Grande photo de fond, en haut de page', '/'),
        un('accueil:difference-1', 'Bloc « Nos propres équipes »', '/'),
        un('accueil:difference-2', 'Bloc « Un interlocuteur »', '/'),
        un('accueil:difference-3', 'Bloc « Des chantiers sûrs et propres »', '/'),
      ],
    },
    {
      titre: 'Activités et ouvrages',
      items: [
        ...activites.map((a) => un(`activite:${a.slug}`, `Activité : ${a.nom}`, cheminActivite(a))),
        ...produits.map((p) => un(`produit:${p.slug}`, `Ouvrage : ${p.nom}`, cheminProduit(p))),
      ],
    },
    ...realisations.map((r) => ({
      titre: `Chantier : ${r.nom}`,
      items: [
        un(`realisation:${r.slug}:couverture`, 'Photo principale (carte, bandeau et premier bloc)', cheminRealisation(r)),
        ...r.sections.slice(1).map((s, i) => un(`realisation:${r.slug}:section-${i + 2}`, `Bloc « ${sansMarques(s.titre)} »`, cheminRealisation(r))),
        { cle: `realisation:${r.slug}:galerie`, libelle: 'Galerie (plusieurs photos)', page: cheminRealisation(r), multiple: true },
      ],
    })),
    {
      titre: 'Actualités',
      items: actualites.map((a) => un(`actualite:${a.slug}`, a.titre, `/actualites/${a.slug}`)),
    },
    {
      titre: 'Pages entreprise et engagements',
      items: pages
        .filter((p) => p.rubrique !== 'legal')
        .flatMap((p) =>
          p.blocs.flatMap((b, i) => (b.type === 'texte' ? [un(`page:${p.slug}:bloc-${i + 1}`, `${p.titre} : « ${sansMarques(b.titre)} »`, cheminPage(p))] : [])),
        ),
    },
  ];
}

export async function getSite(): Promise<Site> {
  return site;
}

export async function getActivites(): Promise<Activite[]> {
  return activites;
}

export async function getActivite(slug: string): Promise<Activite | undefined> {
  return activites.find((a) => a.slug === slug);
}

export async function getProduits(filtre: { activite?: string; vedette?: boolean } = {}): Promise<Produit[]> {
  return produits.filter(
    (p) => (!filtre.activite || p.activite === filtre.activite) && (!filtre.vedette || p.vedette),
  );
}

export async function getProduit(slug: string): Promise<Produit | undefined> {
  return produits.find((p) => p.slug === slug);
}

export async function getRealisations(filtre: { produit?: string; activite?: string; sauf?: string } = {}): Promise<Realisation[]> {
  const slugsActivite = filtre.activite
    ? produits.filter((p) => p.activite === filtre.activite).map((p) => p.slug)
    : null;
  return realisations
    .filter(
      (r) =>
        (!filtre.produit || r.produit === filtre.produit) &&
        (!slugsActivite || slugsActivite.includes(r.produit)) &&
        r.slug !== filtre.sauf,
    )
    .sort((a, b) => b.livraison.localeCompare(a.livraison));
}

export async function getRealisation(slug: string): Promise<Realisation | undefined> {
  return realisations.find((r) => r.slug === slug);
}

export async function getActualites(): Promise<Actualite[]> {
  return [...actualites].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getActualite(slug: string): Promise<Actualite | undefined> {
  return actualites.find((a) => a.slug === slug);
}

export async function getPages(rubrique: Rubrique): Promise<PageEditoriale[]> {
  return pages.filter((p) => p.rubrique === rubrique);
}

export async function getJalons(): Promise<Jalon[]> {
  return jalons;
}

// Adresses
export function cheminActivite(a: Activite | string): string {
  return `/activites/${typeof a === 'string' ? a : a.slug}`;
}

export function cheminProduit(p: Produit): string {
  return `/activites/${p.activite}/${p.slug}`;
}

export function cheminRealisation(r: Realisation): string {
  const p = produits.find((x) => x.slug === r.produit);
  if (!p) throw new Error(`Réalisation « ${r.slug} » : produit « ${r.produit} » introuvable`);
  return `${cheminProduit(p)}/${r.slug}`;
}

export function cheminPage(p: PageEditoriale): string {
  if (p.rubrique === 'entreprise') return `/entreprise/${p.slug}`;
  if (p.rubrique === 'engagement') return `/engagements/${p.slug}`;
  return `/${p.slug}`;
}

// Intégrité : ce que des clés étrangères garantiraient en base. Fait échouer la construction.
for (const p of produits) {
  if (!activites.some((a) => a.slug === p.activite)) {
    throw new Error(`Produit « ${p.slug} » : activité « ${p.activite} » introuvable`);
  }
}
for (const r of realisations) cheminRealisation(r);

export { envoyerDemande, validerDemande } from './contact';
