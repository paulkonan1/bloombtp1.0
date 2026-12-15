// Formats d'affichage : francs CFA, dates, mois, montant en lettres.
import type { ModePaiement, TypeBon } from './client';

/** 1250000 → « 1 250 000 » avec des espaces ordinaires (lisibles aussi dans le PDF). */
export const chiffres = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ').replace(/^-/, '- ');
export const fcfa = (n: number) => `${chiffres(n)} FCFA`;

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** « 2026-12-15 » → « 15/12/2026 » */
export const dateCourte = (iso: string) => {
  const [a, m, j] = iso.slice(0, 10).split('-');
  return `${j}/${m}/${a}`;
};

/** « 2026-12 » → « décembre 2026 » */
export const nomMois = (mois: string) => {
  const [a, m] = mois.split('-').map(Number);
  return `${MOIS[m - 1]} ${a}`;
};

/** Mois courant au format « 2026-12 », à l'heure locale. */
export const moisCourant = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
export const aujourdhui = (d = new Date()) => `${moisCourant(d)}-${String(d.getDate()).padStart(2, '0')}`;

/** Premier et dernier jour d'un intervalle de mois inclusif. */
export function bornes(du: string, au: string): { debut: string; fin: string } {
  const [a, m] = au.split('-').map(Number);
  const dernier = new Date(a, m, 0).getDate();
  return { debut: `${du}-01`, fin: `${au}-${String(dernier).padStart(2, '0')}` };
}

export const libellePeriode = (du: string, au: string) => (du === au ? nomMois(du) : `${nomMois(du)} à ${nomMois(au)}`);

export const LIBELLE_TYPE: Record<TypeBon, string> = { entree: 'Entrée', sortie: 'Sortie' };
export const TITRE_BON: Record<TypeBon, string> = { entree: 'Bon d’entrée de caisse', sortie: 'Bon de sortie de caisse' };
export const LIBELLE_MODE: Record<ModePaiement, string> = {
  especes: 'Espèces',
  cheque: 'Chèque',
  virement: 'Virement',
  mobile_money: 'Mobile money',
};

// Montant en lettres, règles françaises (vingt/cent au pluriel, « et un », mille invariable).
const UNITES = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
const DIZAINES = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

function moinsDeCent(n: number, final: boolean): string {
  if (n <= 16) return UNITES[n];
  if (n < 20) return `dix-${UNITES[n - 10]}`;
  const d = Math.floor(n / 10);
  let u = n % 10;
  if (d === 7 || d === 9) u += 10;
  const base = DIZAINES[d];
  if (u === 0) return d === 8 && final ? 'quatre-vingts' : base;
  if (u === 1 && d < 8) return `${base} et un`;
  if (u === 11 && d === 7) return `${base} et onze`;
  return `${base}-${u <= 16 ? UNITES[u] : `dix-${UNITES[u - 10]}`}`;
}

function moinsDeMille(n: number, final: boolean): string {
  const c = Math.floor(n / 100);
  const r = n % 100;
  const centaine = c === 0 ? '' : c === 1 ? 'cent' : `${UNITES[c]} cent${r === 0 && final ? 's' : ''}`;
  if (r === 0) return centaine;
  return centaine ? `${centaine} ${moinsDeCent(r, final)}` : moinsDeCent(r, final);
}

export function enLettres(n: number): string {
  n = Math.floor(Math.abs(n));
  if (n === 0) return 'zéro';
  const echelles: [number, string][] = [
    [1e9, 'milliard'],
    [1e6, 'million'],
  ];
  const parties: string[] = [];
  for (const [valeur, nom] of echelles) {
    const q = Math.floor(n / valeur);
    // « million » et « milliard » sont des noms : « deux cents millions », « quatre-vingts millions ».
    if (q) parties.push(`${moinsDeMille(q, true)} ${nom}${q > 1 ? 's' : ''}`);
    n %= valeur;
  }
  const milliers = Math.floor(n / 1000);
  if (milliers) parties.push(milliers === 1 ? 'mille' : `${moinsDeMille(milliers, false)} mille`);
  n %= 1000;
  if (n) parties.push(moinsDeMille(n, true));
  return parties.join(' ');
}

export const montantEnLettres = (n: number) => {
  const t = enLettres(n);
  return `${t.charAt(0).toUpperCase()}${t.slice(1)} francs CFA`;
};
