// Côté serveur : photos du site, stockées dans Supabase (bucket « photos-site » et table photos_site).
// Toutes les opérations passent par la session de l'administrateur connecté : les règles RLS
// (supabase/migrations/0003_photos_site.sql) refusent tout autre rôle.
import { createHash } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import sharp from 'sharp';

const BUCKET = 'photos-site';
// Les fonctions serveur limitent la taille des envois (6 Mo chez Netlify) : le navigateur réduit la photo avant l'envoi.
export const POIDS_MAX = 4 * 1024 * 1024;
const COTE_MAX = 2400;

export interface PhotoEnLigne {
  id: string;
  emplacement: string;
  chemin: string;
  src: string;
  alt: string;
  ordre: number;
}

export class ErreurPhoto extends Error {}

/** Toutes les photos, par emplacement, dans l'ordre d'affichage. */
export async function lirePhotos(supabase: SupabaseClient): Promise<Record<string, PhotoEnLigne[]>> {
  const { data, error } = await supabase.from('photos_site').select('*').order('emplacement').order('ordre').order('created_at');
  if (error) throw error;
  const parEmplacement: Record<string, PhotoEnLigne[]> = {};
  for (const p of data as PhotoEnLigne[]) (parEmplacement[p.emplacement] ??= []).push(p);
  return parEmplacement;
}

/**
 * Vérifie que le fichier est bien une image, la redresse, la réduit et la convertit en WebP.
 * La conversion retire aussi les données cachées de l'appareil (position GPS, modèle, date).
 */
async function preparer(octets: Buffer): Promise<Buffer> {
  let meta;
  try {
    meta = await sharp(octets).metadata();
  } catch {
    throw new ErreurPhoto('Ce fichier n’est pas une image lisible.');
  }
  if (!['jpeg', 'png', 'webp', 'heif', 'avif', 'tiff'].includes(meta.format ?? '')) {
    throw new ErreurPhoto('Format non accepté. Utilisez une photo JPEG, PNG ou WebP.');
  }
  if ((meta.width ?? 0) < 800) {
    throw new ErreurPhoto(`Cette image est trop petite (${meta.width} px de large). Il faut au moins 800 px.`);
  }
  return sharp(octets)
    .rotate()
    .resize({ width: COTE_MAX, height: COTE_MAX, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
}

function nomDeFichier(cle: string, octets: Buffer): string {
  const base = cle.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 60);
  const empreinte = createHash('sha256').update(octets).digest('hex').slice(0, 10);
  return `${base}-${empreinte}.webp`;
}

async function effacerFichiers(supabase: SupabaseClient, chemins: string[]): Promise<void> {
  if (!chemins.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(chemins);
  // La photo n'apparaît déjà plus sur le site : un fichier resté dans le stockage n'est pas bloquant.
  if (error) console.error('[photos] fichiers non effacés', chemins, error.message);
}

/** Pose une photo dans un emplacement (remplace l'ancienne) ou l'ajoute à une galerie. */
export async function ajouter(supabase: SupabaseClient, cle: string, multiple: boolean, octets: Buffer, alt: string): Promise<void> {
  const image = await preparer(octets);
  const chemin = nomDeFichier(cle, image);
  const avant = (await lirePhotos(supabase))[cle] ?? [];
  if (avant.some((p) => p.chemin === chemin)) throw new ErreurPhoto('Cette photo est déjà à cet emplacement.');

  const envoi = await supabase.storage.from(BUCKET).upload(chemin, image, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
  if (envoi.error) throw new Error(`Envoi du fichier : ${envoi.error.message}`);
  const src = supabase.storage.from(BUCKET).getPublicUrl(chemin).data.publicUrl;

  const ordre = multiple ? Math.max(0, ...avant.map((p) => p.ordre + 1)) : 0;
  const { error } = await supabase.from('photos_site').insert({ emplacement: cle, chemin, src, alt, ordre });
  if (error) {
    await effacerFichiers(supabase, [chemin]);
    throw new Error(`Enregistrement de la photo : ${error.message}`);
  }

  // Emplacement à photo unique : l'ancienne photo est remplacée.
  if (!multiple && avant.length) {
    const { error: e } = await supabase.from('photos_site').delete().in('id', avant.map((p) => p.id));
    if (e) throw new Error(`Retrait de l'ancienne photo : ${e.message}`);
    await effacerFichiers(supabase, avant.map((p) => p.chemin));
  }
}

/** Change la description d'une photo déjà en place. */
export async function decrire(supabase: SupabaseClient, id: string, alt: string): Promise<void> {
  const { data, error } = await supabase.from('photos_site').update({ alt }).eq('id', id).select('id');
  if (error) throw error;
  if (!data?.length) throw new ErreurPhoto('Photo introuvable. Rechargez la page.');
}

/** Retire une photo et efface son fichier. */
export async function retirer(supabase: SupabaseClient, id: string): Promise<void> {
  const { data, error } = await supabase.from('photos_site').delete().eq('id', id).select('chemin');
  if (error) throw error;
  if (!data?.length) throw new ErreurPhoto('Photo introuvable. Rechargez la page.');
  await effacerFichiers(supabase, data.map((p) => p.chemin as string));
}

/**
 * Le site public est généré à l'avance : il faut le reconstruire pour qu'une photo y apparaisse.
 * Avec DEPLOY_HOOK_URL (Netlify > Site configuration > Build & deploy > Build hooks), la reconstruction est lancée ici.
 */
export async function republier(): Promise<'lancee' | 'manuelle' | 'echec'> {
  const crochet = process.env.DEPLOY_HOOK_URL || (import.meta.env.DEPLOY_HOOK_URL as string | undefined);
  if (!crochet) return 'manuelle';
  try {
    const r = await fetch(crochet, { method: 'POST', signal: AbortSignal.timeout(8000) });
    return r.ok ? 'lancee' : 'echec';
  } catch {
    return 'echec';
  }
}
