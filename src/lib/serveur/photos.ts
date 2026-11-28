// Côté serveur uniquement, et seulement en développement (npm run dev) :
// la page d'administration écrit les photos dans public/photos et leur liste dans src/data/photos.json.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Photo } from '../../data/types';

const DOSSIER = join(process.cwd(), 'public', 'photos');
const MANIFESTE = join(process.cwd(), 'src', 'data', 'photos.json');
const PREFIXE = '/photos/';

export const POIDS_MAX = 25 * 1024 * 1024;
const COTE_MAX = 2400;

export type Manifeste = Record<string, Photo | Photo[]>;

export async function lireManifeste(): Promise<Manifeste> {
  try {
    return JSON.parse(await readFile(MANIFESTE, 'utf8')) as Manifeste;
  } catch {
    return {};
  }
}

async function ecrireManifeste(m: Manifeste): Promise<void> {
  const tri = Object.fromEntries(Object.entries(m).sort(([a], [b]) => a.localeCompare(b)));
  // Écriture en deux temps : un arrêt au mauvais moment ne laisse pas un fichier à moitié écrit.
  const provisoire = `${MANIFESTE}.tmp`;
  await writeFile(provisoire, `${JSON.stringify(tri, null, 2)}\n`, 'utf8');
  await rename(provisoire, MANIFESTE);
}

export class ErreurPhoto extends Error {}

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

async function supprimerSiInutile(m: Manifeste, src: string): Promise<void> {
  if (!src.startsWith(PREFIXE) || !/^[a-z0-9-]+\.webp$/.test(src.slice(PREFIXE.length))) return;
  const encoreUtilisee = Object.values(m).some((v) => (Array.isArray(v) ? v.some((p) => p.src === src) : v.src === src));
  if (!encoreUtilisee) await unlink(join(DOSSIER, src.slice(PREFIXE.length))).catch(() => {});
}

/** Pose une photo dans un emplacement (remplace l'ancienne) ou l'ajoute à une galerie. */
export async function ajouter(cle: string, multiple: boolean, octets: Buffer, alt: string): Promise<Photo> {
  const image = await preparer(octets);
  const nom = nomDeFichier(cle, image);
  await mkdir(DOSSIER, { recursive: true });
  await writeFile(join(DOSSIER, nom), image);
  const photo: Photo = { src: `${PREFIXE}${nom}`, alt };

  const m = await lireManifeste();
  const ancienne = m[cle];
  if (multiple) {
    const liste = Array.isArray(ancienne) ? ancienne : [];
    if (liste.some((p) => p.src === photo.src)) throw new ErreurPhoto('Cette photo est déjà dans la galerie.');
    m[cle] = [...liste, photo];
    await ecrireManifeste(m);
  } else {
    m[cle] = photo;
    await ecrireManifeste(m);
    if (ancienne && !Array.isArray(ancienne) && ancienne.src !== photo.src) await supprimerSiInutile(m, ancienne.src);
  }
  return photo;
}

/** Change la description d'une photo déjà en place. */
export async function decrire(cle: string, src: string, alt: string): Promise<void> {
  const m = await lireManifeste();
  const v = m[cle];
  const cible = Array.isArray(v) ? v.find((p) => p.src === src) : v?.src === src ? v : undefined;
  if (!cible) throw new ErreurPhoto('Photo introuvable. Rechargez la page.');
  cible.alt = alt;
  await ecrireManifeste(m);
}

/** Retire une photo d'un emplacement et efface le fichier s'il ne sert plus nulle part. */
export async function retirer(cle: string, src: string): Promise<void> {
  const m = await lireManifeste();
  const v = m[cle];
  if (Array.isArray(v)) {
    const reste = v.filter((p) => p.src !== src);
    if (reste.length === v.length) throw new ErreurPhoto('Photo introuvable. Rechargez la page.');
    if (reste.length) m[cle] = reste;
    else delete m[cle];
  } else if (v?.src === src) {
    delete m[cle];
  } else {
    throw new ErreurPhoto('Photo introuvable. Rechargez la page.');
  }
  await ecrireManifeste(m);
  await supprimerSiInutile(m, src);
}
