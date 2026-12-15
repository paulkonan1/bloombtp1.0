// Export PDF des bons et du journal de caisse. Chargé à la demande (import dynamique) :
// jsPDF n'alourdit pas l'ouverture de l'application.
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import type { Bon } from './client';
import { chiffres, dateCourte, fcfa, LIBELLE_MODE, montantEnLettres, TITRE_BON } from './format';

export interface Entreprise {
  nom: string;
  adresse: string[];
  telephones: string[];
  email: string;
}

const ENCRE: [number, number, number] = [22, 27, 49];
const ACCENT: [number, number, number] = [23, 64, 126];
const GRIS: [number, number, number] = [89, 98, 108];
const DANGER: [number, number, number] = [180, 43, 43];

// Les polices intégrées de jsPDF ne connaissent pas certains caractères typographiques.
const net = (t: string) => t.replace(/[  ]/g, ' ').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/[–—−]/g, '-');

let logo: Promise<string | null> | null = null;
function chargerLogo(): Promise<string | null> {
  logo ??= fetch('/marque/logo-480.png')
    .then((r) => (r.ok ? r.blob() : Promise.reject()))
    .then(
      (b) =>
        new Promise<string>((ok, ko) => {
          const l = new FileReader();
          l.onload = () => ok(String(l.result));
          l.onerror = ko;
          l.readAsDataURL(b);
        }),
    )
    .catch(() => null);
  return logo;
}

/** En-tête commun : logo, nom et coordonnées. Renvoie l'ordonnée sous l'en-tête. */
async function entete(doc: jsPDF, e: Entreprise, marge: number): Promise<number> {
  const image = await chargerLogo();
  let x = marge;
  if (image) {
    doc.addImage(image, 'PNG', marge, marge, 17.25, 18, 'logo', 'FAST');
    x += 21;
  }
  doc.setTextColor(...ENCRE).setFont('helvetica', 'bold').setFontSize(13).text(net(e.nom), x, marge + 5);
  doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...GRIS);
  const lignes = [e.adresse.join(', '), `Tél. ${e.telephones.join(' / ')}`, e.email].map(net);
  lignes.forEach((l, i) => doc.text(l, x, marge + 10 + i * 3.6));
  return marge + 24;
}

function tamponAnnule(doc: jsPDF, motif: string | null) {
  const l = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  doc.saveGraphicsState();
  doc.setGState(doc.GState({ opacity: 0.18 }));
  doc.setTextColor(...DANGER).setFont('helvetica', 'bold').setFontSize(64);
  doc.text('ANNULÉ', l / 2, h / 2, { align: 'center', angle: 20 });
  doc.restoreGraphicsState();
  if (motif) {
    doc.setTextColor(...DANGER).setFont('helvetica', 'bold').setFontSize(9);
    doc.text(net(`Bon annulé. Motif : ${motif}`), l / 2, h - 5, { align: 'center', maxWidth: l - 20 });
  }
}

const nomFichier = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9-]+/g, '-');

/** Un bon de caisse, au format A5 paysage (une demi-feuille A4). */
export async function pdfBon(b: Bon, e: Entreprise): Promise<void> {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a5' });
  const L = doc.internal.pageSize.getWidth();
  const m = 10;
  const y0 = await entete(doc, e, m);

  // Titre, numéro et date, à droite.
  doc.setTextColor(...ACCENT).setFont('helvetica', 'bold').setFontSize(14);
  doc.text(net(TITRE_BON[b.type]).toUpperCase(), L - m, m + 5, { align: 'right' });
  doc.setTextColor(...ENCRE).setFontSize(11).text(`N° ${b.numero}`, L - m, m + 11, { align: 'right' });
  doc.setFont('helvetica', 'normal').setFontSize(9).text(`Date : ${dateCourte(b.date_operation)}`, L - m, m + 16, { align: 'right' });

  doc.setDrawColor(...ACCENT).setLineWidth(0.6).line(m, y0, L - m, y0);

  // Champs.
  const champs: [string, string][] = [
    [b.type === 'sortie' ? 'Bénéficiaire' : 'Remis par', b.tiers],
    ['Motif', b.motif],
  ];
  if (b.categorie) champs.push(['Catégorie', b.categorie]);
  if (b.chantier) champs.push(['Chantier', b.chantier]);
  champs.push(['Mode de paiement', LIBELLE_MODE[b.mode_paiement] + (b.reference ? ` (réf. ${b.reference})` : '')]);

  let y = y0 + 7;
  const xv = m + 36;
  for (const [libelle, valeur] of champs) {
    doc.setFont('helvetica', 'bold').setFontSize(9).setTextColor(...GRIS).text(net(libelle), m, y);
    doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...ENCRE);
    const lignes = doc.splitTextToSize(net(valeur), L - m - xv) as string[];
    doc.text(lignes.slice(0, 3), xv, y);
    y += Math.min(lignes.length, 3) * 4.6 + 2.2;
  }

  // Montant.
  y += 1;
  doc.setFillColor(242, 245, 249).rect(m, y, L - 2 * m, 17, 'F');
  doc.setFont('helvetica', 'bold').setFontSize(9).setTextColor(...GRIS).text('MONTANT', m + 4, y + 6);
  doc.setFontSize(16).setTextColor(...ENCRE).text(fcfa(b.montant), L - m - 4, y + 7.5, { align: 'right' });
  doc.setFont('helvetica', 'italic').setFontSize(8.5).setTextColor(...GRIS);
  doc.text(net(`Arrêté le présent bon à la somme de : ${montantEnLettres(b.montant)}.`), m + 4, y + 13.5, { maxWidth: L - 2 * m - 8 });

  // Signatures.
  const H = doc.internal.pageSize.getHeight();
  const signataires = ['Le caissier', b.type === 'sortie' ? 'Le bénéficiaire' : 'Le remettant', 'La direction'];
  const largeur = (L - 2 * m - 2 * 6) / 3;
  const ys = Math.max(y + 22, H - 30);
  signataires.forEach((s, i) => {
    const x = m + i * (largeur + 6);
    doc.setFont('helvetica', 'bold').setFontSize(8.5).setTextColor(...GRIS).text(net(s), x, ys);
    doc.setDrawColor(...GRIS).setLineWidth(0.2).rect(x, ys + 2, largeur, H - ys - 13);
  });

  if (b.statut === 'annule') tamponAnnule(doc, b.motif_annulation);
  doc.save(`${b.numero}.pdf`);
}

