# Carte de reconnaissance : site Bouygues Construction (web)

Périmètre : le site vitrine public en français (accueil, activités, réalisations, engagements, présence, institutionnel, actualités, contact). Structure et parcours uniquement.
Pour : le site de BLOOM BTP, sous sa propre marque, avec ses propres textes et ses propres photographies.
Date : 2026-11-28

Hypothèses de périmètre posées sans validation explicite : plateforme web seule, version française seule, usage pour l'entreprise BLOOM BTP elle-même. À corriger si faux.

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | accueil | https://www.bouygues-construction.com/fr | lu à 1440 px et 390 px |
| 2 | liste des réalisations | https://www.bouygues-construction.com/fr/realisations | 268 fiches, filtres pays et produits |
| 3 | fiche réalisation | https://www.bouygues-construction.com/fr/activites/tertiaire/bureaux/51-53-boulevard-haussmann-paris | une fiche lue |
| 4 | page activité | https://www.bouygues-construction.com/fr/activites/residentiel | une activité lue sur 14 |
| 5 | page produit | https://www.bouygues-construction.com/fr/activites/residentiel/logements-neufs | un produit lu |
| 6 | contact projet | https://www.bouygues-construction.com/fr/nous-contacter/vous-avez-un-projet | formulaire lu, non envoyé |
| 7 | contact question | https://www.bouygues-construction.com/fr/nous-contacter/vous-avez-une-question | formulaire lu, non envoyé |
| 8 | actualités | https://www.bouygues-construction.com/fr/nous-connaitre/actualites | liste et filtres |
| 9 | article | https://www.bouygues-construction.com/fr/nous-connaitre/actualites/chu-yopougon-cote-d-ivoire | un article lu |
| 10 | implantations | https://www.bouygues-construction.com/fr/notre-presence/implantations | carte du monde |
| 11 | en bref | https://www.bouygues-construction.com/fr/nous-connaitre/en-bref | page institutionnelle type |
| 12 | histoire | https://www.bouygues-construction.com/fr/nous-connaitre/notre-histoire | frise chronologique |
| 13 | engagement | https://www.bouygues-construction.com/fr/engagements/exigence-environnementale | une page lue sur 4 |

Non lus : les 13 autres activités, les autres produits, gouvernance, vision, expertises, modèle, filiales, plan du site, pages légales, version anglaise, portail carrières (domaine séparé). Leur structure est déduite du menu et des pages sœurs. Aucun centre d'aide, tarif, journal des versions ni API : c'est un site vitrine. Les mentions légales et les CGA du site n'ont pas été lues ; par défaut, tout son contenu (textes, photos, logo, marque) est traité comme protégé et n'est pas repris.

Limites des captures : les pages animent leurs blocs au défilement, donc plusieurs captures pleine page montrent des zones vides (accueil surtout). La structure a été relevée dans le contenu de la page, pas dans l'image.

## Boucle principale

Un prospect découvre ce que l'entreprise sait construire, vérifie par des réalisations concrètes, puis envoie une demande de projet.

## Écrans

