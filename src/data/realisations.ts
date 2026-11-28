import type { Realisation } from './types';

// Projets d'exemple : à remplacer par les vrais chantiers de BLOOM BTP et leurs photographies.
// Tant qu'aucune photo réelle n'est fournie, `couverture` et `galerie` restent vides :
// les composants affichent alors un emplacement neutre.
const base = {
  maitreOuvrage: 'Nom du client',
  maitreOeuvre: 'Nom de l’architecte',
  galerie: [],
};

export const realisations: Realisation[] = [
  {
    ...base,
    slug: 'residence-exemple-24-logements',
    produit: 'logements-collectifs',
    nom: 'Résidence de 24 logements',
    ville: 'Ville',
    region: 'Zone principale',
    livraison: '2025-06',
    resume: 'Deux bâtiments de trois étages autour d’un jardin partagé.',
    sections: [
      {
        titre: 'Deux bâtiments, **un jardin au milieu**',
        texte: [
          'Le terrain étroit imposait de construire en limite de propriété. Les deux bâtiments ont été montés l’un après l’autre pour garder un accès chantier unique.',
          'Les planchers ont été coulés sur prédalles afin de tenir un rythme d’un niveau toutes les trois semaines.',
        ],
      },
      {
        titre: 'Un chantier **en cœur de quartier**',
        texte: [
          'Les livraisons étaient regroupées en dehors des heures d’entrée et de sortie de l’école voisine.',
          'Un affichage hebdomadaire informait les riverains des phases bruyantes à venir.',
        ],
      },
    ],
    chiffres: [
      { valeur: '24', unite: 'logements' },
      { valeur: '1 850', unite: 'm² de plancher' },
      { valeur: '14', unite: 'mois de travaux' },
    ],
  },
  {
    ...base,
    slug: 'maison-exemple-ossature-mixte',
    produit: 'maisons-individuelles',
    nom: 'Maison à ossature mixte',
    ville: 'Ville',
    region: 'Zone principale',
    livraison: '2024-11',
    resume: 'Soubassement béton et étage en bois sur un terrain en pente.',
    sections: [
      {
        titre: 'S’asseoir **dans la pente**',
        texte: [
          'Le niveau bas est encastré dans le terrain et sert de soutènement. L’étage en ossature bois a été levé en quatre jours.',
        ],
      },
    ],
    chiffres: [
      { valeur: '165', unite: 'm² habitables' },
      { valeur: '9', unite: 'mois de travaux' },
    ],
  },
  {
    ...base,
    slug: 'atelier-exemple-1200-m2',
    produit: 'batiments-professionnels',
    nom: 'Atelier de production de 1 200 m²',
    ville: 'Ville',
    region: 'Zone étendue',
    livraison: '2025-02',
    resume: 'Dallage industriel, charpente métallique et bureaux en mezzanine.',
    sections: [
      {
        titre: 'Un dallage **sans joint dans les allées**',
        texte: [
          'Le calepinage des joints a été dessiné avec l’exploitant pour qu’aucun ne tombe sous le passage des chariots.',
        ],
      },
    ],
    chiffres: [
      { valeur: '1 200', unite: 'm² de dallage' },
      { valeur: '7', unite: 'mois de travaux' },
    ],
  },
  {
    ...base,
    slug: 'plateforme-exemple-lotissement',
    produit: 'terrassement',
    nom: 'Plateformes d’un lotissement de 18 lots',
    ville: 'Ville',
    region: 'Zone principale',
    livraison: '2024-07',
    resume: 'Décapage, mise à niveau et bassin de rétention.',
    sections: [
      {
        titre: 'Réemployer **la terre du site**',
        texte: [
          'Les déblais des voiries ont servi à remblayer les lots bas. Seule la terre végétale en excédent a quitté le chantier.',
        ],
      },
    ],
    chiffres: [
      { valeur: '6 400', unite: 'm³ déplacés' },
      { valeur: '18', unite: 'lots livrés' },
    ],
  },
  {
    ...base,
    slug: 'voirie-exemple-rue-commercante',
    produit: 'voirie-reseaux',
    nom: 'Requalification d’une rue commerçante et de ses réseaux humides',
    ville: 'Ville',
    region: 'Zone principale',
    livraison: '2025-09',
    resume: 'Réseaux neufs, trottoirs élargis et chaussée refaite, commerces ouverts.',
    sections: [
      {
        titre: 'Travailler **commerces ouverts**',
        texte: [
          'La rue a été traitée par tronçons de quarante mètres. Chaque commerce a gardé un accès piéton pendant toute la durée des travaux.',
        ],
      },
    ],
    chiffres: [
      { valeur: '320', unite: 'mètres de rue' },
      { valeur: '5', unite: 'tronçons' },
    ],
  },
  {
    ...base,
    slug: 'rehabilitation-exemple-ancienne-ecole',
    produit: 'rehabilitation',
    nom: 'Ancienne école transformée en logements',
    ville: 'Ville',
    region: 'Zone étendue',
    livraison: '2023-12',
    resume: 'Huit logements créés dans un bâtiment en pierre du début du siècle dernier.',
    sections: [
      {
        titre: 'Garder **les murs, changer le reste**',
        texte: [
          'Les façades et les refends en pierre ont été conservés. Les planchers bois, trop fatigués, ont été remplacés par des planchers collaborants.',
        ],
      },
    ],
    chiffres: [
      { valeur: '8', unite: 'logements' },
      { valeur: '620', unite: 'm² réhabilités' },
    ],
  },
  {
    ...base,
    slug: 'surelevation-exemple-immeuble-bureaux',
    produit: 'extension-surelevation',
    nom: 'Surélévation d’un immeuble de bureaux',
    ville: 'Ville',
    region: 'Zone principale',
    livraison: '2025-04',
    resume: 'Un étage ajouté en structure légère, bureaux occupés.',
    sections: [
      {
        titre: 'Un étage de plus, **sans fermer**',
        texte: [
          'La structure légère a été préfabriquée puis posée à la grue en deux week-ends, bureaux fermés.',
        ],
      },
    ],
    chiffres: [
      { valeur: '280', unite: 'm² ajoutés' },
      { valeur: '2', unite: 'week-ends de levage' },
    ],
  },
];
