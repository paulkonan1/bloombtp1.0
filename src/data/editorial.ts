import type { Actualite, Jalon, PageEditoriale } from './types';

// Contenus d'exemple : à remplacer par ceux de BLOOM BTP.
export const actualites: Actualite[] = [
  {
    slug: 'nouveau-site-internet',
    titre: 'Notre nouveau site est en ligne',
    date: '2026-11-28',
    auteur: 'BLOOM BTP',
    categorie: 'actualite',
    chapo: 'Nos métiers, nos chantiers et un formulaire pour nous confier votre projet : tout est désormais au même endroit.',
    corps: [
      'Ce site présente ce que nous savons construire et les chantiers que nous avons livrés.',
      'Chaque fiche de réalisation sera complétée par des photographies prises sur nos chantiers.',
    ],
    aLaUne: true,
  },
  {
    slug: 'exemple-demarrage-chantier',
    titre: 'Exemple : démarrage d’un chantier de logements',
    date: '2026-10-06',
    auteur: 'BLOOM BTP',
    categorie: 'actualite',
    chapo: 'Un article type pour annoncer l’ouverture d’un chantier.',
    corps: ['Présentez ici le projet, le client, le calendrier et les équipes mobilisées.'],
  },
  {
    slug: 'exemple-communique-recrutement',
    titre: 'Exemple : nous recrutons des compagnons',
    date: '2026-09-15',
    auteur: 'BLOOM BTP',
    categorie: 'communique',
    chapo: 'Un communiqué type pour annoncer une campagne de recrutement.',
    corps: ['Décrivez ici les postes ouverts, les qualifications attendues et la façon de candidater.'],
  },
  {
    slug: 'exemple-livraison',
    titre: 'Exemple : livraison d’un bâtiment professionnel',
    date: '2026-07-02',
    auteur: 'BLOOM BTP',
    categorie: 'actualite',
    chapo: 'Un article type pour annoncer une réception de travaux.',
    corps: ['Racontez ici le déroulement du chantier et ce qui a été remis au client.'],
  },
];

