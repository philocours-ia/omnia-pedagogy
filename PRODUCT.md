# Produit — OMNIA Pédagogie

## Plateforme

Application web responsive, pensée d'abord pour les téléphones, destinée aux élèves et aux enseignants de Terminale T12 à Madagascar.

## Profils

### Élève
- Inscription avec prénom, nom, e-mail, téléphone et photo de profil.
- Acceptation explicite d'un abonnement de 15 000 Ar par mois.
- Rappel de renouvellement prévu trois jours avant l'échéance.
- Suspension de l'accès lorsqu'un renouvellement n'est pas effectué à temps.
- Après validation administrative, réception d'un ticket personnel de 4 chiffres.

### Enseignant
- Inscription avec nom complet, e-mail, téléphone, niveau d'études, discipline souhaitée et justificatif du diplôme.
- Niveau minimal exigé : Licence.
- Vérification administrative du niveau et du justificatif.
- Après approbation, réception d'un ticket personnel de 6 chiffres.

## Connexion

- Le ticket personnel est l'unique identifiant visible à l'écran de connexion.
- L'e-mail et le téléphone ne sont pas des identifiants de connexion.
- Un compte en attente ou refusé ne peut pas accéder à l'espace.
- Un compte élève dont l'abonnement est expiré est suspendu jusqu'à régularisation.

## Administration

- Liste des demandes reçues et statut de chaque demande.
- Consultation des éléments de dossier et justificatifs.
- Approbation ou refus d'une demande.
- Génération du ticket correspondant au profil après approbation.
- Envoi automatique par e-mail du ticket et traçabilité de la notification.
- Gestion des abonnements, des échéances, des rappels et des suspensions.

## Espace de travail

- Espace élève : parcours Terminale T12, matières, cours et bibliothèque.
- Espace enseignant : profil professionnel, discipline et futurs outils de publication de ressources.
- Le portail Terminale existant reste accessible pendant la construction du nouvel espace.

## Architecture de production visée

- Authentification et validation des tickets côté serveur.
- Rôles et règles d'accès séparés pour élèves, enseignants et administrateurs.
- Dossiers et justificatifs stockés dans un espace privé, jamais dans un stockage public.
- E-mails transactionnels pour l'envoi des tickets et les rappels d'abonnement.
- Journal d'audit pour les approbations, refus, renouvellements et suspensions.
- Paiement en ligne ajouté seulement après validation de l'intégration du prestataire choisi.

## Sécurité obligatoire avant mise en production

Les tickets de 4 et 6 chiffres sont des identifiants courts. Le serveur devra limiter strictement les tentatives, imposer des délais progressifs et bloquer temporairement les attaques répétées. Les tickets ne devront pas être conservés en clair dans la base de données ni apparaître dans les journaux. Leur génération devra être aléatoire, unique et réalisée côté serveur.

Les photos et diplômes sont des données personnelles. Leur collecte nécessite un stockage privé, un accès limité aux personnes habilitées, une durée de conservation définie et une procédure de suppression.

## Périmètre de la maquette GitHub

La première maquette représente les écrans et le parcours d'inscription, la validation simulée, le ticket et les tableaux de bord. Elle n'est pas une authentification réelle et ne doit pas servir à gérer des utilisateurs réels.
