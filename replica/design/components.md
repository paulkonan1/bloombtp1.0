# Composants : site BLOOM BTP

Tokens : `tokens.json` (source), `tokens.css` (généré par `npm run tokens`). Pas de Tailwind : les composants lisent les variables CSS `--color-*`, `--space-*`, `--text-*`. Aucune valeur brute dans un composant.

Ce qui est repris de l'original : le système (fond clair, grandes surfaces sombres, un seul accent, angles droits, capitales espacées pour les libellés, très grands titres). Ce qui ne l'est pas : son orange, son logo en pastille, ses photos, ses textes. Les couleurs viennent du logo de BLOOM BTP (bleu marine, bleu ciel, bleu nuit, gris). Le logo est posé sur fond blanc dans l'en-tête et le pied de page, car son bleu marine ne se lit pas sur les surfaces sombres. Icônes : Lucide (licence ISC), tracées en SVG en ligne.

Mesures relevées sur les captures : largeur utile 1256 px, marges 88 px (16 px en mobile), en-tête 104 px, grille de cartes en 2 colonnes avec 16 px d'écart, espacements sur base 4.

```
Bouton
  variantes  plein (fond ink), clair (fond bg sur surface sombre), accent, lien fléché
  tailles    md 48px, sm 40px
  états      repos, survol, actif, focus-visible (contour 2px accent, décalé 2px), désactivé, envoi en cours
  tokens     texte xs en capitales, tracking label, radius none
  a11y       vrai <button> ou <a> ; pendant l'envoi, aria-busy et libellé conservé
  sur        tous

En-tête
  variantes  transparent sur visuel (texte on-ink), plein (fond bg, texte text), mobile (logo et burger)
  états      repos, lien survolé (trait accent dessous), page courante (aria-current), menu ouvert
  tokens     hauteur header / header-sm, texte xs capitales
  a11y       <header> et <nav aria-label>, lien d'évitement en premier, ordre de tabulation visuel
  sur        tous

Méga-menu
  variantes  liste et photo (bureau), accordéon plein écran (mobile)
  états      fermé, ouvert, lien survolé, focus
  a11y       bouton avec aria-expanded et aria-controls ; Échap ferme et rend le focus ; clic extérieur ferme ;
             en mobile le fond de page est inerte
  sur        tous

Bandeau titre
  variantes  avec ou sans sur-titre ; titre fixe (défaut) ou défilant décoratif
  tokens     fond ink, voile sombre sur la photo, titre 2xl à display, texte on-ink
  a11y       un seul <h1> ; les répétitions décoratives sont aria-hidden
  sur        S02 à S13

Titre animé (accueil)
  états      rotation des mots, figé si prefers-reduced-motion
  a11y       le <h1> porte une phrase complète lisible ; les mots tournants sont aria-hidden
  sur        S01

Bandeau défilant
  états      défilement, figé si prefers-reduced-motion
  a11y       texte réel une fois, copies aria-hidden
  sur        S01

Carrousel
  variantes  immersif sur fond sombre (produits), cartes (réalisations liées)
  états      début (précédent désactivé), milieu, fin (suivant désactivé), glissé au doigt
  tokens     fond ink, boutons ronds accent-bright, barre de progression
  a11y       <section aria-roledescription="carrousel"> avec libellé ; liste défilante native (scroll-snap) ;
             boutons précédent et suivant nommés ; flèches du clavier ; lien « passer le carrousel »
  sur        S01, S03, S04, S05

Carte réalisation
  états      repos, survol (zoom léger de la photo), focus, sans photo (aplat surface et nom)
  tokens     photo 4:3, cartouche bg posé sur la photo, nom lg, lieu sm text-muted
  a11y       un seul lien par carte ; alt décrivant la photo ; nom long sur 2 lignes puis coupé
  sur        S02, S03, S05

Panneau de filtres
  états      fermé, ouvert, option cochée, filtres actifs (compteur), aucun résultat
  tokens     fond surface, séparateurs border
  a11y       bouton aria-expanded ; cases à cocher dans <fieldset> avec <legend> ;
             le nombre de résultats est annoncé (aria-live polite)
  sur        S02, S08

Faits clés
  tokens     libellé xs capitales tracking label, valeur sm ; rangée, puis 2 colonnes en mobile
  a11y       <dl>
  sur        S03, S09

Chiffres clés
  tokens     valeur 2xl, unité sm soulignée d'un trait accent, séparateurs border
  a11y       <dl> ; la valeur et son unité se lisent ensemble
  sur        S01, S03, S10, S11, S13

Bloc texte et image
  variantes  image à droite, image à gauche ; sans image
  tokens     titre xl (mots forts en 700), texte base, largeur de texte text
  a11y       image après le texte dans l'ordre du document
  sur        S03, S04, S05, S11, S13

Galerie
  états      vignettes, visionneuse ouverte, première et dernière image
  a11y       vignettes = boutons ; visionneuse en <dialog> (focus piégé, Échap) ; flèches du clavier
  sur        S03

Onglets
  variantes  expertises, années (frise)
  états      actif (trait accent), inactif, focus
  a11y       role tablist / tab / tabpanel, flèches gauche et droite, un seul onglet tabulable
  sur        S05, S11, S12

Bandeau contact
  variantes  encart sombre dans la page, version pied de page
  tokens     fond ink, titre xl capitales, bouton clair
  sur        presque tous

Champ de formulaire
  variantes  texte, email, téléphone, liste, zone de texte, case à cocher
  états      vide, focus, rempli, erreur (bordure et message danger), désactivé
  tokens     trait bas border-input, libellé sm, message d'erreur sm danger
  a11y       <label> lié ; obligatoire indiqué en toutes lettres ; erreur liée par aria-describedby et aria-invalid ;
             à l'échec, le focus va au résumé des erreurs ; autocomplete renseigné
  sur        S06, S07

État du formulaire
  variantes  succès, échec d'envoi, résumé d'erreurs
  a11y       role status (succès) ou alert (échec)
  sur        S06, S07

Carte lien
  tokens     fond surface, titre lg, flèche accent
  sur        S06, S07, S13

Carte actualité
  états      repos, survol, sans image
  tokens     image 16:9, date xs, titre lg
  sur        S01, S08, S09

Pied de page
  tokens     fond ink, titres xs capitales, liens sm on-ink-muted, séparateur border-ink
  a11y       <footer>, <nav aria-label="Pied de page">
  sur        tous

État vide
  tokens     texte md text-muted, action en bouton
  sur        S02, S08 (aucun résultat), collections sans contenu

Page d'erreur
  sur        S15
```
