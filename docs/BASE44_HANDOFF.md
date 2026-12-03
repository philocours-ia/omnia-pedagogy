# Dossier de transfert Base44 — OMNIA Pédagogie

Ce document sert de base unique à la phase finale de construction dans Base44. Ne pas lancer le générateur pendant la maquette GitHub.

## Collections / entités à prévoir

### Student
- id
- first_name, last_name
- email (unique)
- phone
- profile_photo_private_file
- status: pending | approved | rejected | suspended
- ticket_hash
- subscription_status: pending | active | overdue | suspended
- subscription_started_at
- subscription_ends_at
- monthly_fee_ar = 15000
- terms_accepted_at
- created_at, reviewed_at, reviewed_by

### Teacher
- id
- full_name
- email (unique)
- phone
- education_level
- preferred_subject
- diploma_private_file
- status: pending | approved | rejected
- ticket_hash
- created_at, reviewed_at, reviewed_by

### Admin
- id
- user_id
- role / permissions
- active

### Ticket / AccessCredential
- member_type
- member_id
- ticket_hash
- issued_at
- revoked_at
- failed_attempt_count / lock_until (ou état équivalent côté serveur)

### SubscriptionEvent
- student_id
- event_type: created | reminder_sent | renewed | expired | suspended
- event_at
- subscription_ends_at
- notification_status

### Notification
- recipient
- template
- delivery_status
- sent_at
- related_member_id

## Fonctions serveur obligatoires

1. Soumettre une inscription élève.
2. Soumettre une candidature enseignant, avec vérification du niveau Licence minimum.
3. Valider ou refuser une demande par un administrateur authentifié.
4. Générer un ticket aléatoire après approbation, longueur 4 pour l'élève et 6 pour l'enseignant, sans collision.
5. Hacher le ticket avant stockage.
6. Envoyer le ticket à l'adresse e-mail fournie après approbation.
7. Vérifier le ticket avec limitation des essais, temporisation progressive et verrouillage temporaire.
8. Créer et maintenir l'abonnement élève à 15 000 Ar/mois.
9. Programmer le rappel trois jours avant l'échéance.
10. Suspendre l'accès à l'échéance si aucun renouvellement n'est enregistré.
11. Réactiver après renouvellement confirmé.
12. Journaliser les opérations administratives et les changements d'état.

## Règles d'accès

- Élève : accès à son propre profil, à son abonnement et aux ressources auxquelles il a droit.
- Enseignant : accès à son profil professionnel et à ses outils pédagogiques autorisés.
- Administrateur : accès aux demandes, justificatifs privés, abonnements et journaux selon ses permissions.
- Aucun utilisateur ne doit pouvoir consulter les dossiers ou justificatifs d'un autre utilisateur.
- Aucun ticket ne doit être transmis au navigateur avant l'écran de connexion ni écrit dans les journaux.
- Les fichiers de profil et diplômes sont privés et accessibles uniquement par URL signée à durée limitée.

## Écrans à générer

1. Accueil OMNIA Pédagogie.
2. Connexion par ticket seul.
3. Inscription élève.
4. Inscription enseignant.
5. Confirmation d'inscription en attente de vérification.
6. Tableau de bord élève.
7. Tableau de bord enseignant.
8. Tableau de bord administrateur.
9. Détail d'une demande avec actions d'approbation/refus.
10. Gestion d'abonnement et historique des notifications.

## E-mails

- Élève approuvé : ticket de 4 chiffres et indication de l'abonnement mensuel.
- Enseignant approuvé : ticket de 6 chiffres et discipline validée.
- Rappel d'abonnement élève : message trois jours avant l'échéance.
- Suspension : notification à l'expiration si le paiement n'est pas renouvelé.
- Refus : message neutre indiquant que la candidature n'a pas été validée.

## Points de vigilance

- L'interface de connexion doit accepter uniquement le ticket, jamais l'e-mail ni le téléphone.
- Les tickets courts sont conservés comme règle métier demandée, mais exigent une protection serveur stricte contre les essais automatisés.
- La maquette locale GitHub ne constitue pas une référence de sécurité.
- Les conditions exactes de renouvellement, le moyen de paiement et les règles de conservation des pièces justificatives sont à confirmer avant l'ouverture publique.
