# Backend : site BLOOM BTP

Périmètre : un site vitrine sans compte ni paiement. Le backend se résume à une fonction serveur, `POST /api/contact`, qui valide une demande, l'enregistre et envoie deux emails.

Date : 2026-11-28. État : code écrit et testé en local contre de faux services. **Jamais exécuté contre un vrai projet Supabase ni un vrai compte Resend** : il manque les comptes et les clés, que seul le propriétaire peut créer.

## Ce qui est en place

| partie | état | où |
| --- | --- | --- |
| Authentification | sans objet | aucun espace connecté |
| Paiement | sans objet | |
| Base de données | migration écrite, non appliquée | `supabase/migrations/0001_contact_requests.sql` |
| Règles d'accès | sécurité des lignes activée, aucune politique, droits retirés aux rôles publics ; seule la clé de service écrit | même fichier |
| Fonction serveur | écrite et testée | `src/pages/api/contact.ts`, `src/lib/serveur/contact.ts` |
| Emails | notification interne puis accusé de réception, texte brut | `src/lib/serveur/contact.ts` |
| Tâches planifiées | aucune | la relance des emails en échec reste manuelle (colonne `email_status`) |
| Intégrations | Supabase (API REST officielle), Resend (API officielle), sans bibliothèque | |
| Données d'exemple | sans objet pour la table : elle ne reçoit que de vraies demandes | |

## Comportement de `POST /api/contact`

1. Refuse une origine étrangère (403), un format autre que JSON (415), un corps de plus de 20 000 caractères (413), un JSON illisible (400).
2. Champ piège rempli : répond « ok » sans rien enregistrer.
3. Nettoie et borne chaque champ, puis applique les mêmes règles que le navigateur, plus deux contrôles propres au serveur : l'activité et le statut doivent exister dans les listes du site (422).
4. Limite : 5 demandes par heure et par empreinte d'adresse IP (429). L'adresse n'est jamais stockée, seulement son empreinte salée.
5. Enregistre. Une même clé d'envoi ne crée qu'une ligne : un double clic ne produit ni doublon ni second email.
6. Envoie les emails, puis note `envoye` ou `echec` sur la ligne. Un email en échec ne fait pas perdre la demande et le visiteur voit quand même la confirmation.
7. Clés absentes : en développement, simule un succès et l'écrit dans la console ; en production, répond 503 avec un message invitant à écrire par email.

## Essais réalisés

Contre un faux Supabase et un faux Resend lancés en local, 15 cas, tous conformes : demande valide, question, doublon, robot, origine étrangère, mauvais format, JSON cassé, champs vides, activité inconnue, clé invalide, email en échec, retour à la ligne dans un nom, sixième demande de l'heure, méthode GET, absence de clés. Le formulaire a aussi été envoyé depuis le navigateur jusqu'à l'écran de confirmation.

Non essayé : la migration sur un vrai Postgres, les vraies réponses de Supabase et de Resend, la fonction une fois déployée sur Vercel, la délivrabilité des emails.

## À faire par le propriétaire

1. Créer un projet Supabase, puis exécuter le contenu de `supabase/migrations/0001_contact_requests.sql` dans l'éditeur SQL.
2. Créer un compte Resend, y vérifier le domaine d'envoi (enregistrements SPF et DKIM chez le registraire), créer une clé.
3. Copier `.env.example` en `.env.local` et remplir les six variables. Les mêmes variables sont à saisir dans Vercel au moment du déploiement.
4. Vérifier dans Supabase que les sauvegardes quotidiennes sont actives (elles dépendent de l'offre choisie).
5. Envoyer une vraie demande de test et contrôler : la ligne en base, l'email reçu, l'accusé de réception, le bouton « répondre » qui vise bien le visiteur.

## Sécurité

- [x] secrets uniquement en variables d'environnement, `.env*` ignoré par git (sauf `.env.example`), aucun nom de secret dans les fichiers servis au navigateur (vérifié par recherche dans la sortie de construction)
- [x] entrées validées côté serveur sur la seule route
- [x] accès : aucune lecture publique possible, écriture par la seule clé de service. **Non testé sur une vraie base** : à contrôler après la migration en tentant une lecture avec la clé publique, qui doit ne rien renvoyer
- [x] limite de débit sur la route qui envoie des emails
- [ ] signatures de webhooks : sans objet, aucun webhook
- [ ] téléversements : sans objet, aucun fichier envoyé par les visiteurs
- [x] aucune donnée personnelle dans les adresses ni dans les journaux (les journaux ne portent que le type d'erreur)
- [ ] dépendances : `npm audit` signale 3 alertes hautes, toutes sur `path-to-regexp`, tiré par `@astrojs/vercel` pour générer les routes à la construction. Les motifs de routes viennent de notre code, pas des visiteurs. Le correctif proposé rétrograde l'adaptateur vers une version incompatible ; laissé en l'état, à revoir à la prochaine mise à jour de l'adaptateur
- [x] la page confidentialité cite chaque sous-traitant (Supabase, Resend, Vercel). La durée de conservation de trois ans est une proposition, à confirmer

## Limites connues

- La limite de débit lit la base à chaque envoi. Suffisant pour un site vitrine ; un attaquant qui change d'adresse IP la contourne. Si le spam apparaît, ajouter un captcha.
- Aucune purge automatique des demandes anciennes : la durée de conservation devra être appliquée à la main ou par une tâche planifiée.
- Sans JavaScript, le formulaire ne part pas.
- Un échec de l'accusé de réception marque la ligne `echec` même si la notification interne est bien partie.
