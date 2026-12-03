# Produit — OMNIA Pédagogie

## Plateforme

Application web responsive, pensée d'abord pour les téléphones, destinée aux élèves et aux enseignants de Terminale T12 à Madagascar.

## Profils

### Élève
- Inscription avec prénom, nom, e-mail, téléphone et photo de profil.
- Paiement initial obligatoire de 15 000 Ar via MVola au moment de l'inscription.
- Saisie obligatoire de la référence MVola et dépôt du reçu ou de la capture de paiement (image ou PDF, 5 Mo maximum).
- Vérification administrative du dossier et du paiement avant toute activation.
- Aucun ticket et aucun accès aux cours tant que le paiement initial n'est pas validé.
- À la validation, démarrage de la période de 30 jours et délivrance d'un ticket personnel de 4 chiffres.
- Rappel de renouvellement prévu trois jours avant l'échéance.
- Pour chaque renouvellement, envoi de la référence MVola et du justificatif ; la période est prolongée de 30 jours après validation administrative.
- Suspension de l'accès pédagogique à l'échéance si le renouvellement n'est pas validé.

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
- Pour un élève, approbation autorisée uniquement après contrôle de la référence et du reçu du paiement initial.
- Génération du ticket correspondant au profil après approbation et, pour un élève, après validation du paiement.
- Envoi automatique par e-mail du ticket et traçabilité de la notification.
- Validation manuelle des paiements de renouvellement avant toute prolongation de 30 jours.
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
- Première phase : contrôle manuel des reçus MVola par un administrateur habilité ; aucune confirmation automatique sur la seule base d'une référence saisie.
- La maquette stocke uniquement le nom du fichier et la référence ; le vrai téléversement doit passer par un stockage privé sécurisé.
- L'intégration d'une API MVola ou d'un paiement automatisé ne sera ajoutée qu'après validation de l'offre et des identifiants officiels du prestataire.

## Sécurité obligatoire avant mise en production

Les tickets de 4 et 6 chiffres sont des identifiants courts. Le serveur devra limiter strictement les tentatives, imposer des délais progressifs et bloquer temporairement les attaques répétées. Les tickets ne devront pas être conservés en clair dans la base de données ni apparaître dans les journaux. Leur génération devra être aléatoire, unique et réalisée côté serveur.

Les photos et diplômes sont des données personnelles. Leur collecte nécessite un stockage privé, un accès limité aux personnes habilitées, une durée de conservation définie et une procédure de suppression.

## Périmètre de la maquette GitHub

La première maquette représente les écrans et le parcours d'inscription, la validation simulée, le ticket et les tableaux de bord. Elle n'est pas une authentification réelle et ne doit pas servir à gérer des utilisateurs réels.
