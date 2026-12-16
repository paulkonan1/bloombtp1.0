// Génère l'image d'aperçu des liens partagés (WhatsApp, Facebook, LinkedIn) : public/marque/partage.jpg, 1200 x 630.
// Composée du logo et des couleurs de la marque. À relancer si le logo ou le slogan change : node scripts/image-partage.mjs
import sharp from 'sharp';

const L = 1200;
const H = 630;
const encre = '#161b31';
const accent = '#1fa7e5';

const logo = await sharp('public/marque/logo-480.png').resize(250, 260, { fit: 'contain', background: '#ffffff' }).toBuffer();
const carte = await sharp({ create: { width: 300, height: 310, channels: 4, background: '#ffffff' } })
  .composite([{ input: logo, gravity: 'center' }])
  .png()
  .toBuffer();

const texte = Buffer.from(`<svg width="${L}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="d" x1="0" y1="0" x2="1" y2="1"><stop offset="0.45" stop-color="${encre}"/><stop offset="1" stop-color="#17407e"/></linearGradient></defs>
  <rect width="${L}" height="${H}" fill="url(#d)"/>
  <rect x="440" y="172" width="6" height="32" fill="${accent}"/>
  <text x="464" y="198" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="2.5" fill="#ffffff">VOTRE PRIORITÉ DE CONSTRUIRE, NOTRE SATISFACTION</text>
  <text x="440" y="300" font-family="Arial, Helvetica, sans-serif" font-size="86" font-weight="700" fill="#ffffff">BLOOM BTP</text>
  <text x="440" y="370" font-family="Arial, Helvetica, sans-serif" font-size="34" fill="${accent}" font-weight="700">Bâtiment · Travaux publics · Lotissements</text>
  <text x="440" y="430" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="#b9c3d3">Abidjan · Partout en Côte d’Ivoire</text>
</svg>`);

await sharp(texte)
  .composite([{ input: carte, left: 80, top: 160 }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile('public/marque/partage.jpg');
console.log('public/marque/partage.jpg');
