import type { Site } from './types';

// Nom, devise, adresse, email, téléphones et réseaux : fournis par l'entreprise.
// Chiffres et zones : valeurs d'exemple à remplacer.
export const site: Site = {
  nom: 'BLOOM BTP',
  slogan: 'Votre priorité de construire, notre satisfaction',
  contenuExemple: true,
  promesse: ['des logements', 'des lieux de travail', 'des routes', 'des lotissements'],
  description:
    'BLOOM BTP construit et rénove des bâtiments, réalise des travaux publics, aménage des lotissements et vend des terrains à bâtir.',
  email: 'bloombtpci@bloombtp.com',
  telephones: ['+225 27 23 26 74 95', '+225 05 85 54 51 51'],
  adresse: ['Village de Bimbresso, Route de Dabou', 'Abidjan, Côte d’Ivoire'],
  reseaux: [
    { nom: 'Facebook', url: 'https://www.facebook.com/BloomBtp/' },
    { nom: 'TikTok', url: 'https://www.tiktok.com/@bloombtp' },
  ],
  chiffres: [
    { valeur: '00', unite: 'années de métier' },
    { valeur: '00', unite: 'chantiers livrés' },
    { valeur: '00', unite: 'compagnons et encadrants' },
  ],
  zones: [
    { nom: 'Zone principale', texte: 'Le secteur où nos équipes interviennent chaque jour, à moins d’une heure du dépôt.' },
    { nom: 'Zone étendue', texte: 'Les chantiers plus éloignés, étudiés au cas par cas selon leur taille et leur durée.' },
  ],
  statuts: [
    'Particulier',
    'Entreprise',
    'Collectivité',
    'Architecte ou bureau d’études',
    'Fournisseur',
    'Riverain d’un chantier',
    'Candidat',
    'Journaliste',
    'Autre',
  ],
};
