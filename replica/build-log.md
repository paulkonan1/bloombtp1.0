# Journal de construction : site BLOOM BTP

Vérifié sur chaque écran le 2026-11-28, à 1440 px et 390 px : aucun débordement horizontal, un seul titre principal, aucune image sans texte alternatif, aucune erreur de script. Captures dans `replica/clone-screens/`.

Vérifié au clavier et à la souris : lien d'évitement, méga-menu (Entrée, Tab, Échap, retour du focus), menu mobile, carrousel, onglets (flèches), filtres (adresse, rechargement, effacement), formulaire (erreurs, correction en direct, échec, succès, préremplissage de l'activité).

Non vérifié : lecteur d'écran réel, navigateurs autres que Chromium, visionneuse de la galerie avec de vraies photos, comportement sans JavaScript (le formulaire ne peut pas partir sans lui).

| ID | date | état | manque | plus dur que prévu |
| --- | --- | --- | --- | --- |
| Gabarit | 2026-11-28 | fait | photo dans le méga-menu ; logo définitif | garder un ordre de tabulation correct avec le logo centré et les panneaux du menu |
| S01 Accueil | 2026-11-28 | partiel | photo ou vidéo de fond | |
| S02 Réalisations | 2026-11-28 | fait | filtre par région | |
| S03 Fiche réalisation | 2026-11-28 | fait | vraies photos à fournir | |
| S04 Activité | 2026-11-28 | fait | | |
| S05 Produit | 2026-11-28 | fait | | |
| S06 Contact projet | 2026-11-28 | partiel | essai contre de vrais comptes Supabase et Resend (voir `backend.md`) | |
| S07 Contact question | 2026-11-28 | partiel | même essai réel | |
| S08 Actualités | 2026-11-28 | fait | pagination, inutile sous une vingtaine d'articles | |
| S09 Article | 2026-11-28 | fait | | |
| S10 Zones d'intervention | 2026-11-28 | partiel | pas de carte ; liste de zones à la place | |
| S11 Pages entreprise | 2026-11-28 | fait | vidéo | |
| S12 Histoire | 2026-11-28 | partiel | navigation par année | |
| S13 Engagements | 2026-11-28 | fait | | |
| S14 Légal et plan du site | 2026-11-28 | partiel | mentions à compléter par l'entreprise | |
| S15 Page introuvable | 2026-11-28 | fait | | |
| Administration des photos (`/admin`) | 2026-11-28 | partiel | accès en ligne avec mot de passe ; aujourd'hui limitée à l'ordinateur local | réduire et nettoyer les images à l'envoi (rotation, données GPS) |

## Écarts par rapport au plan

- Tout le contenu est un exemple : activités, produits, chantiers, chiffres (« 00 »), coordonnées. Un bandeau « Maquette » s'affiche et le site demande aux moteurs de ne pas l'indexer tant que `contenuExemple` vaut `true` dans `src/data/site.ts`.
- Aucune photographie. La règle du projet interdit les images de synthèse et je n'ai aucune photo réelle : chaque emplacement affiche « Photographie à venir ». C'est le plus gros manque visuel, le site d'origine reposant presque entièrement sur ses photos.
- Le contenu vit dans `src/data/*.ts` et non dans des collections Markdown comme prévu dans `architecture.md` : plus simple pour la couche factice. Les écrans n'importent que `src/data/index.ts`, donc le passage à une autre source ne les touche pas.
- Les photos se référencent par chemin sous `public/photos/` ; l'optimisation automatique des images n'est pas branchée.
- Page `/design` des primitives non construite : les composants ont été vérifiés directement dans les écrans.
- Un seul commit pour les écrans S02 et S07 à S15, au lieu d'un par écran.
- Seuils d'écran (768 et 1100 px) écrits en dur dans les media queries : une variable CSS ne peut pas les porter.
