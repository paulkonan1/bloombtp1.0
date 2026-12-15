// Génère les icônes de l'application interne installable (public/marque/app-*.png) depuis l'emblème de la marque.
// À relancer seulement si l'emblème change : node scripts/icones-admin.mjs
import sharp from 'sharp';

const source = 'public/marque/embleme.png';
const fond = { r: 255, g: 255, b: 255, alpha: 1 };

async function icone(taille, marge, sortie) {
  const interieur = Math.round(taille * (1 - 2 * marge));
  const embleme = await sharp(source).resize(interieur, interieur, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).toBuffer();
  await sharp({ create: { width: taille, height: taille, channels: 4, background: fond } })
    .composite([{ input: embleme, gravity: 'center' }])
    .png()
    .toFile(sortie);
  console.log(sortie);
}

await icone(192, 0.1, 'public/marque/app-192.png');
await icone(512, 0.1, 'public/marque/app-512.png');
// Icône « maskable » : Android peut la rogner en cercle, l'emblème reste dans la zone sûre (80 %).
await icone(512, 0.2, 'public/marque/app-maskable-512.png');
await icone(180, 0.1, 'public/marque/app-180.png');
