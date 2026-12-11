import path from "path";
import swaggerJsdoc from "swagger-jsdoc";

// En développement (tsx), ce fichier est exécuté en .ts depuis src/.
// En production (Docker), il est exécuté en .js depuis dist/.
// On ne lit donc QUE les fichiers du dossier en cours d'exécution, pour éviter les doublons.
const extension = __filename.endsWith(".js") ? "js" : "ts";

// __dirname = src/docs (ou dist/docs) -> on remonte d'un niveau pour scanner tout le dossier.
// replace() : glob attend des "/" même sous Windows.
const sourceRoot = path.join(__dirname, "..").replace(/\\/g, "/");

export const openApiSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Tammini API",
      version: "1.0.0",
      description:
        "API REST de Tammini, plateforme tunisienne de mise en relation entre patients et psychologues.",
    },
    tags: [
      {
        name: "Spécialités",
        description: "Référentiel des spécialités psychologiques.",
      },
      {
        name: "Catégories",
        description: "Catégories des difficultés prises en charge.",
      },
      {
        name: "Mots-clés",
        description: "Mots-clés et associations aux spécialités.",
      },
      {
        name: "Tranches d'âge",
        description: "Référentiel des tranches d'âge.",
      },
      {
        name: "Disponibilités",
        description: "Créneaux de consultation proposés par les psychologues.",
      },
      {
        name: "Rendez-vous",
        description: "Demandes et suivi des rendez-vous patient-psychologue.",
      },
      {
        name: "Admin",
        description: "Statistiques agrégées de la plateforme.",
      },
      {
        name: "Reviews",
        description: "Avis de patients après un rendez-vous terminé.",
      },
      {
        name: "Favoris",
        description: "Gestion privée des psychologues favoris des patients.",
      },
      {
        name: "Matching",
        description: "Préférences privées et recommandations de psychologues.",
      },
    ],
    servers: [
      {
        url: "http://localhost:5000/api",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        PublicUser: {
          type: "object",
          required: [
            "id",
            "firstName",
            "lastName",
            "email",
            "role",
            "status",
            "createdAt",
            "updatedAt",
          ],
          properties: {
            id: { type: "string", example: "cm123user" },
            firstName: { type: "string", example: "Nour" },
            lastName: { type: "string", example: "Patient" },
            email: {
              type: "string",
              format: "email",
              example: "patient@example.tn",
            },
            role: {
              type: "string",
              enum: ["PATIENT", "PSYCHOLOGIST", "ADMIN"],
            },
            status: { type: "string", enum: ["ACTIVE", "SUSPENDED"] },
            dateOfBirth: { type: "string", format: "date", nullable: true },
            phone: { type: "string", nullable: true },
            city: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        RegisterRequest: {
          type: "object",
          required: ["firstName", "lastName", "email", "password"],
          properties: {
            firstName: { type: "string", example: "Nour" },
            lastName: { type: "string", example: "Patient" },
            email: {
              type: "string",
              format: "email",
              example: "nour@example.tn",
            },
            password: { type: "string", minLength: 8, example: "Secure123" },
            dateOfBirth: {
              type: "string",
              format: "date",
              example: "1998-06-15",
            },
            phone: { type: "string", example: "20123456" },
            city: { type: "string", example: "Tunis" },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "patient@example.tn",
            },
            password: { type: "string", example: "Password123!" },
          },
        },
        AuthResponse: {
          type: "object",
          required: ["token", "user"],
          properties: {
            token: {
              type: "string",
              example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            },
            user: { $ref: "#/components/schemas/PublicUser" },
          },
        },
        PsychologistReference: {
          type: "object",
          required: ["id", "name"],
          properties: {
            id: { type: "string" },
            name: { type: "string" },
          },
        },
        ErrorResponse: {
          type: "object",
          required: ["message", "status"],
          properties: {
            message: { type: "string", example: "Validation failed." },
            status: { type: "integer", example: 400 },
            errors: {
              type: "object",
              additionalProperties: {
                type: "array",
                items: { type: "string" },
              },
            },
          },
        },
        Specialty: {
          type: "object",
          required: ["id", "name"],
          properties: {
            id: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            name: {
              type: "string",
              minLength: 2,
              maxLength: 80,
              example: "Psychologie clinique",
            },
            description: {
              type: "string",
              nullable: true,
              maxLength: 500,
              example: "Accompagnement psychologique clinique.",
            },
          },
        },
        SpecialtyInput: {
          type: "object",
          required: ["name"],
          properties: {
            name: {
              type: "string",
              minLength: 2,
              maxLength: 80,
              example: "Psychologie clinique",
            },
            description: { type: "string", nullable: true, maxLength: 500 },
          },
        },
        SpecialtyUpdateInput: {
          type: "object",
          minProperties: 1,
          properties: {
            name: {
              type: "string",
              minLength: 2,
              maxLength: 80,
              example: "Psychologie clinique",
            },
            description: { type: "string", nullable: true, maxLength: 500 },
          },
        },
        ConcernCategorySummary: {
          type: "object",
          required: ["id", "name"],
          properties: {
            id: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            name: { type: "string", minLength: 1, example: "Émotions" },
          },
        },
        ConcernSummary: {
          type: "object",
          required: ["id", "name", "categoryId"],
          properties: {
            id: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            name: { type: "string", minLength: 1, example: "Anxiété" },
            categoryId: {
              type: "string",
              example: "clx8k2j0a0000abcd1234efgh",
            },
          },
        },
        ConcernCategory: {
          allOf: [
            { $ref: "#/components/schemas/ConcernCategorySummary" },
            {
              type: "object",
              properties: {
                concerns: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ConcernSummary" },
                },
              },
            },
          ],
        },
        ConcernCategoryInput: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string", minLength: 1, example: "Émotions" },
          },
        },
        ConcernCategoryUpdateInput: {
          type: "object",
          minProperties: 1,
          properties: {
            name: { type: "string", minLength: 1, example: "Émotions" },
          },
        },
        Concern: {
          allOf: [
            { $ref: "#/components/schemas/ConcernSummary" },
            {
              type: "object",
              required: ["category", "specialties"],
              properties: {
                category: {
                  $ref: "#/components/schemas/ConcernCategorySummary",
                },
                specialties: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Specialty" },
                },
              },
            },
          ],
        },
        ConcernInput: {
          type: "object",
          required: ["name", "categoryId"],
          properties: {
            name: { type: "string", minLength: 1, example: "Anxiété" },
            categoryId: {
              type: "string",
              example: "clx8k2j0a0000abcd1234efgh",
            },
            specialtyIds: {
              type: "array",
              items: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            },
          },
        },
        ConcernUpdateInput: {
          type: "object",
          minProperties: 1,
          properties: {
            name: { type: "string", minLength: 1, example: "Anxiété" },
            categoryId: {
              type: "string",
              example: "clx8k2j0a0000abcd1234efgh",
            },
            specialtyIds: {
              type: "array",
              items: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            },
          },
        },
        ConcernSpecialtiesInput: {
          type: "object",
          required: ["specialtyIds"],
          properties: {
            specialtyIds: {
              type: "array",
              items: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            },
          },
        },
        AgeGroup: {
          type: "object",
          required: ["id", "name", "minAge", "maxAge"],
          properties: {
            id: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            name: { type: "string", minLength: 1, example: "Adolescents" },
            minAge: { type: "integer", minimum: 0, maximum: 120, example: 13 },
            maxAge: {
              type: "integer",
              minimum: 0,
              maximum: 120,
              nullable: true,
              example: 17,
            },
          },
        },
        AgeGroupInput: {
          type: "object",
          required: ["name", "minAge"],
          properties: {
            name: { type: "string", minLength: 1, example: "Adolescents" },
            minAge: { type: "integer", minimum: 0, maximum: 120, example: 13 },
            maxAge: {
              type: "integer",
              minimum: 0,
              maximum: 120,
              nullable: true,
              example: 17,
            },
          },
        },
        AgeGroupUpdateInput: {
          type: "object",
          minProperties: 1,
          properties: {
            name: { type: "string", minLength: 1, example: "Adolescents" },
            minAge: { type: "integer", minimum: 0, maximum: 120, example: 13 },
            maxAge: {
              type: "integer",
              minimum: 0,
              maximum: 120,
              nullable: true,
              example: 17,
            },
          },
        },
        Availability: {
          type: "object",
          required: ["id", "psychologistId", "date", "startTime", "endTime", "status"],
          properties: {
            id: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            psychologistId: { type: "string", example: "clx8k2j0a0000abcd1234efgi" },
            date: { type: "string", format: "date", example: "2026-12-18" },
            startTime: { type: "string", pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$", example: "09:00" },
            endTime: { type: "string", pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$", example: "10:00" },
            status: { type: "string", enum: ["AVAILABLE", "BOOKED"] },
          },
        },
        AvailabilityInput: {
          type: "object",
          required: ["date", "startTime", "endTime"],
          properties: {
            date: { type: "string", format: "date", example: "2026-12-18" },
            startTime: { type: "string", pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$", example: "09:00" },
            endTime: { type: "string", pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$", example: "10:00" },
          },
        },
        AvailabilityUpdateInput: {
          type: "object",
          minProperties: 1,
          properties: {
            date: { type: "string", format: "date", example: "2026-12-19" },
            startTime: { type: "string", pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$", example: "10:00" },
            endTime: { type: "string", pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$", example: "11:00" },
          },
        },
        AppointmentStatus: {
          type: "string",
          enum: ["PENDING", "CONFIRMED", "REFUSED", "CANCELLED", "COMPLETED", "NO_SHOW"],
        },
        CreateAppointmentInput: {
          type: "object",
          required: ["availabilityId"],
          properties: {
            availabilityId: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
          },
        },
        UpdateAppointmentStatusInput: {
          type: "object",
          required: ["status"],
          properties: {
            status: { $ref: "#/components/schemas/AppointmentStatus" },
          },
        },
        AppointmentPatient: {
          type: "object",
          properties: {
            firstName: { type: "string", example: "Nour" },
            lastName: { type: "string", example: "Patient" },
            phone: { type: "string", nullable: true, example: "20123456" },
          },
        },
        AppointmentPsychologist: {
          type: "object",
          properties: {
            id: { type: "string", example: "clx8k2j0a0000abcd1234efgi" },
            photoUrl: { type: "string", format: "uri", nullable: true },
            city: { type: "string", nullable: true, example: "Tunis" },
            officeAddress: { type: "string", nullable: true },
            user: {
              type: "object",
              properties: {
                firstName: { type: "string", example: "Amira" },
                lastName: { type: "string", example: "Ben Youssef" },
              },
            },
          },
        },
        Appointment: {
          type: "object",
          required: [
            "id", "patientId", "psychologistId", "availabilityId",
            "appointmentDate", "status", "createdAt", "availability",
          ],
          properties: {
            id: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            patientId: { type: "string", example: "clx8k2j0a0000abcd1234efgi" },
            psychologistId: { type: "string", example: "clx8k2j0a0000abcd1234efgj" },
            availabilityId: { type: "string", example: "clx8k2j0a0000abcd1234efgk" },
            appointmentDate: { type: "string", format: "date-time" },
            status: { $ref: "#/components/schemas/AppointmentStatus" },
            createdAt: { type: "string", format: "date-time" },
            availability: {
              type: "object",
              properties: {
                date: { type: "string", format: "date" },
                startTime: { type: "string", example: "09:00" },
                endTime: { type: "string", example: "10:00" },
              },
            },
            psychologist: { $ref: "#/components/schemas/AppointmentPsychologist" },
            patient: { $ref: "#/components/schemas/AppointmentPatient" },
          },
        },
        AppointmentPage: {
          type: "object",
          required: ["items", "total", "page", "limit", "totalPages"],
          properties: {
            items: {
              type: "array",
              items: { $ref: "#/components/schemas/Appointment" },
            },
            total: { type: "integer", example: 12 },
            page: { type: "integer", example: 1 },
            limit: { type: "integer", example: 10 },
            totalPages: { type: "integer", example: 2 },
          },
        },
        CreateReviewInput: {
          type: "object",
          required: ["appointmentId", "rating"],
          properties: {
            appointmentId: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            rating: { type: "integer", minimum: 1, maximum: 5, example: 5 },
            comment: { type: "string", maxLength: 500, example: "Une expérience très positive." },
          },
        },
        Review: {
          type: "object",
          required: ["id", "appointmentId", "rating", "comment", "isHidden", "createdAt"],
          properties: {
            id: { type: "string" },
            appointmentId: { type: "string" },
            rating: { type: "integer", minimum: 1, maximum: 5 },
            comment: { type: "string", nullable: true },
            isHidden: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        CreateFavoriteInput: {
          type: "object",
          required: ["psychologistId"],
          properties: {
            psychologistId: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
          },
        },
        Favorite: {
          type: "object",
          required: ["id", "patientId", "psychologistId", "createdAt"],
          properties: {
            id: { type: "string" },
            patientId: { type: "string" },
            psychologistId: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        MyReview: {
          allOf: [
            { $ref: "#/components/schemas/Review" },
            {
              type: "object",
              properties: {
                appointmentDate: { type: "string", format: "date-time" },
                appointmentStatus: { $ref: "#/components/schemas/AppointmentStatus" },
                psychologist: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    firstName: { type: "string" },
                    lastName: { type: "string" },
                    city: { type: "string", nullable: true },
                    photoUrl: { type: "string", format: "uri", nullable: true },
                  },
                },
              },
            },
          ],
        },
        PsychologistReview: {
          type: "object",
          required: ["id", "appointmentId", "rating", "comment", "createdAt", "patientName", "appointmentDate"],
          properties: {
            id: { type: "string" },
            appointmentId: { type: "string" },
            rating: { type: "integer", minimum: 1, maximum: 5 },
            comment: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            patientName: { type: "string", example: "Nour P." },
            appointmentDate: { type: "string", format: "date-time" },
          },
        },
        PsychologistReviewPage: {
          type: "object",
          required: ["items", "meta"],
          properties: {
            items: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReview" },
            },
            meta: {
              type: "object",
              required: ["total", "page", "limit", "totalPages", "averageRating", "reviewCount"],
              properties: {
                total: { type: "integer" },
                page: { type: "integer" },
                limit: { type: "integer" },
                totalPages: { type: "integer" },
                averageRating: { type: "number", nullable: true },
                reviewCount: { type: "integer" },
              },
            },
            AdminStatistics: {
              type: "object",
              required: ["users", "psychologists", "appointments", "reviews"],
              properties: {
                users: {
                  type: "object",
                  required: ["total", "patients", "psychologists", "suspendedAccounts"],
                  properties: {
                    total: { type: "integer" },
                    patients: { type: "integer" },
                    psychologists: { type: "integer" },
                    suspendedAccounts: { type: "integer" },
                  },
                },
                psychologists: {
                  type: "object",
                  required: ["pending", "verified", "refused", "toComplete"],
                  properties: {
                    pending: { type: "integer" },
                    verified: { type: "integer" },
                    refused: { type: "integer" },
                    toComplete: { type: "integer" },
                  },
                },
                appointments: {
                  type: "object",
                  required: ["total", "byStatus"],
                  properties: {
                    total: { type: "integer" },
                    byStatus: {
                      type: "object",
                      required: [
                        "PENDING",
                        "CONFIRMED",
                        "REFUSED",
                        "CANCELLED",
                        "COMPLETED",
                        "NO_SHOW",
                      ],
                      properties: {
                        PENDING: { type: "integer" },
                        CONFIRMED: { type: "integer" },
                        REFUSED: { type: "integer" },
                        CANCELLED: { type: "integer" },
                        COMPLETED: { type: "integer" },
                        NO_SHOW: { type: "integer" },
                      },
                    },
                  },
                },
                reviews: {
                  type: "object",
                  required: ["totalVisible", "totalHidden", "averageRating"],
                  properties: {
                    totalVisible: { type: "integer" },
                    totalHidden: { type: "integer" },
                    averageRating: { type: "number", nullable: true },
                  },
                },
              },
            },
          },
        },
        PsychologistSearchItem: {
          type: "object",
          required: [
            "id", "firstName", "lastName", "photoUrl", "city", "consultationPrice",
            "experienceYears", "languages", "specialties", "concerns", "averageRating", "reviewCount",
          ],
          properties: {
            id: { type: "string" },
            firstName: { type: "string" },
            lastName: { type: "string" },
            photoUrl: { type: "string", format: "uri", nullable: true },
            city: { type: "string", nullable: true },
            consultationPrice: { type: "number", nullable: true },
            experienceYears: { type: "integer" },
            languages: { type: "array", items: { type: "string", enum: ["AR", "FR", "EN"] } },
            specialties: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" },
            },
            concerns: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" },
            },
            averageRating: { type: "number", nullable: true },
            reviewCount: { type: "integer" },
          },
        },
        PsychologistFavoriteItem: {
          allOf: [
            { $ref: "#/components/schemas/PsychologistSearchItem" },
            {
              type: "object",
              required: ["isFavorite"],
              properties: {
                isFavorite: { type: "boolean", example: true },
              },
            },
          ],
        },
        PsychologistSearchResponse: {
          type: "object",
          required: ["items", "total", "page", "limit", "totalPages"],
          properties: {
            items: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistSearchItem" },
            },
            total: { type: "integer" },
            page: { type: "integer" },
            limit: { type: "integer" },
            totalPages: { type: "integer" },
          },
        },
        MatchingPreferencesInput: {
          type: "object",
          description: "Fournir age ou dateOfBirth, mais pas les deux.",
          required: [
            "concernIds",
            "preferredLanguage",
            "city",
            "budgetMin",
            "budgetMax",
            "selectedAvailability",
          ],
          anyOf: [{ required: ["age"] }, { required: ["dateOfBirth"] }],
          properties: {
            age: { type: "integer", minimum: 0, maximum: 120, example: 28 },
            dateOfBirth: { type: "string", format: "date", example: "1998-06-15" },
            concernIds: {
              type: "array",
              minItems: 1,
              items: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            },
            preferredLanguage: { type: "string", enum: ["AR", "FR", "EN"] },
            city: { type: "string", example: "Tunis" },
            budgetMin: { type: "number", minimum: 0, nullable: true, example: 50 },
            budgetMax: { type: "number", minimum: 0, nullable: true, example: 80 },
            selectedAvailability: {
              type: "array",
              minItems: 1,
              items: {
                type: "string",
                enum: ["MORNING", "AFTERNOON", "EVENING", "FLEXIBLE"],
              },
            },
          },
        },
        MatchingPreferences: {
          type: "object",
          required: [
            "age",
            "city",
            "budgetMin",
            "budgetMax",
            "preferredLanguage",
            "selectedAvailability",
            "concernIds",
          ],
          properties: {
            age: { type: "integer", nullable: true, example: 28 },
            city: { type: "string", nullable: true, example: "Tunis" },
            budgetMin: { type: "number", nullable: true, example: 50 },
            budgetMax: { type: "number", nullable: true, example: 80 },
            preferredLanguage: { type: "string", enum: ["AR", "FR", "EN"], nullable: true },
            selectedAvailability: {
              type: "array",
              items: {
                type: "string",
                enum: ["MORNING", "AFTERNOON", "EVENING", "FLEXIBLE"],
              },
            },
            concernIds: {
              type: "array",
              items: { type: "string", example: "clx8k2j0a0000abcd1234efgh" },
            },
          },
        },
        MatchingScoreDetails: {
          type: "object",
          required: ["difficulties", "specialties", "age", "city", "language", "budget"],
          properties: {
            difficulties: { type: "number", minimum: 0, maximum: 100 },
            specialties: { type: "number", minimum: 0, maximum: 100 },
            age: { type: "number", minimum: 0, maximum: 100 },
            city: { type: "number", minimum: 0, maximum: 100 },
            language: { type: "number", minimum: 0, maximum: 100 },
            budget: { type: "number", minimum: 0, maximum: 100 },
          },
        },
        MatchingResult: {
          allOf: [
            { $ref: "#/components/schemas/PsychologistSearchItem" },
            {
              type: "object",
              required: ["score", "scoreDetails", "reasons"],
              properties: {
                score: { type: "integer", minimum: 0, maximum: 100, example: 86 },
                scoreDetails: { $ref: "#/components/schemas/MatchingScoreDetails" },
                reasons: {
                  type: "array",
                  maxItems: 4,
                  items: { type: "string", example: "Parle français" },
                },
              },
            },
          ],
        },
        MatchingResponse: {
          type: "object",
          required: ["items", "total", "availabilityFilterApplied"],
          properties: {
            items: {
              type: "array",
              maxItems: 20,
              items: { $ref: "#/components/schemas/MatchingResult" },
            },
            total: { type: "integer", example: 3 },
            availabilityFilterApplied: { type: "boolean", example: true },
          },
        },
        PsychologistPublicProfile: {
          type: "object",
          properties: {
            id: { type: "string" },
            firstName: { type: "string" },
            lastName: { type: "string" },
            biography: { type: "string", nullable: true },
            photoUrl: { type: "string", format: "uri", nullable: true },
            diplomas: { type: "string", nullable: true },
            experienceYears: { type: "integer" },
            consultationPrice: { type: "number", nullable: true },
            city: { type: "string", nullable: true },
            officeAddress: { type: "string", nullable: true },
            languages: { type: "array", items: { type: "string", enum: ["AR", "FR", "EN"] } },
            specialties: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" },
            },
            concerns: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" },
            },
            ageGroups: {
              type: "array",
              items: { $ref: "#/components/schemas/AgeGroup" },
            },
            averageRating: { type: "number", nullable: true },
            reviewCount: { type: "integer" },
            isFavorite: { type: "boolean", example: false },
          },
        },
        PsychologistOwnProfile: {
          type: "object",
          properties: {
            id: { type: "string" },
            userId: { type: "string" },
            user: { $ref: "#/components/schemas/PublicUser" },
            biography: { type: "string", nullable: true },
            photoUrl: { type: "string", format: "uri", nullable: true },
            diplomas: { type: "string", nullable: true },
            licenseNumber: { type: "string", nullable: true },
            experienceYears: { type: "integer" },
            consultationPrice: { type: "number", nullable: true },
            city: { type: "string", nullable: true },
            officeAddress: { type: "string", nullable: true },
            languages: { type: "array", items: { type: "string", enum: ["AR", "FR", "EN"] } },
            verificationStatus: {
              type: "string",
              enum: ["EN_ATTENTE", "VERIFIE", "REFUSE", "A_COMPLETER"],
            },
            verificationComment: { type: "string", nullable: true },
            specialties: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" },
            },
            concerns: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" },
            },
            ageGroups: {
              type: "array",
              items: { $ref: "#/components/schemas/AgeGroup" },
            },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        PsychologistProfileUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            biography: { type: "string", nullable: true, maxLength: 2000 },
            photoUrl: { type: "string", format: "uri", nullable: true },
            diplomas: { type: "string", nullable: true },
            licenseNumber: { type: "string", nullable: true },
            experienceYears: { type: "integer", minimum: 0, maximum: 60 },
            consultationPrice: {
              type: "number",
              minimum: 20,
              maximum: 500,
              nullable: true,
            },
            city: { type: "string", nullable: true },
            officeAddress: { type: "string", nullable: true },
            languages: { type: "array", items: { type: "string", enum: ["AR", "FR", "EN"] } },
            specialtyIds: { type: "array", items: { type: "string" } },
            concernIds: { type: "array", items: { type: "string" } },
            ageGroupIds: { type: "array", items: { type: "string" } },
          },
        },
        VerificationListItem: {
          type: "object",
          required: [
            "id", "city", "diplomas", "licenseNumber", "verificationStatus",
            "updatedAt", "firstName", "lastName", "email",
          ],
          properties: {
            id: { type: "string" },
            firstName: { type: "string" },
            lastName: { type: "string" },
            email: { type: "string", format: "email" },
            city: { type: "string", nullable: true },
            diplomas: { type: "string", nullable: true },
            licenseNumber: { type: "string", nullable: true },
            verificationStatus: {
              type: "string",
              enum: ["EN_ATTENTE", "VERIFIE", "REFUSE", "A_COMPLETER"],
            },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        VerificationDecisionRequest: {
          type: "object",
          required: ["status"],
          properties: {
            status: { type: "string", enum: ["VERIFIE", "REFUSE", "A_COMPLETER"] },
            comment: { type: "string" },
          },
        },
        MissingFieldsErrorResponse: {
          type: "object",
          required: ["message", "status", "missingFields"],
          properties: {
            message: { type: "string" },
            status: { type: "integer" },
            missingFields: { type: "array", items: { type: "string" } },
          },
        },
      },
    },
  },
  // Scanne routes/ aujourd'hui, et modules/ (auth, specialties...) plus tard
  apis: [`${sourceRoot}/**/*.${extension}`],
});
