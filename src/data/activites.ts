import type { Activite, Produit } from './types';

export const activites: Activite[] = [
  {
    slug: 'batiment',
    nom: 'Bâtiment',
    resume: 'Logements, bureaux, commerces et équipements, en neuf comme en rénovation.',
    titre: 'Des bâtiments **bien construits**, livrés à la date dite',
    texte: [
      'Nous prenons en charge le gros œuvre et la coordination des corps d’état, avec un seul interlocuteur du permis à la réception.',
      'Chaque chantier démarre par une préparation sérieuse : méthodes, approvisionnements et planning sont arrêtés avant le premier coup de pelle.',
    ],
  },
  {
    slug: 'travaux-publics',
    nom: 'Travaux publics',
    resume: 'Terrassement, voirie, réseaux et ouvrages en béton pour les collectivités et les aménageurs.',
    titre: 'Préparer le terrain, **relier les quartiers**',
    texte: [
      'Nos équipes ouvrent les plateformes, posent les réseaux et réalisent les voiries qui rendent un terrain constructible et un quartier praticable.',
      'Nous travaillons en site occupé, avec une attention constante pour les riverains et la circulation.',
    ],
  },
  {
    slug: 'renovation',
    nom: 'Rénovation',
    resume: 'Réhabilitation lourde, extension et remise aux normes de bâtiments existants.',
    titre: 'Donner **une seconde vie** à l’existant',
    texte: [
      'Rénover, c’est d’abord comprendre un bâtiment : sa structure, ses matériaux, ce qui peut être gardé. Nous commençons toujours par un diagnostic.',
      'Nous intervenons en milieu occupé et par phases, pour que les lieux restent utilisables pendant les travaux.',
    ],
  },
  {
    slug: 'lotissements-terrains',
    nom: 'Lotissements et terrains',
    resume: 'Aménagement de lotissements et vente de terrains prêts à bâtir.',
    titre: 'Des terrains **prêts à bâtir**, dans des quartiers bien dessinés',
    texte: [
      'Nous achetons des terrains, les découpons en lots, y amenons les voies et les réseaux, puis les proposons à la vente.',
      'Comme nous réalisons nous-mêmes les travaux d’aménagement, vous savez ce qui est livré avec votre lot, et quand.',
    ],
  },
];

const expertisesBatiment = [
  {
    titre: 'Étude',
    accroche: 'Chiffrer juste, dès le départ',
    texte: 'Nous étudions vos plans, proposons des variantes quand elles font gagner du temps ou de l’argent, et remettons un prix détaillé poste par poste.',
  },
  {
    titre: 'Préparation',
    accroche: 'Un chantier se gagne avant d’ouvrir',
    texte: 'Installation, phasage, commandes, plans d’exécution : tout est calé pendant la période de préparation pour éviter les arrêts ensuite.',
  },
  {
    titre: 'Construction',
    accroche: 'Nos compagnons, notre encadrement',
    texte: 'Le gros œuvre est réalisé par nos propres équipes. Un conducteur de travaux suit le chantier chaque jour et vous rend compte chaque semaine.',
  },
  {
    titre: 'Livraison',
    accroche: 'Remettre un ouvrage fini',
    texte: 'Nous levons les réserves avant la réception et restons joignables pendant toute l’année de parfait achèvement.',
  },
];

const expertisesTp = [
  {
    titre: 'Reconnaissance',
    accroche: 'Connaître le sol et les réseaux',
    texte: 'Relevés, sondages et repérage des réseaux existants précèdent tout terrassement.',
  },
  {
    titre: 'Terrassement',
    accroche: 'Déplacer la terre une seule fois',
    texte: 'Nous équilibrons déblais et remblais sur place quand c’est possible, pour limiter les rotations de camions.',
  },
  {
    titre: 'Réseaux',
    accroche: 'Poser, contrôler, remblayer',
    texte: 'Eau, assainissement et réseaux secs sont posés puis contrôlés avant fermeture des tranchées.',
  },
  {
    titre: 'Finitions',
    accroche: 'Une voirie prête à l’usage',
    texte: 'Bordures, enrobés, signalisation et espaces verts sont livrés ensemble, en une seule réception.',
  },
];

const expertisesLotissement = [
  {
    titre: 'Étude',
    accroche: 'Choisir le bon terrain',
    texte: 'Situation, accès, nature du sol et règles d’urbanisme sont vérifiés avant tout achat.',
  },
  {
    titre: 'Découpage',
    accroche: 'Dessiner les lots et les voies',
    texte: 'Le plan du lotissement fixe la taille des lots, le tracé des rues et les espaces communs.',
  },
  {
    titre: 'Aménagement',
    accroche: 'Amener les voies et les réseaux',
    texte: 'Nos équipes de travaux publics réalisent les voiries et posent les réseaux jusqu’en limite de chaque lot.',
  },
  {
    titre: 'Livraison',
    accroche: 'Des lots bornés, prêts à construire',
    texte: 'Chaque lot est borné et remis avec son plan. Vous pouvez déposer votre projet de construction.',
  },
];