export const pages: PageEditoriale[] = [
  {
    slug: 'en-bref',
    rubrique: 'entreprise',
    titre: 'En bref',
    resume: 'Qui nous sommes, ce que nous faisons, comment nous travaillons.',
    blocs: [
      {
        type: 'texte',
        titre: 'Une entreprise de construction **à taille humaine**',
        texte: [
          'BLOOM BTP réunit des équipes de bâtiment, de travaux publics et de rénovation sous une même direction de travaux. L’entreprise aménage aussi des lotissements et vend des terrains à bâtir.',
          'Nos clients sont des particuliers, des entreprises, des promoteurs et des collectivités.',
        ],
      },
      { type: 'chiffres', titre: 'Repères', items: [
        { valeur: '00', unite: 'années de métier' },
        { valeur: '00', unite: 'chantiers livrés' },
        { valeur: '00', unite: 'compagnons et encadrants' },
      ] },
      {
        type: 'onglets',
        titre: 'Quatre métiers, **une seule équipe**',
        items: [
          { titre: 'Bâtiment', accroche: 'Construire des lieux de vie et de travail', texte: 'Gros œuvre et coordination de tous les corps d’état, en neuf.' },
          { titre: 'Travaux publics', accroche: 'Préparer et desservir les terrains', texte: 'Terrassement, voirie et réseaux pour les aménageurs et les communes.' },
          { titre: 'Rénovation', accroche: 'Faire durer l’existant', texte: 'Réhabilitation, extension et surélévation, souvent en site occupé.' },
          { titre: 'Lotissements et terrains', accroche: 'Préparer et vendre des terrains à bâtir', texte: 'Aménagement de lotissements et vente de lots bornés et desservis.' },
        ],
      },
      {
        type: 'cartes',
        titre: 'Ce qui nous distingue',
        items: [
          { titre: 'Nos propres équipes', texte: 'Le gros œuvre est réalisé par nos compagnons, pas confié en cascade.' },
          { titre: 'Un interlocuteur unique', texte: 'Le même conducteur de travaux vous suit de l’étude à la réception.' },
          { titre: 'Des délais tenus', texte: 'Le planning est mis à jour et partagé chaque semaine.' },
          { titre: 'Des chantiers propres', texte: 'Tri des déchets, accès nettoyés, riverains informés.' },
        ],
      },
    ],
  },
  {
    slug: 'nos-valeurs',
    rubrique: 'entreprise',
    titre: 'Nos valeurs',
    resume: 'Ce à quoi nous tenons sur chaque chantier.',
    blocs: [
      {
        type: 'texte',
        titre: 'Dire ce que l’on fait, **faire ce que l’on dit**',
        texte: [
          'Un prix clair, un planning réaliste et des comptes rendus réguliers : c’est la base de la confiance avec nos clients.',
        ],
      },
      {
        type: 'cartes',
        titre: 'Nos repères',
        items: [
          { titre: 'Sécurité', texte: 'Personne ne prend de risque pour gagner une heure.' },
          { titre: 'Soin', texte: 'Un ouvrage se juge aussi à ce qui ne se voit plus une fois fini.' },
          { titre: 'Transmission', texte: 'Chaque chantier forme un apprenti.' },
        ],
      },
    ],
  },
  {
    slug: 'securite-et-equipes',
    rubrique: 'engagement',
    titre: 'Sécurité et équipes',
    resume: 'Protéger et former celles et ceux qui construisent.',
    blocs: [
      {
        type: 'texte',
        titre: 'Rentrer chez soi **en bonne santé**',
        texte: [
          'Accueil sécurité pour chaque nouvel arrivant, quart d’heure sécurité hebdomadaire, matériel vérifié : nos règles sont simples et appliquées.',
        ],
      },
      {
        type: 'cartes',
        titre: 'Sur le terrain',
        items: [
          { titre: 'Former', texte: 'Habilitations et recyclages suivis pour chaque compagnon.' },
          { titre: 'Équiper', texte: 'Protections collectives posées avant le démarrage de chaque niveau.' },
          { titre: 'Écouter', texte: 'Toute situation dangereuse signalée est traitée dans la journée.' },
        ],
      },
    ],
  },
  {
    slug: 'environnement',
    rubrique: 'engagement',
    titre: 'Environnement',
    resume: 'Construire en consommant moins de matière et d’énergie.',
    blocs: [
      {
        type: 'texte',
        titre: 'Moins de matière, **moins de déchets**',
        texte: [
          'Nous trions les déchets sur chaque chantier et réemployons les terres et les matériaux quand leur qualité le permet.',
        ],
      },
      { type: 'chiffres', titre: 'Nos objectifs', items: [
        { valeur: '00 %', unite: 'de déchets triés' },
        { valeur: '00 %', unite: 'de terres réemployées' },
      ] },
      {
        type: 'cartes',
        titre: 'Nos actions',
        items: [
          { titre: 'Sur nos projets', texte: 'Variantes bas carbone proposées dès l’étude.' },
          { titre: 'Sur nos chantiers', texte: 'Tri à la source et suivi des consommations.' },
          { titre: 'Dans nos locaux', texte: 'Entretien du matériel pour le faire durer.' },
        ],
      },
    ],
  },
  {
    slug: 'mentions-legales',
    rubrique: 'legal',
    titre: 'Mentions légales',
    resume: 'Éditeur, hébergeur et propriété du site.',
    blocs: [
      { type: 'texte', titre: 'Éditeur du site', texte: ['Raison sociale, forme juridique, capital, adresse du siège, numéro d’immatriculation et nom du directeur de la publication : à compléter.'] },
      { type: 'texte', titre: 'Hébergement', texte: ['Netlify, Inc., San Francisco, Californie, États-Unis. Site : www.netlify.com.'] },
      { type: 'texte', titre: 'Propriété', texte: ['Les textes et les photographies de ce site appartiennent à BLOOM BTP ou sont utilisés avec l’accord de leurs auteurs.'] },
    ],
  },
  {
    slug: 'confidentialite',
    rubrique: 'legal',
    titre: 'Confidentialité',
    resume: 'Ce que nous faisons des informations que vous nous envoyez.',
    blocs: [
      { type: 'texte', titre: 'Données collectées', texte: ['Le formulaire de contact recueille votre identité, vos coordonnées et votre message, uniquement pour vous répondre.'] },
      { type: 'texte', titre: 'Limite d’envoi', texte: ['Pour bloquer les envois automatiques, nous gardons une empreinte chiffrée de votre adresse IP, jamais l’adresse elle-même.'] },
      { type: 'texte', titre: 'Sous-traitants', texte: ['Vos messages sont enregistrés chez Supabase (base de données), transmis par Resend (emails) et le site est hébergé par Netlify. Aucun outil de mesure d’audience ni cookie publicitaire n’est utilisé.'] },
      { type: 'texte', titre: 'Conservation', texte: ['Durée de conservation proposée : trois ans après le dernier échange. À confirmer par l’entreprise.'] },
      { type: 'texte', titre: 'Vos droits', texte: ['Vous pouvez demander l’accès, la correction ou la suppression de vos données en nous écrivant à l’adresse indiquée en pied de page.'] },
    ],
  },
];

export const jalons: Jalon[] = [
  { annee: '0000', periode: 'Les débuts', titre: 'Création de l’entreprise', texte: 'Racontez ici la fondation : qui, où, avec quel premier chantier.' },
  { annee: '0000', periode: 'Les débuts', titre: 'Premier chantier marquant', texte: 'Le projet qui a fait connaître l’entreprise.' },
  { annee: '0000', periode: 'Le développement', titre: 'Ouverture d’un nouveau métier', texte: 'Par exemple l’arrivée des travaux publics ou de la rénovation.' },
  { annee: '0000', periode: 'Aujourd’hui', titre: 'L’entreprise actuelle', texte: 'Effectif, moyens matériels et projets en cours.' },
];
