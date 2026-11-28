// Couche de données. Aujourd'hui : fichiers locaux. Demain (replica-backend) : même signatures,
// autre source. Les écrans n'importent que ce fichier.
import { activites, produits } from './activites';
import { actualites, jalons, pages } from './editorial';
import { realisations } from './realisations';
import { site } from './site';
import type {
  Activite, Actualite, Jalon, PageEditoriale, Produit, Realisation, Rubrique, Site,
} from './types';

export type * from './types';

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
