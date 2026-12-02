# CAHIER DES CHARGES
# TAMMINI
### Plateforme tunisienne de mise en relation entre patients et psychologues

**Module :** Développement Angular  
**Type de projet :** Application web Full Stack  
**Réalisation :** Individuelle  
**Marché cible :** Tunisie  
**Dépôt GitHub :** `nom-prenom-tammini`

---

# 1. Présentation générale du projet

## 1.1. Contexte

L'accès à un accompagnement psychologique adapté peut représenter une difficulté pour certaines personnes. La recherche d'un psychologue nécessite souvent de consulter plusieurs sources, de comparer les spécialités, les tarifs, les disponibilités et les lieux de consultation.

Il peut également être difficile pour une personne de savoir quel professionnel correspond le mieux à ses besoins et à ses préférences.

Dans ce contexte, Tammini propose une solution numérique qui facilite la recherche et la mise en relation entre les personnes souhaitant bénéficier d'un accompagnement psychologique et les psychologues exerçant en Tunisie.

## 1.2. Présentation de la solution

Tammini est une plateforme web permettant aux utilisateurs de découvrir des psychologues, de comparer leurs profils et d'obtenir des recommandations personnalisées grâce à un système de matching.

La plateforme repose sur trois fonctionnalités principales :

- **Find :** aider les utilisateurs à trouver un psychologue correspondant à leurs préférences et à leurs besoins exprimés.
- **Trust :** garantir une meilleure transparence grâce à la vérification des profils professionnels par un administrateur.
- **Connect :** simplifier la prise et la gestion des rendez-vous en présentiel.

Tammini ne constitue pas un outil de diagnostic médical. Son système de matching a uniquement pour objectif de faciliter la recherche d'un professionnel adapté aux critères renseignés par l'utilisateur.

## 1.3. Objectifs du projet

Les objectifs fonctionnels sont :

- Faciliter la recherche de psychologues en Tunisie.
- Proposer un système de matching personnalisé.
- Permettre la consultation de profils professionnels détaillés.
- Renforcer la confiance grâce à la vérification des psychologues.
- Simplifier la réservation des consultations en présentiel.
- Permettre aux patients d'évaluer leur expérience après une consultation.
- Offrir aux psychologues un espace de gestion de leur activité sur la plateforme.

Les objectifs techniques sont :

- Développer une application web avec Angular.
- Concevoir et consommer une API REST.
- Documenter l'API avec Swagger UI.
- Utiliser une base de données relationnelle.
- Mettre en œuvre une architecture basée sur des composants et des services.
- Protéger les routes avec des Guards et centraliser les requêtes HTTP avec des Interceptors.
- Conteneuriser l'application avec Docker et Docker Compose.
- Organiser le développement avec Git et GitHub.

# 2. Identification des acteurs

La plateforme comporte trois catégories principales d'utilisateurs.

## 2.1. Patient

Le patient est une personne souhaitant trouver un psychologue et prendre un rendez-vous.

Ses principales fonctionnalités sont :

- Créer un compte et se connecter.
- Gérer ses informations personnelles.
- Remplir un questionnaire de matching.
- Consulter les recommandations personnalisées.
- Rechercher et filtrer les psychologues.
- Consulter les profils professionnels.
- Ajouter des psychologues aux favoris.
- Consulter les disponibilités.
- Réserver un rendez-vous.
- Consulter et gérer ses rendez-vous.
- Noter un psychologue après une consultation terminée.
- Consulter son historique de rendez-vous.

## 2.2. Psychologue

Le psychologue est un professionnel souhaitant proposer ses services sur Tammini.

Ses principales fonctionnalités sont :