| ID | écran | route | rôle | composants clés | états vus |
| --- | --- | --- | --- | --- | --- |
| S01 | Accueil | `/` | donner la promesse et orienter vers les 3 sorties : activités, contact, emploi | en-tête transparent sur le visuel, titre animé à mots tournants, bloc d'introduction avec lien, carrousel immersif de produits, bandeau de texte défilant, 4 blocs « différences » image et texte, bandeau contact avec choix du pays, 3 dernières actualités, bloc emploi, pied de page | rempli, bandeau cookies, méga-menu ouvert, mobile |
| S02 | Liste des réalisations | `/realisations` | parcourir et filtrer les projets | bandeau titre défilant, panneau de filtres repliable (pays, familles de produits dépliables), compteur de résultats, grille de cartes en 2 colonnes (photo, nom, ville et pays) | rempli, filtres fermés, filtres ouverts. Non vus : zéro résultat, chargement |
| S03 | Fiche réalisation | `/activites/{activité}/{produit}/{projet}` | prouver le savoir-faire sur un projet | bandeau avec nom du produit au-dessus du titre, rangée de faits clés (lieu, maître d'ouvrage, maître d'œuvre, livraison, entreprise), 2 blocs texte et image alternés, chiffres clés, galerie, carrousel de réalisations liées, bandeau contact, bloc emploi | rempli. Vignettes de galerie vides avant chargement |
| S04 | Page activité | `/activites/{activité}` | présenter un secteur et ses produits | bandeau titre, introduction, carrousel de produits, bloc texte, bandeau contact (transmet l'activité d'origine), bloc emploi | rempli |
| S05 | Page produit | `/activites/{activité}/{produit}` | détailler une offre | bandeau titre, introduction en 2 colonnes, onglets d'expertises (5 étapes), bandeau contact, blocs éditoriaux, carrousel de réalisations du produit, bloc emploi | rempli, un onglet actif |
| S06 | Contact, demande de projet | `/nous-contacter/vous-avez-un-projet` | recueillir un prospect qualifié | carte lien vers l'espace carrières, formulaire (pays, prénom, nom, email, téléphone avec indicatif, société, fonction, activité, message, consentement), carte lien vers l'autre formulaire | vide, pays prérempli par `?country=`. Non vus : erreurs, envoi réussi |
| S07 | Contact, question générale | `/nous-contacter/vous-avez-une-question` | recueillir les demandes hors projet | même formulaire, le champ activité remplacé par « vous êtes » (11 statuts) | vide |
| S08 | Liste des actualités | `/nous-connaitre/actualites` | suivre l'entreprise | article à la une, filtres par catégorie (actualité, communiqué), grille de cartes, liens vers les archives annuelles | rempli |
| S09 | Article | `/nous-connaitre/actualites/{article}` | lire une actualité | faits clés (date, auteur, catégorie), titre, chapô, corps, image, « à lire aussi » | rempli |
| S10 | Implantations | `/notre-presence/implantations` | montrer où l'entreprise intervient | carte cliquable, sélecteur de pays, chiffres clés | rempli. Non vu : pays sélectionné |
| S11 | Page institutionnelle | `/nous-connaitre/en-bref` et pages sœurs (vision, expertises, gouvernance, modèle, filiales) | présenter l'entreprise | bandeau titre, blocs texte et image, chiffres clés, onglets de métiers, cartes « différences », vidéo, bloc emploi | rempli |
| S12 | Histoire | `/nous-connaitre/notre-histoire` | raconter le parcours | frise par périodes, boutons d'années qui changent le contenu | rempli, une année active |
| S13 | Page engagement | `/engagements/{engagement}` | détailler un engagement | bandeau titre, blocs éditoriaux, chiffres clés, bandeau « une question », 3 cartes d'actions | rempli |
| S14 | Pages légales et plan du site | `/mentions-legales`, `/politique-confidentialite`, `/accessibilite`, `/plan-du-site` | obligations légales | texte long, liste de liens | non lues |
| S15 | Page introuvable | toute route inconnue | rattraper une erreur | message et retour à l'accueil | non vue, à construire quand même |

Gabarit commun à tous les écrans : en-tête (4 liens à gauche, logo au centre, 3 liens et langue à droite ; méga-menu avec liste et photo ; menu burger en mobile), bandeau cookies, pied de page (rappel contact, plan en colonnes, réseaux sociaux, liens légaux).

## Parcours

```
F01 Un prospect envoie une demande de projet
    S01 -> S04 -> S05 -> S03 -> S06 -> confirmation
    clics du chemin nominal : 6 (menu, activité, produit, projet, contactez-nous, envoyer)
    raccourci : S01 bandeau contact -> S06 -> envoyer, 2 clics
    cas limites : champ obligatoire vide, email invalide, consentement non coché,
                  double envoi, envoi en échec, robot (champ piège présent)

F02 Un visiteur cherche une réalisation proche de son besoin
    S01 -> S02 -> ouvrir filtres -> choisir -> valider -> S03
    clics : 5
    cas limites : aucun résultat, filtres gardés au retour arrière, lien partageable avec filtres

F03 Un visiteur vérifie le sérieux de l'entreprise
    S01 -> S11 -> S12 ou S13
    clics : 2 à 3

F04 Un visiteur lit une actualité
    S01 -> S09, ou S01 -> S08 -> filtre -> S09
    clics : 1 à 3

F05 Un candidat cherche une offre
    S01 bloc emploi -> saisie -> site carrières externe (nouvel onglet)
    clics : 1

F06 Une personne hors projet pose une question
    pied de page -> S07 -> envoyer
    clics : 2
```

## Composants

