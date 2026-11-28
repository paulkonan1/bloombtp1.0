// Génère tokens.css depuis replica/design/tokens.json (seule source des valeurs).
import { readFileSync, writeFileSync } from 'node:fs';

const t = JSON.parse(readFileSync('replica/design/tokens.json', 'utf8'));
const lines = [];
const px = (n) => (n === 0 ? '0' : `${n / 16}rem`);

for (const [k, v] of Object.entries(t.color)) lines.push(`--color-${k}: ${v};`);
for (const [k, v] of Object.entries(t.font)) lines.push(`--font-${k}: ${v};`);
for (const [k, v] of Object.entries(t.type)) {
  lines.push(`--text-${k}: ${px(v.size)};`);
  lines.push(`--leading-${k}: ${(v.line / v.size).toFixed(3)};`);
  lines.push(`--weight-${k}: ${v.weight};`);
}
for (const [k, v] of Object.entries(t.tracking)) lines.push(`--tracking-${k}: ${v};`);
t.space.forEach((v, i) => lines.push(`--space-${i}: ${px(v)};`));
for (const [k, v] of Object.entries(t.radius)) lines.push(`--radius-${k}: ${v === 0 ? '0' : v + 'px'};`);
for (const [k, v] of Object.entries(t.shadow)) lines.push(`--shadow-${k}: ${v};`);
for (const [k, v] of Object.entries(t.motion)) lines.push(`--motion-${k}: ${v};`);
for (const [k, v] of Object.entries(t.layout)) {
  if (!k.startsWith('bp-')) lines.push(`--layout-${k}: ${px(v)};`);
}

const css = `/* Fichier généré par scripts/tokens.mjs. Ne pas modifier à la main. */\n:root {\n  ${lines.join('\n  ')}\n}\n`;
writeFileSync('src/styles/tokens.css', css);
writeFileSync('replica/design/tokens.css', css);
console.log(`tokens.css : ${lines.length} variables`);