- Créer un compte professionnel.
- Compléter son profil.
- Renseigner ses informations professionnelles (diplômes, numéro d'enregistrement professionnel) nécessaires à la vérification.
- Ajouter ses spécialités et domaines d'accompagnement.
- Indiquer les tranches d'âge qu'il accompagne.
- Renseigner ses années d'expérience.
- Définir ses tarifs.
- Ajouter l'adresse de son cabinet.
- Définir ses disponibilités.
- Consulter les demandes de rendez-vous.
- Accepter ou refuser les demandes.
- Gérer ses rendez-vous.
- Consulter les avis publiés sur son profil.

## 2.3. Administrateur

L'administrateur assure la gestion et la supervision de la plateforme.

Ses fonctionnalités sont :

- Consulter les utilisateurs.
- Gérer les comptes patients et psychologues.
- Vérifier les profils professionnels.
- Accepter ou refuser les demandes de vérification.
- Gérer les spécialités.
- Gérer les catégories et mots-clés des difficultés.
- Gérer les associations entre mots-clés et spécialités.
- Gérer les tranches d'âge.
- Modérer les avis.
- Consulter les statistiques globales de la plateforme.
- Suspendre ou réactiver les comptes ne respectant pas les règles.

# 3. Description détaillée des fonctionnalités

## 3.1. Authentification et gestion des comptes

La plateforme propose un système d'authentification permettant de sécuriser l'accès aux différents espaces.

Fonctionnalités :

- Inscription d'un patient.
- Inscription d'un psychologue.
- Connexion.
- Déconnexion.
- Modification du profil.
- Modification du mot de passe.
- Gestion des rôles.

Les rôles disponibles sont :

- PATIENT
- PSYCHOLOGIST
- ADMIN

Chaque utilisateur accède uniquement aux fonctionnalités autorisées pour son rôle.

Un compte possède un statut : ACTIF ou SUSPENDU. Un compte suspendu ne peut plus se connecter.

## 3.2. Gestion des profils des psychologues

Chaque psychologue dispose d'un profil professionnel consultable par les patients lorsque son compte est validé.

Informations du profil :

- Nom et prénom.
- Photo professionnelle (renseignée sous forme de lien URL).
- Présentation personnelle.
- Diplômes et qualifications.
- Numéro d'enregistrement professionnel.
- Spécialités.
- Domaines d'accompagnement (mots-clés).
- Années d'expérience.
- Langues parlées.
- Tranches d'âge accompagnées.
- Tarif par consultation.
- Ville.
- Adresse du cabinet.
- Disponibilités.
- Note moyenne et nombre d'avis.

Le profil comporte également un statut de vérification :

- EN_ATTENTE.
- VÉRIFIÉ.
- REFUSÉ.
- À_COMPLÉTER.

Seuls les profils vérifiés appartenant à un compte actif sont affichés dans les recommandations et les résultats de recherche.

## 3.3. Vérification des psychologues

La vérification permet de renforcer la confiance des utilisateurs envers les professionnels présents sur la plateforme.

Pour la première version, aucun envoi de fichier n'est prévu. La vérification repose sur les informations déclarées dans le profil (diplômes, numéro d'enregistrement professionnel, expérience), que l'administrateur contrôle manuellement.

Processus :

1. Le psychologue crée son compte.
2. Il complète son profil professionnel et ses informations de qualification.
3. Il soumet son profil pour vérification (statut EN_ATTENTE).
4. L'administrateur examine les informations déclarées.
5. L'administrateur accepte (VÉRIFIÉ), refuse (REFUSÉ) ou demande des compléments (À_COMPLÉTER) avec un commentaire.
6. Le psychologue consulte le résultat de la vérification dans son espace.

Un profil vérifié reçoit un badge visible sur sa fiche professionnelle.

Le numéro d'enregistrement professionnel n'est visible que par le psychologue concerné et par l'administrateur.

## 3.4. Questionnaire de matching

Le questionnaire représente une fonctionnalité centrale de Tammini.

Il permet de collecter les préférences de l'utilisateur afin de proposer des psychologues correspondant à sa recherche.

Le questionnaire comprend plusieurs catégories.

### A. Informations liées à l'âge

L'utilisateur renseigne sa date de naissance ou son âge.

Cette information permet de déterminer sa tranche d'âge.

Les tranches proposées sont :

- Enfants.
- Adolescents.
- Adultes.
- Personnes âgées.

Les psychologues indiquent les tranches d'âge avec lesquelles ils travaillent.

La correspondance entre ces informations intervient dans le calcul du score de matching.

### B. Difficultés et besoins exprimés

L'utilisateur sélectionne les difficultés ou les sujets pour lesquels il souhaite être accompagné.

Les choix sont organisés sous forme de catégories et de mots-clés.

Exemples :

| Catégorie | Mots-clés |
|---|---|
| Émotions | Stress, anxiété, tristesse |
| Sommeil | Insomnie, difficultés de sommeil |
| Relations | Relations familiales, relations amoureuses |
| Vie professionnelle | Burnout, stress professionnel |
| Développement personnel | Confiance en soi, estime de soi |
| Études | Stress académique, pression des examens |

