# Architecture : site BLOOM BTP (reconstruction des fonctions d'un site vitrine de constructeur)

Source : `replica/recon.md` et `replica/features.csv`.

## Pile technique

| couche | choix | pourquoi |
| --- | --- | --- |
| web | Astro 5 + TypeScript, sortie statique | un site vitrine n'a pas besoin d'application côté navigateur ; pages HTML rapides, composants partagés pour l'en-tête et le pied de page |
| style | CSS natif avec variables (tokens de replica-design) | aucun outil en plus ; les tokens restent la seule source des couleurs et des tailles |
| interactivité | petits scripts TypeScript sans bibliothèque (menu, carrousel, onglets, filtres, galerie) | cinq comportements simples ; une bibliothèque pèserait plus que le site |
| contenu | collections de contenu Astro : fichiers Markdown et JSON dans `src/content/`, validés par schéma | pas de base à administrer ; ajouter un projet revient à ajouter un fichier et des photos |
| base de données | Postgres sur Supabase, une seule table | seules les demandes de contact sont des données saisies par des visiteurs ; les garder en base évite d'en perdre si l'email échoue |
| authentification | aucune | aucun espace connecté dans le périmètre |
| paiement | aucun | hors périmètre |
| email | Resend | notifier BLOOM BTP à chaque demande et accuser réception au visiteur |
| tâches | aucune | rien de planifié |
| fichiers | photos dans le dépôt, optimisées par Astro à la construction | volume faible ; pas de stockage externe à gérer |
| hébergement | Vercel (adaptateur Astro, une fonction serveur pour le formulaire) | déploiement à chaque envoi de code, domaine et HTTPS gérés |

Une seule base. Aucun service séparé. Tant que replica-backend n'a pas tourné, une couche de données factice (`src/data/`) expose les mêmes fonctions et l'envoi du formulaire est simulé.

## Schéma

Tables : 1. Règles d'accès : sécurité au niveau des lignes activée, aucune politique publique ; seule la fonction serveur écrit, avec la clé de service gardée côté serveur. Le SQL est dans `replica/schema.sql`.

Le reste du modèle déduit vit en collections de contenu :

| collection | format | champs | lien |
| --- | --- | --- | --- |
| `activites` | Markdown | nom, ordre, résumé, image, texte | |
| `produits` | Markdown | nom, activité, résumé, image, introduction, expertises (titre, texte), mis en avant, ordre | activité |
| `realisations` | Markdown | nom, produit, ville, région, maître d'ouvrage, maître d'œuvre, livraison, sections, chiffres, galerie, couverture, mise en avant | produit |
| `actualites` | Markdown | titre, date, auteur, catégorie, chapô, image, à la une | |
| `pages` | Markdown | titre, rubrique (entreprise, engagement, légal), blocs | |
| `jalons` | JSON | année, période, titre, texte, image | |
| `site` | JSON | nom, coordonnées, réseaux, chiffres clés, zones d'intervention | |

Les slugs viennent du nom de fichier. Un produit sans activité existante ou une réalisation sans produit existant fait échouer la construction : c'est la contrainte d'intégrité.

## API

| méthode chemin | rôle | qui | entrée | sortie | parcours |
| --- | --- | --- | --- | --- | --- |
| `POST /api/contact` | valide, enregistre la demande, envoie les deux emails | public, limité en débit | type, prénom, nom, email, téléphone, société, fonction, activité ou statut, message, consentement, page d'origine, champ piège, jeton d'idempotence | 200 `{ok}`, 422 erreurs par champ, 429, 500 | F01, F06 |

Toutes les autres routes sont des pages générées à la construction :

| route | écran | parcours |
| --- | --- | --- |
| `/` | S01 | F01 à F05 |
| `/realisations` | S02 | F02 |
| `/activites/[activite]` | S04 | F01 |
| `/activites/[activite]/[produit]` | S05 | F01 |
| `/activites/[activite]/[produit]/[projet]` | S03 | F01, F02 |
| `/contact/projet`, `/contact/question` | S06, S07 | F01, F06 |
| `/actualites`, `/actualites/[article]` | S08, S09 | F04 |
| `/entreprise/[page]`, `/entreprise/histoire` | S11, S12 | F03 |
| `/engagements/[engagement]` | S13 | F03 |
| `/zones-intervention` | S10 | F03 |
| `/mentions-legales`, `/confidentialite`, `/plan-du-site` | S14 | |
| `404` | S15 | |

Les filtres de S02 et S08 s'appliquent dans le navigateur et s'écrivent dans l'adresse (`?produit=`), pour qu'un lien filtré se partage et survive au retour arrière.

Webhooks entrants : aucun. Webhooks sortants : aucun. Tâches : aucune.

## Les points qui piquent

- idempotence : un double clic ou un rechargement ne doit pas créer deux demandes ; jeton unique généré à l'affichage du formulaire, index unique en base.
- robots : champ piège invisible, délai minimal entre affichage et envoi, limite par adresse IP. Pas de captcha tant que le spam ne le justifie pas.
- délivrabilité : domaine d'envoi vérifié (SPF, DKIM) avant mise en ligne ; l'adresse du visiteur va en « répondre à », jamais en expéditeur.
- ordre des écritures : enregistrer d'abord, envoyer l'email ensuite ; un email en échec ne fait pas perdre la demande, il est noté dans la ligne.
- données personnelles : consentement obligatoire et horodaté, durée de conservation à fixer (proposition : 3 ans), suppression sur demande par l'email.
- poids des images : photos sources lourdes ; tailles multiples et formats modernes générés à la construction, chargement différé hors premier écran.
- mouvement : titre animé, bandeau défilant et carrousels s'arrêtent avec « réduire les animations » ; les carrousels restent utilisables au clavier.
- fuseaux horaires : une seule date par contenu, sans heure ; sans objet.
- recherche, temps réel, hors ligne, multi-entités : sans objet.

## Ordre de construction

1. Tranche verticale : S01 (version nue) -> S04 -> S05 -> S03 -> S06 avec envoi simulé. Collections `activites`, `produits`, `realisations`, `site`. Route `POST /api/contact` factice.
2. Must : gabarit complet (en-tête, méga-menu, menu mobile, pied de page), S01 complet, S02 avec filtre par produit, galerie de S03, validation de S06, S14.
3. Should : S07, S08, S09, S11, S13, S15, réalisations liées, bandeau défilant, bandeau cookies si des traceurs sont posés.
4. Could : S12, vidéo, filtre par région, S10 en version locale, plan du site.
5. Corrections issues de replica-entrepreneur, une fois lancé.

## Décisions prises par défaut, à confirmer

- Carte du monde, liste de 250 pays et sélecteur de langue retirés ; S10 devient une page « zones d'intervention » à l'échelle locale.
- Recherche d'offres d'emploi remplacée par un simple bloc de candidature vers le formulaire de question.
- Le nombre d'activités et de produits suit l'offre réelle de BLOOM BTP, pas les 14 de l'original.
