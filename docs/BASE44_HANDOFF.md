# Dossier de transfert Base44 — OMNIA Pédagogie

Ce document sert de base unique à la phase finale de construction dans Base44. Ne pas lancer le générateur pendant la maquette GitHub.

## Collections / entités à prévoir

### Student
- id
- first_name, last_name
- email (unique)
- phone
- profile_photo_private_file
- status: pending_payment_review | approved | rejected | suspended
- ticket_hash
- subscription_status: awaiting-payment-validation | active | overdue | suspended
- initial_payment_reference
- initial_payment_receipt_private_file
- initial_payment_status: pending | validated | rejected
- initial_payment_submitted_at, initial_payment_validated_at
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

### PaymentProof / SubscriptionEvent
- student_id
- payment_type: initial | renewal
- transaction_reference
- receipt_private_file
- status: pending | validated | rejected
- submitted_at, reviewed_at, reviewed_by

### SubscriptionEvent
- student_id
- event_type: created | initial_payment_validated | reminder_sent | renewal_submitted | renewed | expired | suspended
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

1. Soumettre une inscription élève avec la référence MVola et le reçu du paiement initial de 15 000 Ar obligatoirement.
2. Soumettre une candidature enseignant, avec vérification du niveau Licence minimum.
3. Enregistrer chaque paiement comme « en attente » ; une référence déclarée ne vaut jamais confirmation de paiement.
4. Valider ou refuser un dossier par un administrateur authentifié.
5. Interdire l'approbation d'un élève tant que le paiement initial n'est pas validé.
6. Générer le ticket aléatoire après validation du dossier et du paiement initial, longueur 4 pour l'élève et 6 pour l'enseignant, sans collision.
5. Hacher le ticket avant stockage.
6. Envoyer le ticket à l'adresse e-mail fournie après approbation.
7. Vérifier le ticket avec limitation des essais, temporisation progressive et verrouillage temporaire.
8. Démarrer la période initiale de 30 jours à la date de validation effective du paiement et de l'activation.
9. Permettre le dépôt d'une nouvelle preuve de paiement MVola pour le renouvellement mensuel.
10. Valider manuellement chaque renouvellement et ajouter 30 jours à l'échéance courante (ou à la date de validation si l'abonnement est déjà expiré).
11. Programmer le rappel trois jours avant l'échéance.
12. Suspendre l'accès aux cours à l'échéance si aucun renouvellement n'est validé ; autoriser un parcours sécurisé de régularisation.
13. Réactiver après renouvellement confirmé.
14. Journaliser les opérations administratives et les changements d'état.

## Règles d'accès

- Élève : accès à son propre profil, à son abonnement et aux ressources auxquelles il a droit.
- Enseignant : accès à son profil professionnel et à ses outils pédagogiques autorisés.
- Administrateur : accès aux demandes, justificatifs privés, abonnements et journaux selon ses permissions.
- Aucun utilisateur ne doit pouvoir consulter les dossiers ou justificatifs d'un autre utilisateur.
- Les preuves de paiement initial et de renouvellement sont privées et visibles uniquement par les administrateurs habilités.
- Le ticket élève n'est émis qu'après validation explicite du paiement initial de 15 000 Ar.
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
- Confirmation d'activation élève : ticket délivré uniquement après validation administrative du premier paiement ; la période de 30 jours commence à cette validation.
- Rappel d'abonnement élève : message trois jours avant l'échéance.
- Confirmation de renouvellement : nouvelle date d'échéance après validation du reçu MVola.
- Suspension : notification à l'expiration si le paiement n'est pas renouvelé.
- Refus : message neutre indiquant que la candidature n'a pas été validée.

## Points de vigilance

- L'interface de connexion doit accepter uniquement le ticket, jamais l'e-mail ni le téléphone.
- Les tickets courts sont conservés comme règle métier demandée, mais exigent une protection serveur stricte contre les essais automatisés.
- La maquette locale GitHub ne constitue pas une référence de sécurité.
- Les conditions exactes de renouvellement, le moyen de paiement et les règles de conservation des pièces justificatives sont à confirmer avant l'ouverture publique.


## Règle métier impérative — paiement élève

**Pas de paiement initial validé, pas de ticket, pas d'accès aux cours.** L'inscription seule ne crée jamais un compte élève actif. La demande doit contenir la référence de transaction MVola et un justificatif privé. Un administrateur vérifie le paiement avant l'activation. Le numéro marchand MVola ne doit pas être inventé ou codé en dur : il sera configuré après confirmation officielle par le responsable de la plateforme.

La maquette GitHub ne téléverse pas réellement le justificatif : elle ne conserve que le nom du fichier et la référence dans le navigateur. La version Base44 devra implémenter le téléversement réel vers un espace privé, la revue administrative et l'audit du paiement.