L'utilisateur peut sélectionner plusieurs mots-clés.

Les psychologues renseignent de leur côté les domaines d'accompagnement (mots-clés) dans lesquels ils possèdent une expérience ou une expertise professionnelle.

Chaque mot-clé est également associé, par l'administrateur, à une ou plusieurs spécialités. Ces associations permettent de déduire les spécialités pertinentes à partir des mots-clés choisis par l'utilisateur, sans lui demander de connaître les spécialités.

Exemples d'associations :

| Mot-clé | Spécialités associées |
|---|---|
| Insomnie | Thérapie cognitivo-comportementale (TCC) |
| Anxiété | TCC, Psychologie clinique |
| Relations amoureuses | Thérapie de couple, Thérapie systémique |
| Relations familiales | Thérapie familiale, Thérapie systémique |
| Burnout | Psychologie du travail, TCC |
| Pression des examens | Psychologie de l'enfant et de l'adolescent, TCC |

Ces informations servent uniquement à orienter la recherche et ne constituent pas un diagnostic.

### C. Préférences linguistiques

L'utilisateur sélectionne la langue dans laquelle il souhaite communiquer avec son psychologue.

Langues proposées :

- Arabe.
- Français.
- Anglais.

Les psychologues indiquent les langues qu'ils maîtrisent.

### D. Localisation

L'utilisateur sélectionne sa ville afin de trouver un professionnel proche de son lieu de résidence.

La plateforme cible les différentes régions de Tunisie.

### E. Budget

L'utilisateur indique son budget approximatif par consultation.

Exemples de tranches :

- Moins de 50 DT.
- Entre 50 et 80 DT.
- Entre 80 et 120 DT.
- Plus de 120 DT.

### F. Disponibilités

L'utilisateur indique ses préférences :

- Matin.
- Après-midi.
- Soirée.
- Flexible.

Ces préférences sont comparées avec les créneaux proposés par les psychologues.

Le questionnaire peut être modifié par l'utilisateur à tout moment.

## 3.5. Système de matching personnalisé

Le moteur de matching analyse les préférences de l'utilisateur et les caractéristiques des profils professionnels.

Il attribue un score de compatibilité à chaque psychologue. Le calcul est effectué côté backend.

### Critères et pondération

| Critère | Pondération |
|---|---:|
| Correspondance des difficultés et domaines d'accompagnement | 30 % |
| Spécialités (déduites des mots-clés) | 20 % |
| Compatibilité des tranches d'âge | 15 % |
| Localisation | 15 % |
| Langues | 10 % |
| Budget | 10 % |
| Total | 100 % |

Les disponibilités sont utilisées comme critère de filtrage complémentaire pour proposer des professionnels ayant des créneaux adaptés.

### Fonctionnement du calcul

Chaque critère reçoit un score compris entre 0 et 100.

**Score difficultés :**  
Score difficultés = (nombre de mots-clés du patient présents dans les domaines du psychologue ÷ nombre de mots-clés sélectionnés par le patient) × 100.

**Score spécialités :**  
1. La plateforme construit l'ensemble des spécialités recherchées à partir des associations mot-clé → spécialités des mots-clés choisis par le patient.  
2. Score spécialités = (nombre de spécialités recherchées que possède le psychologue ÷ nombre total de spécialités recherchées) × 100.

Exemple : le patient choisit « Insomnie » et « Anxiété ». Les spécialités recherchées sont TCC et Psychologie clinique. Un psychologue spécialisé en TCC uniquement obtient un score spécialités de 50.

**Score âge :** 100 si la tranche d'âge du patient fait partie des tranches accompagnées par le psychologue, sinon 0.

**Score localisation :** 100 si le psychologue exerce dans la ville du patient, sinon 0.

**Score langue :** 100 si le psychologue parle la langue choisie, sinon 0.

**Score budget :** 100 si le tarif est compris dans la tranche du patient, 50 s'il la dépasse de moins de 20 %, sinon 0.

Le score global est calculé selon la formule :

Score final = (Score difficultés × 0,30) + (Score spécialités × 0,20) + (Score âge × 0,15) + (Score localisation × 0,15) + (Score langue × 0,10) + (Score budget × 0,10).

Les psychologues sont ensuite classés par ordre décroissant de compatibilité.

### Résultats du matching

