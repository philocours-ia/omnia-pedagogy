# OMNIA Pédagogie

Maquette web mobile-first du portail OMNIA Pédagogie pour les élèves et les enseignants de Terminale T12 à Madagascar.

## Démarrer en local

Prérequis : Node.js 20 ou plus récent.

~~~sh
npm start
~~~

Ouvrir http://localhost:3000.

## Parcours représenté

- Accueil OMNIA Pédagogie avec une direction artistique urbaine, sombre et électrique.
- Deux profils à l’inscription : élève et enseignant.
- Élève : identité, e-mail, téléphone, photo de profil, référence MVola et reçu obligatoire du paiement initial de 15 000 Ar.
- Le ticket élève est délivré uniquement après validation manuelle du paiement initial ; l'abonnement de 30 jours démarre à la validation.
- Renouvellement : dépôt de la référence MVola et du reçu, puis validation administrative avant prolongation de 30 jours ; rappel à J-3 et suspension à l'échéance.
- Enseignant : identité, e-mail, téléphone, diplôme (Licence minimum), discipline souhaitée et justificatif de diplôme.
- Console de démonstration pour examiner, approuver ou refuser les demandes.
- Après approbation, génération d’un ticket à 4 chiffres pour un élève ou 6 chiffres pour un enseignant. La console affiche un e-mail simulé contenant le ticket.
- Connexion par ticket uniquement, sans adresse e-mail ni téléphone.
- Tableau de bord différencié selon le profil.
- Le portail Terminale et les cours PE T12 déjà présents sont conservés à l’adresse /akademia.html.

## Limites de la maquette

Cette version est une maquette front-end. Les demandes, références, noms de justificatifs, tickets simulés et courriers sont stockés dans le localStorage du navigateur. Les fichiers de reçu ne sont pas réellement téléversés : seul leur nom est conservé. La console administrative n'est pas sécurisée, l'envoi d'e-mail est simulé et aucun paiement réel n'est effectué. Le numéro marchand MVola n'est pas intégré ; il ne doit être ajouté qu'après confirmation officielle.

**Ne pas utiliser cette version pour collecter des données réelles ni pour authentifier de vrais utilisateurs.** Avant la mise en production, déplacer les inscriptions, l'approbation, la génération et la vérification des tickets, les abonnements et les rôles côté serveur. Ajouter une authentification administrateur, du hachage des tickets, des limites de tentatives et une protection contre les codes devinables. Un ticket élève à 4 chiffres est trop court pour une authentification de production sans contrôles complémentaires.

Les documents et cours du portail historique sont conservés. Ils restent à valider pour les droits de publication et de distribution.

## Vérification

~~~sh
npm test
~~~

## Base44 — phase finale

La maquette et ce cahier des charges constituent la base de l'intégration Base44. Les règles d'accès, les données, les fonctions serveur, les courriels et les rappels d'abonnement devront être implémentés côté serveur avant la mise en production. Voir PRODUCT.md et DESIGN.md pour les règles détaillées.
