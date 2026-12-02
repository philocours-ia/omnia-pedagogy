# Akademia

Fondation web mobile-first en français pour une classe de Terminale unique, des cours par discipline et la vente de documents.

## Démarrer

Prérequis : Node.js 20 ou plus récent. Aucune dépendance externe n'est requise.

```sh
npm start
```

Ouvrir http://localhost:3000. Les commandes et leurs états sont enregistrés dans `.data/orders.json`.

Variables serveur facultatives :

| Variable | Défaut | Usage |
| --- | --- | --- |
| `PORT` | `3000` | Port HTTP local |
| `PAYMENT_MODE` | `mock` | `mock` active les simulations sans débit. `live` refuse les nouvelles commandes tant que l'intégration MVola réelle n'est pas disponible. |
| `AKADEMIA_DATA_DIR` | `.data` | Dossier serveur pour les commandes |

Ne placez aucun secret de paiement dans le dépôt ou le navigateur. Les identifiants marchands ne sont pas demandés ni utilisés par ce prototype.

## Parcours livré

- Une classe Terminale unique, sans groupes d'élèves par série.
- Des disciplines relevées dans le document officiel « Coefficient et volume horaire niveau lycée » et organisées dans cette classe.
- Des leçons et un document de vente de démonstration, explicitement non officiels. Le tarif affiché est un montant de test de 1 000 Ar, pas un prix commercial.
- Une commande en attente puis une simulation confirmée ou échouée. Un résultat définitif ne peut pas être remplacé par un autre et les transitions sont persistées côté serveur.
- Numéro de téléphone validé côté serveur; il n'est pas conservé dans la commande ni renvoyé au navigateur.

Le portail officiel répertorie PE T12, RAPE T12 et le document des coefficients lycée : https://plateforme.education.mg/bibliotheque-numerique/. Seul le tableau des coefficients a servi à relever les noms de disciplines. Les leçons et documents officiels ne sont ni copiés ni redistribués. Faire valider les contenus et les droits avant de remplacer les démonstrations.

## MVola

La page officielle de MVola présente le paiement en ligne et renvoie vers son portail développeur : https://www.mvola.mg/paiements-entrants-b2b/. La documentation technique développeur n'était pas accessible pendant cette implémentation et aucun accès marchand n'a été fourni. Le mode par défaut est donc strictement simulé; `PAYMENT_MODE=live` renvoie une erreur explicite et ne crée pas de commande. Il ne faut pas annoncer un paiement MVola réel avant la mise en œuvre et la validation de l'intégration officielle avec l'accès marchand.

## Vérification

```sh
npm test
```