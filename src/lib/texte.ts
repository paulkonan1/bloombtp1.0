const ECHAP: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function echapper(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ECHAP[c]);
}

/** « Un titre **fort** » -> HTML sûr avec <strong>. */
export function fort(titre: string): string {
  return echapper(titre).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

/** Retire les marques ** pour les attributs et les titres de page. */
export function brut(titre: string): string {
  return titre.replace(/\*\*/g, '');
}

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** « 2025-06 » -> « juin 2025 » ; « 2026-11-28 » -> « 28 novembre 2026 ». */
export function dateLisible(iso: string): string {
  const [a, m, j] = iso.split('-');
  const mois = MOIS[Number(m) - 1] ?? '';
  return j ? `${Number(j)} ${mois} ${a}` : `${mois.charAt(0).toUpperCase()}${mois.slice(1)} ${a}`;
}