const expertisesVente = [
  {
    titre: 'Recherche',
    accroche: 'Trouver le terrain qui vous convient',
    texte: 'Dites-nous la surface, le secteur et le budget que vous visez : nous vous présentons les lots disponibles.',
  },
  {
    titre: 'Visite',
    accroche: 'Voir le terrain sur place',
    texte: 'Nous vous accompagnons sur le lot, plan en main, pour en montrer les limites, les accès et les réseaux.',
  },
  {
    titre: 'Réservation',
    accroche: 'Bloquer votre lot',
    texte: 'Les conditions de réservation et de paiement vous sont remises par écrit avant tout engagement.',
  },
  {
    titre: 'Acte',
    accroche: 'Devenir propriétaire',
    texte: 'La vente est conclue dans les formes prévues par la loi, et les documents du terrain vous sont remis.',
  },
];

export const produits: Produit[] = [
  {
    slug: 'logements-collectifs',
    activite: 'batiment',
    nom: 'Logements collectifs',
    resume: 'Résidences et petits immeubles pour les bailleurs et les promoteurs.',
    titre: 'Des logements où l’on a **envie de rester**',
    texte: [
      'Nous construisons des résidences de quelques logements à plusieurs dizaines, en structure béton ou mixte.',
      'Acoustique, étanchéité à l’air et qualité des parties communes sont suivies par des autocontrôles à chaque étage.',
    ],
    expertises: expertisesBatiment,
    vedette: true,
  },
  {
    slug: 'maisons-individuelles',
    activite: 'batiment',
    nom: 'Maisons individuelles',
    resume: 'Maisons sur plan d’architecte, du terrassement au clos couvert ou clés en main.',
    titre: 'Votre maison, **suivie de près**',
    texte: [
      'Nous travaillons avec votre architecte ou notre bureau d’études partenaire.',
      'Vous avez un seul interlocuteur, une visite de chantier à chaque étape et un planning tenu à jour.',
    ],
    expertises: expertisesBatiment,
    vedette: true,
  },
  {
    slug: 'batiments-professionnels',
    activite: 'batiment',
    nom: 'Bâtiments professionnels',
    resume: 'Bureaux, ateliers, commerces et bâtiments de stockage.',
    titre: 'Un outil de travail **livré prêt à servir**',
    texte: [
      'Dalles industrielles, charpentes, quais, bureaux d’accompagnement : nous livrons le bâtiment et ses abords.',
      'Le calendrier est construit autour de votre date de mise en exploitation.',
    ],
    expertises: expertisesBatiment,
    vedette: true,
  },
  {
    slug: 'terrassement',
    activite: 'travaux-publics',
    nom: 'Terrassement',
    resume: 'Plateformes, fouilles, démolition et évacuation.',
    titre: 'Un terrain **prêt à bâtir**',
    texte: [
      'Nous réalisons les plateformes de bâtiments, les fouilles en pleine masse et les soutènements provisoires.',
      'Les matériaux extraits sont triés et réemployés chaque fois que leur qualité le permet.',
    ],
    expertises: expertisesTp,
    vedette: true,
  },
  {
    slug: 'voirie-reseaux',
    activite: 'travaux-publics',
    nom: 'Voirie et réseaux',
    resume: 'Viabilisation de lotissements, voiries, parkings et réseaux enterrés.',
    titre: 'Des rues et des réseaux **qui tiennent**',
    texte: [
      'De la tranchée à l’enrobé, nous livrons des voiries complètes pour les communes et les aménageurs.',
      'Les contrôles de compactage et d’étanchéité sont remis avec le dossier de fin de chantier.',
    ],
    expertises: expertisesTp,
    vedette: true,
  },
  {
    slug: 'rehabilitation',
    activite: 'renovation',
    nom: 'Réhabilitation',
    resume: 'Reprise de structure, restructuration intérieure et mise aux normes.',
    titre: 'Transformer **sans tout démolir**',
    texte: [
      'Reprises en sous-œuvre, ouvertures de murs porteurs, planchers neufs : nous modifions la structure en sécurité.',
      'Le diagnostic initial fixe ce qui est conservé, renforcé ou remplacé.',
    ],
    expertises: expertisesBatiment,
    vedette: true,
  },
  {
    slug: 'extension-surelevation',
    activite: 'renovation',
    nom: 'Extension et surélévation',
    resume: 'Agrandir un bâtiment existant, au sol ou en hauteur.',
    titre: 'Gagner de la place **là où vous êtes**',
    texte: [
      'Nous vérifions d’abord ce que les fondations et la structure peuvent porter.',
      'Les travaux sont phasés pour que le bâtiment reste occupé autant que possible.',
    ],
    expertises: expertisesBatiment,
  },
  {
    slug: 'lotissements',
    activite: 'lotissements-terrains',
    nom: 'Lotissements',
    resume: 'Des terrains découpés, desservis et bornés, du plan d’ensemble à la remise des lots.',
    titre: 'Un quartier **pensé avant d’être construit**',
    texte: [
      'Nous concevons et aménageons des lotissements : découpage des lots, rues, réseaux et espaces communs.',
      'Les travaux d’aménagement sont réalisés par nos propres équipes de travaux publics.',
    ],
    expertises: expertisesLotissement,
    vedette: true,
  },
  {
    slug: 'vente-de-terrains',
    activite: 'lotissements-terrains',
    nom: 'Vente de terrains',
    resume: 'Des terrains à bâtir proposés à la vente, pour les particuliers et les professionnels.',
    titre: 'Votre terrain, **acheté en confiance**',
    texte: [
      'Nous vendons des terrains à bâtir, dans nos lotissements et en dehors.',
      'Vous achetez à l’entreprise qui a aménagé le terrain, et qui peut ensuite y construire avec vous.',
    ],
    expertises: expertisesVente,
    vedette: true,
  },
];