| composant | variantes | états | utilisé sur |
| --- | --- | --- | --- |
| En-tête | transparent sur visuel, plein au défilement, mobile avec burger | repos, lien survolé, menu ouvert | tous |
| Méga-menu | liste et photo | fermé, ouvert, lien survolé | tous |
| Bouton | plein sombre, plein clair, lien souligné | repos, survol, focus, désactivé | tous |
| Bandeau titre | image, titre défilant, sur-titre facultatif | rempli | S02 à S13 |
| Titre animé | mots tournants | animation, animation réduite | S01 |
| Bandeau de texte défilant | une phrase répétée | animation, animation réduite | S01 |
| Carrousel immersif | produits, réalisations liées | début, milieu, fin, glissé | S01, S03, S04, S05 |
| Carte réalisation | photo, nom, lieu | repos, survol | S02 |
| Panneau de filtres | pays et produits, catégories | fermé, ouvert, groupe déplié, filtres actifs | S02, S08 |
| Faits clés | 3 à 5 paires libellé et valeur | rempli | S03, S09 |
| Chiffres clés | 3 ou 4 valeurs avec unité | rempli | S03, S10, S11, S13 |
| Bloc texte et image | image à gauche, image à droite | rempli | S03, S04, S05, S11, S13 |
| Galerie | vignettes, visionneuse | chargement, rempli, visionneuse ouverte | S03 |
| Onglets | expertises, métiers, années | onglet actif, inactif, focus | S05, S11, S12 |
| Bandeau contact | avec choix du pays, simple | repos | presque tous |
| Champ de formulaire | texte, email, téléphone, liste, zone de texte, case à cocher | vide, focus, rempli, erreur, désactivé | S06, S07 |
| Sélecteur d'activité | liste à choix | fermé, ouvert, choisi | S06 |
| Carte lien | titre, texte, flèche | repos, survol | S06, S07 |
| Carte actualité | image, titre | repos, survol | S01, S08, S09 |
| Carte interactive | pays actifs, pays inactifs | repos, pays survolé, pays choisi | S10 |
| Bloc emploi | 2 champs et bouton sur photo | repos | S01, S03, S04, S05, S11 |
| Lecteur vidéo | vignette avec bouton | repos, lecture | S11 |
| Bandeau cookies | 3 actions | affiché, masqué | tous |
| Pied de page | bureau, mobile | repos | tous |

## Modèle de données déduit

```
Activite      id, slug, nom, introduction, texte, image
              preuve : menu, S04
              confiance : haute

Produit       id, activite_id, slug, nom, resume, image, introduction,
              expertises (liste ordonnée : titre, texte), mis_en_avant
              preuve : S04 carrousel, S05 onglets, carrousel de S01
              confiance : haute

Realisation   id, produit_id, slug, nom, ville, pays, maitre_ouvrage, maitre_oeuvre,
              date_livraison, entreprise, sections (titre, texte, image),
              chiffres (valeur, unité), galerie (images), image_couverture
              preuve : S02 cartes, S03
              confiance : haute

Actualite     id, slug, titre, chapo, corps, image, date, auteur,
              categorie (actualité | communiqué), a_la_une
              preuve : S08, S09
              confiance : haute

PageEditoriale  id, slug, rubrique, titre, blocs (json)
              preuve : S11, S12, S13
              confiance : moyenne (la forme exacte des blocs est une supposition)

JalonHistoire id, annee, periode, titre, texte, image
              preuve : S12
              confiance : moyenne

Implantation  id, pays, filiales, texte
              preuve : S10
              confiance : supposition (état « pays choisi » non vu)

DemandeContact  id, type (projet | question), pays, prenom, nom, email, telephone,
              societe, fonction, activite_id ou statut, message, consentement,
              page_origine, cree_le
              preuve : S06, S07, paramètres country et from du lien contact
              confiance : haute
```

Relations : Activite 1-n Produit, Produit 1-n Realisation, Activite 1-n DemandeContact (facultatif).

## Matrice des fonctionnalités

Voir `features.csv`. Must : 17, should : 12, could : 7, skip : 5.

## Hors périmètre (ne peut pas ou ne doit pas être repris)

- Le nom, le logo, les couleurs de marque, le slogan et tous les textes de Bouygues Construction.
- Toutes ses photographies et vidéos. BLOOM BTP fournit ses propres vraies photos (aucune image de synthèse).
- Ses 268 réalisations, ses chiffres, son histoire, ses actualités : ce sont ses données.
- Son portail carrières, outil externe sur un autre domaine.
- Son outil de gestion des prospects derrière les formulaires.
- La police d'écriture si elle est sous licence : en choisir une libre.

## Taille

Écrans : 15. Parcours : 6. Entités : 8.
Points durs : le contenu réel de BLOOM BTP (photos et projets à fournir), les carrousels et animations accessibles au clavier et en mouvement réduit, l'envoi fiable du formulaire avec protection anti-robots.
Taille : M. Deux à trois semaines pour le site complet ; une semaine si l'on retire carte, histoire et actualités.

Écart d'échelle à trancher avant l'architecture : l'original sert un groupe mondial (14 activités, plus de 50 pays, 2 langues). Pour une entreprise de la taille de BLOOM BTP, la liste des pays, la carte du monde et le sélecteur de langue n'ont probablement pas de sens ; ils sont classés « could ».