/**
 * Journal de caisse d'une période. Sans filtre : solde reporté, chaque bon, solde courant.
 * Avec un filtre (type, recherche) : la liste filtrée et ses totaux, sans solde, qui n'aurait plus de sens.
 */
export async function pdfJournal(bons: Bon[], soldeInitial: number, periode: string, e: Entreprise, filtre: string | null): Promise<void> {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const L = doc.internal.pageSize.getWidth();
  const m = 12;
  const y0 = await entete(doc, e, m);
  const avecSolde = !filtre;

  doc.setTextColor(...ACCENT).setFont('helvetica', 'bold').setFontSize(15);
  doc.text(avecSolde ? 'JOURNAL DE CAISSE' : 'LISTE DES BONS DE CAISSE', L - m, m + 5, { align: 'right' });
  doc.setTextColor(...ENCRE).setFont('helvetica', 'normal').setFontSize(10).text(net(`Période : ${periode}`), L - m, m + 11, { align: 'right' });
  if (filtre) doc.setFontSize(8.5).setTextColor(...GRIS).text(net(`Filtre : ${filtre}`), L - m, m + 16, { align: 'right' });

  const valides = bons.filter((b) => b.statut === 'valide');
  const entrees = valides.filter((b) => b.type === 'entree').reduce((s, b) => s + b.montant, 0);
  const sorties = valides.filter((b) => b.type === 'sortie').reduce((s, b) => s + b.montant, 0);
  const final = soldeInitial + entrees - sorties;

  let solde = soldeInitial;
  const corps = bons.map((b) => {
    const annule = b.statut === 'annule';
    if (!annule) solde += b.type === 'entree' ? b.montant : -b.montant;
    const ligne = [
      dateCourte(b.date_operation),
      b.numero,
      net(b.tiers),
      net(b.motif + (annule ? ' (ANNULÉ)' : '')),
      net(b.chantier ?? ''),
      !annule && b.type === 'entree' ? chiffres(b.montant) : '',
      !annule && b.type === 'sortie' ? chiffres(b.montant) : '',
    ];
    if (avecSolde) ligne.push(annule ? '' : chiffres(solde));
    return ligne;
  });

  const tete = ['Date', 'N°', 'Tiers', 'Motif', 'Chantier', 'Entrée', 'Sortie'];
  const pied = ['', '', '', 'Totaux de la période', '', chiffres(entrees), chiffres(sorties)];
  if (avecSolde) {
    tete.push('Solde');
    pied.push(chiffres(final));
    corps.unshift(['', '', '', 'Solde reporté', '', '', '', chiffres(soldeInitial)]);
  }
  const decalage = avecSolde ? 1 : 0;

  autoTable(doc, {
    startY: y0 + 4,
    margin: { left: m, right: m },
    head: [tete],
    body: corps.length ? corps : [['', '', '', 'Aucun bon sur cette période.', '', '', '']],
    foot: [pied],
    styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 1.8, textColor: ENCRE, lineColor: [219, 226, 234], lineWidth: 0.1 },
    headStyles: { fillColor: ACCENT, textColor: 255, fontStyle: 'bold' },
    footStyles: { fillColor: [242, 245, 249], textColor: ENCRE, fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 26 },
      2: { cellWidth: 42 },
      4: { cellWidth: 34 },
      5: { cellWidth: 26, halign: 'right' },
      6: { cellWidth: 26, halign: 'right' },
      7: { cellWidth: 28, halign: 'right', fontStyle: 'bold' },
    },
    didParseCell: (c) => {
      if (c.section === 'body' && avecSolde && c.row.index === 0) c.cell.styles.fontStyle = 'bold';
      if (c.section === 'body' && bons[c.row.index - decalage]?.statut === 'annule' && c.row.index >= decalage) c.cell.styles.textColor = DANGER;
      if ((c.section === 'foot' || c.section === 'head') && c.column.index >= 5) c.cell.styles.halign = 'right';
    },
  });

  // Pied de page : date d'édition et pagination.
  const pages = doc.getNumberOfPages();
  const H = doc.internal.pageSize.getHeight();
  const edite = new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal').setFontSize(7.5).setTextColor(...GRIS);
    doc.text(net(`Édité le ${edite}. Montants en francs CFA. Les bons annulés ne comptent pas dans les totaux.`), m, H - 6);
    doc.text(`Page ${p} / ${pages}`, L - m, H - 6, { align: 'right' });
  }

  doc.save(`${avecSolde ? 'journal-caisse' : 'bons-caisse'}-${nomFichier(periode)}.pdf`);
}