Chaque résultat présente :

- Photo du psychologue.
- Nom et prénom.
- Badge de vérification.
- Spécialités.
- Domaines d'accompagnement.
- Ville.
- Tarif.
- Langues.
- Note moyenne.
- Score de compatibilité.
- Bouton permettant de consulter le profil.

La plateforme explique les principales raisons de la compatibilité (par exemple : « Accompagne l'anxiété », « Parle français », « Exerce à Tunis ») afin de rendre les recommandations compréhensibles.

Le score ne représente ni la qualité du psychologue ni une garantie de résultat thérapeutique.

## 3.6. Recherche et filtrage des psychologues

En complément du matching, l'utilisateur peut rechercher manuellement des professionnels.

Filtres disponibles :

- Ville.
- Spécialité.
- Domaine d'accompagnement.
- Tranche d'âge accompagnée.
- Langue.
- Tarif.
- Note moyenne.
- Disponibilités.

La recherche manuelle permet de consulter les professionnels sans nécessairement remplir le questionnaire.

Les résultats sont paginés.

## 3.7. Gestion des rendez-vous

Tammini permet aux patients de réserver des consultations physiques dans les cabinets des psychologues.

### Processus de réservation

1. Le patient consulte le profil du psychologue.
2. Il consulte les créneaux disponibles.
3. Il sélectionne une date et une heure.
4. Il envoie une demande de réservation.
5. Le psychologue accepte ou refuse la demande.
6. Le patient consulte le statut de sa réservation.

Pour la première version, le système utilise une réservation avec confirmation du psychologue.

### Statuts des rendez-vous

- EN_ATTENTE.
- CONFIRMÉ.
- REFUSÉ.
- ANNULÉ.
- TERMINÉ.
- ABSENT.

Les rendez-vous ne sont jamais supprimés : leur évolution se fait par changement de statut afin de conserver l'historique.

### Fonctionnalités

Côté patient :

- Consulter les rendez-vous.
- Réserver un créneau.
- Consulter le statut.
- Annuler un rendez-vous.
- Consulter l'historique.

Côté psychologue :

- Consulter les demandes.
- Accepter ou refuser une demande.
- Consulter le calendrier.
- Gérer les disponibilités.
- Marquer un rendez-vous comme terminé ou absent.

### Règles métier

- Un créneau ne peut pas être confirmé pour deux patients différents.
- Un rendez-vous doit être associé à un patient et un psychologue.
- Un psychologue ne peut pas accepter une réservation sur un créneau déjà occupé.
- Un rendez-vous annulé ou refusé libère le créneau.
- Seules les transitions de statut autorisées sont acceptées (par exemple, un rendez-vous TERMINÉ ne peut plus être annulé).
- Un rendez-vous terminé peut donner lieu à un avis.

La vérification de disponibilité est effectuée côté backend pour éviter les doubles réservations.

## 3.8. Système d'évaluation et d'avis

Après une consultation terminée, le patient peut évaluer le psychologue.

### Notation

Le patient attribue une note comprise entre 1 et 5 étoiles.

Il peut également ajouter un commentaire facultatif.

### Affichage des évaluations

Le profil du psychologue présente :

- Note moyenne.
- Nombre total d'avis.
- Commentaires des patients.

Exemple :

- Note moyenne : 4,8/5.
- Nombre d'avis : 24.

### Règles métier

- Seuls les patients ayant effectué une consultation peuvent publier un avis.
- Un rendez-vous doit être au statut TERMINÉ.
- Un seul avis est autorisé par rendez-vous.
- La note doit être comprise entre 1 et 5.
- La note moyenne est recalculée après chaque nouvelle évaluation ou modération.
- L'administrateur peut masquer ou réafficher un avis inapproprié. Un avis masqué n'est plus affiché ni compté dans la moyenne.

La note moyenne sert à informer les utilisateurs. Elle n'est pas intégrée directement dans le score de matching afin de ne pas confondre popularité et compatibilité.

## 3.9. Gestion des favoris

Le patient peut ajouter des psychologues à sa liste de favoris.

Fonctionnalités :

- Ajouter un psychologue aux favoris.
- Retirer un psychologue des favoris.
- Consulter la liste des favoris.
- Accéder directement aux profils enregistrés.

Un même psychologue ne peut apparaître qu'une seule fois dans les favoris d'un patient.

# 4. Espaces et interfaces de l'application

## 4.1. Interface publique

Pages accessibles sans authentification :

- Page d'accueil.
- Présentation de Tammini.
- Liste des psychologues vérifiés.
- Détails d'un profil professionnel.
- Page de connexion.
- Page d'inscription.
- Page de contact et d'informations.

## 4.2. Espace Patient

Pages principales :

- Dashboard.
- Mon profil.
- Questionnaire de matching.
- Résultats personnalisés.
- Recherche des psychologues.
- Détails d'un psychologue.
- Mes favoris.
- Mes rendez-vous.
- Historique.
- Mes avis.

## 4.3. Espace Psychologue

Pages principales :

- Dashboard professionnel.
- Mon profil professionnel et statut de vérification.
- Gestion des spécialités.
- Gestion des domaines d'accompagnement.
- Gestion des disponibilités.
- Demandes de rendez-vous.
- Calendrier.
- Historique des consultations.
- Avis reçus.

## 4.4. Espace Administrateur

Pages principales :

- Dashboard administrateur.
- Gestion des utilisateurs (suspension / réactivation).
- Vérification des psychologues.
- Gestion des spécialités.
- Gestion des catégories et mots-clés.
- Gestion des associations mots-clés → spécialités.
- Gestion des tranches d'âge.
- Modération des avis.
- Statistiques globales.

## 4.5. Charte graphique

L'identité visuelle se veut douce, apaisante et rassurante. L'interface est réalisée avec Tailwind CSS.

| Rôle | Couleur | Code |
|---|---|---|
| Couleur principale (boutons, liens, en-têtes) | Bleu grisé | #7E99B4 |
| Fond secondaire / sections | Bleu doux | #D1DCE5 |
| Succès / badge vérifié | Vert sauge | #B2C2A2 |
| Accent / matching | Lavande | #D6CADD |
| Accent chaleureux / alertes douces | Rose poudré | #F0D1CC |
| Fond neutre / cartes | Beige sourd | #E1D4B7 |
| Texte principal | Ardoise foncée | #2F3E4E |

Règles :

- Le texte courant est écrit en ardoise foncée (#2F3E4E) pour garantir une bonne lisibilité sur les fonds pastel.
- Le texte blanc est réservé aux grands titres placés sur une image avec un voile sombre ou sur le bleu grisé.
- Titres principaux : `font-serif text-3xl md:text-4xl lg:text-5xl font-light leading-tight tracking-wide text-balance`.

# 5. Architecture technique

## 5.1. Frontend

Technologies : Angular (composants standalone) et Tailwind CSS.

L'application adopte une architecture modulaire basée sur des composants réutilisables.

Principes Angular mis en œuvre :

**Composants :**
- PsychologistCardComponent.
- PsychologistListComponent.
- AppointmentCardComponent.
- MatchingFormComponent.
- ReviewComponent.
- NavbarComponent.
- DashboardComponent.

Communication entre composants avec @Input et @Output (ou `input()` / `output()`).

**Directives :**
- @if et @for.
- Affichage conditionnel selon les rôles et les statuts.

**Pipes :**
- Pipe personnalisé pour formater les tarifs (ex. `80 DT`).
- Pipe personnalisé pour présenter les statuts (libellé et couleur).

**Services et injection de dépendances :**
- AuthService.
- PsychologistService.
- AppointmentService.
- MatchingService.
- ReviewService.
- FavoriteService.
- AdminService.

**Routage :**

Exemples :
- /home
- /psychologists
- /psychologists/:id
- /matching
- /patient/dashboard
- /patient/appointments
- /patient/favorites
- /psychologist/dashboard
- /admin/dashboard

**Guards :**
- `authGuard` : bloque l'accès aux espaces privés sans connexion.
- `roleGuard` : limite chaque espace au rôle correspondant (PATIENT, PSYCHOLOGIST, ADMIN).

**Interceptors :**
- `authInterceptor` : ajoute le token JWT dans l'en-tête `Authorization` de chaque requête.
- `errorInterceptor` : gestion centralisée des erreurs HTTP (401 → déconnexion et redirection, 403, 404, 500 → message utilisateur).

**Formulaires réactifs :**

Utilisation de Reactive Forms pour :
- Inscription.
- Connexion.
- Modification des profils.
- Questionnaire de matching.
- Réservation.
- Évaluation.

Des validateurs personnalisés seront développés, notamment :
- validation du tarif (valeur positive et réaliste) ;
- date de rendez-vous ou de disponibilité non passée ;
- heure de fin postérieure à l'heure de début ;
- confirmation du mot de passe.

**HttpClient :**

Utilisé pour communiquer avec l'API REST et effectuer les opérations CRUD.

**Signals :**

Utilisés pour la gestion réactive des états de l'application, notamment l'utilisateur connecté, les rendez-vous, les favoris et les données du dashboard.

**Tests :**

Tests unitaires d'au moins un service (ex. MatchingService ou AuthService) et d'un composant (ex. PsychologistCardComponent).

## 5.2. Backend

Technologies :

- Node.js.
- Express.js.
- PostgreSQL.
- Swagger / OpenAPI.
- JWT pour l'authentification.

Le backend assure :

- La gestion des utilisateurs.
- La gestion des psychologues.
- La vérification des profils.
- Le calcul du matching.
- La gestion des disponibilités.
- La gestion des réservations.
- La gestion des avis et de leur modération.
- La gestion des favoris.
- La validation des données.
- Le contrôle des autorisations.

La logique métier est implémentée côté backend afin de garantir la cohérence et la sécurité des données.

## 5.3. Base de données

SGBD : PostgreSQL.

### Entités principales

**User**
- id
- firstName
- lastName
- email
- passwordHash
- role
- status (ACTIVE, SUSPENDED)
- dateOfBirth
- phone
- city
- createdAt

**PsychologistProfile**
- id
- userId
- biography
- photoUrl
- diplomas
- licenseNumber
- experienceYears
- consultationPrice
- city
- officeAddress
- languages
- verificationStatus
- verificationComment

**Specialty**
- id
- name
- description

**PsychologistSpecialty**
- psychologistId
- specialtyId

**ConcernCategory**
- id
- name

**Concern**
- id
- name
- categoryId

**ConcernSpecialty**
- concernId
- specialtyId

**PsychologistConcern**
- psychologistId
- concernId

**AgeGroup**
- id
- name
- minAge
- maxAge

**PsychologistAgeGroup**
- psychologistId
- ageGroupId

**Availability**
- id
- psychologistId
- date
- startTime
- endTime
- status (AVAILABLE, BOOKED)

**MatchPreference**
- id
- patientId
- age
- city
- budgetMin
- budgetMax
- preferredLanguage
- selectedAvailability

**MatchPreferenceConcern**
- preferenceId
- concernId

**Appointment**
- id
- patientId
- psychologistId
- availabilityId
- appointmentDate
- status
- createdAt

**Review**
- id
- appointmentId
- rating
- comment
- isHidden
- createdAt

**Favorite**
- id
- patientId
- psychologistId
- createdAt

Les relations plusieurs-à-plusieurs sont gérées avec des tables d'association.

Le couple (patientId, psychologistId) de la table Favorite et la colonne appointmentId de la table Review sont uniques.

# 6. API REST et Swagger UI

L'API est documentée avec Swagger UI.

URL prévue :

http://localhost:5000/swagger

### Principaux endpoints

**Authentification**

- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- PUT /api/auth/password

**Psychologues**

- GET /api/psychologists (recherche, filtres et pagination)
- GET /api/psychologists/:id
- POST /api/psychologists
- PUT /api/psychologists/:id
- DELETE /api/psychologists/:id
- PATCH /api/psychologists/:id/submit (soumission pour vérification)

**Matching**

- POST /api/matching
- GET /api/matching/preferences
- PUT /api/matching/preferences

**Spécialités**

- GET /api/specialties
- GET /api/specialties/:id
- POST /api/specialties
- PUT /api/specialties/:id
- DELETE /api/specialties/:id

**Catégories de difficultés**

- GET /api/concern-categories
- GET /api/concern-categories/:id
- POST /api/concern-categories
- PUT /api/concern-categories/:id
- DELETE /api/concern-categories/:id

**Mots-clés (difficultés)**

- GET /api/concerns
- GET /api/concerns/:id
- POST /api/concerns
- PUT /api/concerns/:id
- DELETE /api/concerns/:id
- PUT /api/concerns/:id/specialties (définir les spécialités associées au mot-clé)

**Tranches d'âge**

- GET /api/age-groups
- GET /api/age-groups/:id
- POST /api/age-groups
- PUT /api/age-groups/:id
- DELETE /api/age-groups/:id

**Disponibilités**

- GET /api/availabilities
- GET /api/availabilities/:id
- POST /api/availabilities
- PUT /api/availabilities/:id
- DELETE /api/availabilities/:id

**Rendez-vous**

- GET /api/appointments
- GET /api/appointments/:id
- POST /api/appointments
- PATCH /api/appointments/:id/status (confirmer, refuser, annuler, terminer, absent)

**Avis**

- GET /api/psychologists/:id/reviews
- POST /api/reviews

**Favoris**

- GET /api/favorites
- POST /api/favorites
- DELETE /api/favorites/:psychologistId

**Administration**

- GET /api/admin/users
- PATCH /api/admin/users/:id/status (suspendre / réactiver)
- GET /api/admin/verifications
- PUT /api/admin/verifications/:id
- GET /api/admin/reviews
- PATCH /api/admin/reviews/:id (masquer / réafficher)
- GET /api/admin/statistics

Chaque endpoint précise :
- Sa description.
- Les paramètres attendus.
- Le corps de la requête.
- Les réponses possibles.
- Les codes HTTP.
- Le rôle requis.

L'API propose un CRUD complet sur plusieurs entités, notamment Specialty, Concern, ConcernCategory, AgeGroup et Availability (minimum exigé : deux entités).

# 7. Sécurité et protection des données

La plateforme traite des informations personnelles et certaines informations pouvant révéler des éléments relatifs à la santé mentale.

Les mesures suivantes seront mises en place :

- Authentification sécurisée avec JWT.
- Hachage des mots de passe (bcrypt).
- Contrôle des rôles et des autorisations côté backend.
- Protection des routes côté frontend (Guards).
- Validation des données côté backend.
- Protection contre les injections SQL (requêtes paramétrées / ORM).
- Protection des endpoints sensibles.
- Blocage des comptes suspendus.
- Protection des informations des patients : les réponses au questionnaire ne sont visibles que par le patient concerné.
- Limitation de la collecte des données.
- Gestion sécurisée des tokens.
- Gestion centralisée des erreurs HTTP (Interceptor côté frontend, middleware côté backend).

Les réponses au questionnaire ne doivent pas être utilisées à des fins de diagnostic.

Pour le prototype universitaire, des données fictives seront utilisées. Toute exploitation réelle nécessitera une étude des obligations applicables en Tunisie, notamment celles relatives à la protection des données personnelles et aux données de santé.

# 8. Déploiement avec Docker

Le projet doit pouvoir être lancé avec une seule commande :

`docker compose up --build`

Les conteneurs prévus sont :

**Frontend**
- Angular.
- Build multi-étapes avec Node.js puis Nginx.

**Backend**
- Node.js.
- Express.js.
- API REST.

**Database**
- PostgreSQL, initialisée avec des données de démonstration (spécialités, mots-clés, associations, tranches d'âge, comptes de test).

### Structure des fichiers

- Dockerfile frontend.
- Dockerfile backend.
- docker-compose.yml.
- .dockerignore.
- .env.example.

### URLs d'accès prévues

- Application : http://localhost:4200
- API : http://localhost:5000/api
- Swagger UI : http://localhost:5000/swagger

Les informations sensibles seront conservées dans des variables d'environnement et ne seront jamais publiées dans le dépôt GitHub.

# 9. Organisation GitHub

Le dépôt respecte la convention de nommage demandée par l'enseignant :

`nom-prenom-tammini`

Structure prévue :

```text
nom-prenom-tammini/
├── README.md
├── docker-compose.yml
├── .env.example
├── .dockerignore
│
├── frontend/
│   ├── src/
│   └── Dockerfile
│
├── backend/
│   ├── src/
│   └── Dockerfile
│
├── docs/
│   ├── uml/
│   ├── diagrams/
│   └── swagger/
│
├── rapport/
│
└── presentation/
```

### README.md

Le README contient :

- La présentation du projet.
- La stack technique.
- Les prérequis.
- La commande de lancement.
- Les URLs d'accès.
- Une capture de Swagger UI.
- Les comptes de démonstration.
- La structure du dépôt.
- Les sources externes utilisées (bibliothèques, documentations, ressources graphiques).

### Gestion des branches

Exemples :

- feature/authentication
- feature/psychologist-profiles
- feature/matching
- feature/appointments
- feature/reviews
- feature/favorites
- feature/admin-dashboard
- feature/docker

Les modifications seront intégrées à la branche principale à travers des Pull Requests, avec des commits réguliers et des messages clairs.

### Gestion de projet avec GitHub Projects

Création d'un projet nommé :

**Suivi du projet - Tammini**

Colonnes :

- Backlog.
- À faire.
- En cours.
- En revue.
- Terminé.

Chaque tâche sera représentée par une Issue contenant une description, un responsable, une date limite et un état.

# 10. Exigences non fonctionnelles

**Ergonomie :**

- Interface simple et intuitive.
- Navigation fluide.
- Design cohérent et rassurant (voir charte graphique).
- Responsive design.

**Performance :**

- Chargement optimisé des pages.
- Pagination des résultats.
- Optimisation des requêtes SQL.
- Recherche efficace des psychologues.

**Fiabilité :**

- Contrôle des données.
- Gestion des erreurs.
- Prévention des doubles réservations.
- Cohérence des statuts des rendez-vous.

**Maintenabilité :**

- Architecture modulaire.
- Code réutilisable.
- Séparation frontend/backend.
- Documentation technique.

**Sécurité :**

- Gestion des accès.
- Protection des données personnelles.
- Vérification des permissions.

# 11. Périmètre du projet

## Fonctionnalités incluses dans la première version, par priorité

**Priorité 1 (indispensable) :**

- Authentification et gestion des rôles.
- Guards et Interceptors.
- Gestion des profils professionnels.
- CRUD des spécialités, mots-clés, catégories et tranches d'âge.
- Gestion des disponibilités.
- Réservation des consultations physiques, confirmation ou refus.
- Gestion des rendez-vous.
- Documentation Swagger.
- Conteneurisation Docker.

**Priorité 2 (cœur de valeur) :**

- Vérification des psychologues par l'administrateur.
- Questionnaire de matching.
- Calcul du score de compatibilité.
- Recherche et filtres.
- Notation par étoiles et avis après consultation.

**Priorité 3 (complément) :**

- Gestion des favoris.
- Modération des avis et suspension des comptes.
- Statistiques et dashboards détaillés.

## Fonctionnalités exclues de la première version

Afin de conserver un périmètre réalisable individuellement :

- Envoi de fichiers (photos, justificatifs professionnels).
- Paiement en ligne.
- Consultation vidéo.
- Messagerie instantanée.
- Diagnostic psychologique automatisé.
- Intelligence artificielle clinique.
- Dossier médical électronique.
- Application mobile native.

Ces fonctionnalités pourront être envisagées dans une évolution future.

# 12. Planification prévisionnelle

| Phase | Tâches |
|---|---|
| Phase 1 | Analyse des besoins et cahier des charges |
| Phase 2 | Maquettes et conception UML |
| Phase 3 | Conception de la base de données |
| Phase 4 | Développement de l'API REST |
| Phase 5 | Documentation Swagger |
| Phase 6 | Développement Angular |
| Phase 7 | Intégration frontend/backend |
| Phase 8 | Tests et corrections |
| Phase 9 | Conteneurisation Docker |
| Phase 10 | Documentation et rapport |
| Phase 11 | Préparation de la soutenance |

# 13. Livrables attendus

- Dépôt GitHub complet et à jour.
- Application Angular fonctionnelle.
- API REST fonctionnelle.
- Documentation Swagger UI.
- Base de données PostgreSQL.
- Fichiers Docker.
- README.md.
- Diagrammes UML.
- Rapport PDF.
- Présentation de soutenance.

L'application devra pouvoir être démarrée sur une autre machine avec :

`docker compose up --build`

# 14. Conclusion

Tammini ambitionne de faciliter l'accès à l'accompagnement psychologique en Tunisie à travers une plateforme centralisée, intuitive et personnalisée.

Grâce à son système de matching, ses profils professionnels vérifiés, son système de réservation et ses évaluations, la plateforme vise à améliorer l'expérience de recherche et de mise en relation entre patients et psychologues.

Sur le plan technique, ce projet constitue une opportunité de mettre en pratique les concepts fondamentaux d'Angular, le développement d'une API REST, la gestion d'une base de données relationnelle, la sécurité des applications web et la conteneurisation avec Docker.

**Tammini : trouver le professionnel qui correspond à ses besoins, en toute confiance.**
