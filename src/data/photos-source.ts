// Source des photos du site, lue à la construction.
// Avec Supabase configuré : la table photos_site (gérée en ligne depuis /admin/photos).
// Sans Supabase : le fichier photos.json (vide par défaut).
import manifesteLocal from './photos.json';
import type { Photo } from './types';

export type ManifestePhotos = Record<string, Photo | Photo[]>;

export async function chargerPhotos(): Promise<ManifestePhotos> {
  const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
  const cle = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;
  if (!url || !cle) return manifesteLocal as ManifestePhotos;

  const adresse = `${url.replace(/\/$/, '')}/rest/v1/photos_site?select=emplacement,src,alt&order=emplacement.asc,ordre.asc,created_at.asc`;
  let reponse: Response;
  try {
    reponse = await fetch(adresse, { headers: { apikey: cle } });
  } catch (e) {
    // En développement, une base injoignable ne doit pas empêcher de travailler.
    if (import.meta.env.DEV) {
      console.warn('[photos] Supabase injoignable, photos locales utilisées :', (e as Error).message);
      return manifesteLocal as ManifestePhotos;
    }
    throw e;
  }
  if (reponse.status === 404) {
    console.warn('[photos] table photos_site absente : appliquez supabase/migrations/0003_photos_site.sql. Photos locales utilisées.');
    return manifesteLocal as ManifestePhotos;
  }
  // Mieux vaut une construction en échec qu'un site publié sans ses photos.
  if (!reponse.ok) throw new Error(`Lecture des photos dans Supabase : statut ${reponse.status}`);

  const lignes = (await reponse.json()) as { emplacement: string; src: string; alt: string }[];
  const manifeste: ManifestePhotos = {};
  for (const { emplacement, src, alt } of lignes) {
    if (emplacement.endsWith(':galerie')) ((manifeste[emplacement] ??= []) as Photo[]).push({ src, alt });
    else manifeste[emplacement] ??= { src, alt };
  }
  return manifeste;
}
