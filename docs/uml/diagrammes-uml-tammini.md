# Diagrammes UML de Tammini

Ces diagrammes sont écrits en Mermaid. GitHub les affiche directement dans ce fichier.
Pour les mettre dans le rapport PDF ou la présentation : ouvrir https://mermaid.live, coller le code d'un diagramme, puis exporter en PNG ou SVG.

## 1. Diagramme de cas d'utilisation

```mermaid
flowchart LR
  PAT(["Patient"])
  PSY(["Psychologue"])
  ADM(["Administrateur"])

  subgraph Tammini["Plateforme Tammini"]
    direction TB
    A1["S'inscrire et se connecter"]
    A2["Remplir le questionnaire de matching"]
    A3["Consulter les recommandations"]
    A4["Rechercher et filtrer les psychologues"]
    A5["Gérer ses favoris"]
    A6["Réserver un rendez-vous"]
    A7["Annuler un rendez-vous"]
    A8["Laisser ou supprimer un avis"]

    B1["Compléter et soumettre son profil"]
    B2["Gérer ses disponibilités"]
    B3["Accepter ou refuser une demande"]
    B4["Marquer un rendez-vous terminé ou absent"]
    B5["Consulter ses avis reçus"]

    C1["Vérifier les profils professionnels"]
    C2["Gérer les référentiels"]
    C3["Modérer les avis"]
    C4["Suspendre ou réactiver un compte"]
    C5["Consulter les statistiques"]
  end

  PAT --- A1
  PAT --- A2
  PAT --- A3
  PAT --- A4
  PAT --- A5
  PAT --- A6
  PAT --- A7
  PAT --- A8

  PSY --- A1
  PSY --- B1
  PSY --- B2
  PSY --- B3
  PSY --- B4
  PSY --- B5

  ADM --- C1
  ADM --- C2
  ADM --- C3
  ADM --- C4
  ADM --- C5
```

## 2. Diagramme de classes (modèle de données)

```mermaid
classDiagram
  class User {
    +String id
    +String firstName
    +String lastName
    +String email
    +String passwordHash
    +Role role
    +UserStatus status
    +Date dateOfBirth
    +String phone
    +String city
    +Date createdAt
  }
  class PsychologistProfile {
    +String id
    +String biography
    +String photoUrl
    +String diplomas
    +String licenseNumber
    +Int experienceYears
    +Int consultationPrice
    +String city
    +String officeAddress
    +String[] languages
    +VerificationStatus verificationStatus
    +String verificationComment
  }
  class Specialty {
    +String id
    +String name
    +String description
  }
  class ConcernCategory {
    +String id
    +String name
  }
  class Concern {
    +String id
    +String name
  }
  class AgeGroup {
    +String id
    +String name
    +Int minAge
    +Int maxAge
  }
  class Availability {
    +String id
    +Date date
    +String startTime
    +String endTime
    +AvailabilityStatus status
  }
  class Appointment {
    +String id
    +Date appointmentDate
    +AppointmentStatus status
    +Date createdAt
  }
  class Review {
    +String id
    +Int rating
    +String comment
    +Boolean isHidden
    +Date createdAt
  }
  class Favorite {
    +String id
    +Date createdAt
  }
  class MatchPreference {
    +String id
    +Int age
    +String city
    +Int budgetMin
    +Int budgetMax
    +String preferredLanguage
    +String selectedAvailability
  }

  User "1" --> "0..1" PsychologistProfile : possède
  User "1" --> "0..1" MatchPreference : renseigne
  User "1" --> "*" Appointment : réserve (patient)
  User "1" --> "*" Favorite : ajoute
  PsychologistProfile "1" --> "*" Favorite : est ajouté
  PsychologistProfile "1" --> "*" Availability : propose
  PsychologistProfile "1" --> "*" Appointment : reçoit
  Availability "1" --> "*" Appointment : est demandé par
  Appointment "1" --> "0..1" Review : donne lieu à
  ConcernCategory "1" --> "*" Concern : regroupe
  PsychologistProfile "*" -- "*" Specialty : a pour spécialités
  PsychologistProfile "*" -- "*" Concern : accompagne
  PsychologistProfile "*" -- "*" AgeGroup : accompagne
  Concern "*" -- "*" Specialty : est associé à
  MatchPreference "*" -- "*" Concern : cherche
```

Énumérations utilisées :
- Role : PATIENT, PSYCHOLOGIST, ADMIN
- UserStatus : ACTIVE, SUSPENDED
- VerificationStatus : EN_ATTENTE, VÉRIFIÉ, REFUSÉ, À_COMPLÉTER
- AvailabilityStatus : AVAILABLE, BOOKED
- AppointmentStatus : PENDING, CONFIRMED, REFUSED, CANCELLED, COMPLETED, NO_SHOW

## 3. Diagramme de séquence : réservation d'un rendez-vous

```mermaid
sequenceDiagram
  actor Patient
  participant UI as Angular
  participant API as API Express
  participant DB as PostgreSQL
  actor Psy as Psychologue

  Patient->>UI: Choisit un créneau disponible
  UI->>API: POST /appointments avec availabilityId
  API->>DB: Vérifie profil vérifié, compte actif, créneau libre et futur
  DB-->>API: Créneau disponible
  API->>DB: Crée le rendez-vous au statut PENDING
  API-->>UI: 201 Demande enregistrée
  UI-->>Patient: Demande envoyée, en attente de confirmation

  Psy->>UI: Ouvre ses demandes et confirme
  UI->>API: PATCH /appointments/id/status avec CONFIRMED
  API->>DB: Transaction : revérifie le créneau
  API->>DB: Créneau BOOKED, rendez-vous CONFIRMED
  API->>DB: Autres demandes sur ce créneau passent à REFUSED
  API-->>UI: 200 Rendez-vous confirmé
  UI-->>Psy: Confirmation affichée
```

## 4. Diagramme d'états : cycle de vie d'un rendez-vous

```mermaid
stateDiagram-v2
  [*] --> PENDING : le patient envoie la demande
  PENDING --> CONFIRMED : le psychologue confirme
  PENDING --> REFUSED : le psychologue refuse
  PENDING --> CANCELLED : le patient annule
  CONFIRMED --> CANCELLED : le patient ou le psychologue annule
  CONFIRMED --> COMPLETED : le psychologue termine, après l'heure du créneau
  CONFIRMED --> NO_SHOW : le patient est absent
  REFUSED --> [*]
  CANCELLED --> [*]
  COMPLETED --> [*]
  NO_SHOW --> [*]
```
