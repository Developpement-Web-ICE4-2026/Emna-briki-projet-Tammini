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
        "API REST de Tammini, plateforme tunisienne de mise en relation entre patients et psychologues."
    },
    tags: [
      { name: "Psychologues", description: "Recherche et gestion des profils psychologues." },
      { name: "Administration", description: "Examen et vérification des profils professionnels." },
      { name: "Spécialités", description: "Référentiel des spécialités." },
      { name: "Catégories", description: "Catégories des mots-clés d'accompagnement." },
      { name: "Mots-clés", description: "Référentiel des motifs d'accompagnement." },
      { name: "Tranches d'âge", description: "Référentiel des tranches d'âge." }
    ],
    servers: [
      {
        url: "http://localhost:5000/api"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      },
      schemas: {
        PublicUser: {
          type: "object",
          required: ["id", "firstName", "lastName", "email", "role", "status", "createdAt", "updatedAt"],
          properties: {
            id: { type: "string", example: "cm12345678901234567890124" },
            firstName: { type: "string", example: "Nour" },
            lastName: { type: "string", example: "Patient" },
            email: { type: "string", format: "email", example: "patient@example.tn" },
            role: { type: "string", enum: ["PATIENT", "PSYCHOLOGIST", "ADMIN"] },
            status: { type: "string", enum: ["ACTIVE", "SUSPENDED"] },
            dateOfBirth: { type: "string", format: "date", nullable: true },
            phone: { type: "string", nullable: true },
            city: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" }
          }
        },
        RegisterRequest: {
          type: "object",
          required: ["firstName", "lastName", "email", "password"],
          properties: {
            firstName: { type: "string", example: "Nour" },
            lastName: { type: "string", example: "Patient" },
            email: { type: "string", format: "email", example: "nour@example.tn" },
            password: { type: "string", minLength: 8, example: "Secure123" },
            dateOfBirth: { type: "string", format: "date", example: "1998-06-15" },
            phone: { type: "string", example: "20123456" },
            city: { type: "string", example: "Tunis" }
          }
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email", example: "patient@example.tn" },
            password: { type: "string", example: "Password123!" }
          }
        },
        AuthResponse: {
          type: "object",
          required: ["token", "user"],
          properties: {
            token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
            user: { $ref: "#/components/schemas/PublicUser" }
          }
        },
        PsychologistReference: {
          type: "object",
          required: ["id", "name"],
          properties: {
            id: { type: "string", example: "cm12345678901234567890125" },
            name: { type: "string", example: "Psychologie clinique" }
          }
        },
        Specialty: {
          type: "object",
          required: ["id", "name", "description"],
          properties: {
            id: { type: "string", example: "cm12345678901234567890125" },
            name: { type: "string", example: "Psychologie clinique" },
            description: { type: "string", nullable: true, example: "Accompagnement clinique." }
          }
        },
        ConcernCategory: {
          type: "object",
          required: ["id", "name"],
          properties: {
            id: { type: "string", example: "cm12345678901234567890128" },
            name: { type: "string", example: "Émotions" }
          }
        },
        Concern: {
          type: "object",
          required: ["id", "name", "categoryId", "category", "specialties"],
          properties: {
            id: { type: "string", example: "cm12345678901234567890126" },
            name: { type: "string", example: "Anxiété" },
            categoryId: { type: "string", example: "cm12345678901234567890128" },
            category: { $ref: "#/components/schemas/ConcernCategory" },
            specialties: {
              type: "array",
              items: { $ref: "#/components/schemas/Specialty" }
            }
          }
        },
        ConcernCategoryWithConcerns: {
          type: "object",
          required: ["id", "name", "concerns"],
          properties: {
            id: { type: "string", example: "cm12345678901234567890128" },
            name: { type: "string", example: "Émotions" },
            concerns: {
              type: "array",
              items: { $ref: "#/components/schemas/ConcernCategoryConcern" }
            }
          }
        },
        ConcernCategoryConcern: {
          type: "object",
          required: ["id", "name", "categoryId", "specialties"],
          properties: {
            id: { type: "string", example: "cm12345678901234567890126" },
            name: { type: "string", example: "Anxiété" },
            categoryId: { type: "string", example: "cm12345678901234567890128" },
            specialties: {
              type: "array",
              items: { $ref: "#/components/schemas/Specialty" }
            }
          }
        },
        SpecialtyWriteRequest: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 80, example: "Psychologie clinique" },
            description: { type: "string", nullable: true, maxLength: 500, example: "Accompagnement clinique." }
          }
        },
        SpecialtyUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            name: { type: "string", minLength: 2, maxLength: 80, example: "Psychologie clinique" },
            description: { type: "string", nullable: true, maxLength: 500, example: "Description mise à jour." }
          }
        },
        ConcernCategoryWriteRequest: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 80, example: "Émotions" }
          }
        },
        ConcernCategoryUpdateRequest: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 80, example: "Vie émotionnelle" }
          }
        },
        ConcernCreateRequest: {
          type: "object",
          required: ["name", "categoryId"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 80, example: "Anxiété" },
            categoryId: { type: "string", example: "cm12345678901234567890128" },
            specialtyIds: {
              type: "array",
              items: { type: "string", example: "cm12345678901234567890125" }
            }
          }
        },
        ConcernUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            name: { type: "string", minLength: 2, maxLength: 80, example: "Anxiété" },
            categoryId: { type: "string", example: "cm12345678901234567890128" },
            specialtyIds: {
              type: "array",
              items: { type: "string", example: "cm12345678901234567890125" }
            }
          }
        },
        ConcernSpecialtiesRequest: {
          type: "object",
          required: ["specialtyIds"],
          properties: {
            specialtyIds: {
              type: "array",
              items: { type: "string", example: "cm12345678901234567890125" }
            }
          }
        },
        AgeGroupCreateRequest: {
          type: "object",
          required: ["name", "minAge"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 80, example: "Adultes" },
            minAge: { type: "integer", minimum: 0, maximum: 120, example: 18 },
            maxAge: { type: "integer", minimum: 0, maximum: 120, nullable: true, example: 64 }
          }
        },
        AgeGroupUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            name: { type: "string", minLength: 2, maxLength: 80, example: "Adultes" },
            minAge: { type: "integer", minimum: 0, maximum: 120, example: 18 },
            maxAge: { type: "integer", minimum: 0, maximum: 120, nullable: true, example: 64 }
          }
        },
        AgeGroup: {
          type: "object",
          required: ["id", "name", "minAge", "maxAge"],
          properties: {
            id: { type: "string", example: "cm12345678901234567890127" },
            name: { type: "string", example: "Adultes" },
            minAge: { type: "integer", minimum: 0, maximum: 120, example: 18 },
            maxAge: { type: "integer", minimum: 0, maximum: 120, nullable: true, example: 64 }
          }
        },
        PsychologistSearchItem: {
          type: "object",
          required: [
            "id", "firstName", "lastName", "photoUrl", "city", "consultationPrice",
            "experienceYears", "languages", "specialties", "concerns", "averageRating", "reviewCount"
          ],
          properties: {
            id: { type: "string", example: "cm12345678901234567890123" },
            firstName: { type: "string", example: "Amira" },
            lastName: { type: "string", example: "Ben Youssef" },
            photoUrl: { type: "string", format: "uri", nullable: true },
            city: { type: "string", nullable: true, example: "Tunis" },
            consultationPrice: { type: "number", nullable: true, example: 80 },
            experienceYears: { type: "integer", example: 8 },
            languages: { type: "array", items: { type: "string", enum: ["AR", "FR", "EN"] } },
            specialties: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" }
            },
            concerns: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" }
            },
            averageRating: { type: "number", nullable: true, example: null },
            reviewCount: { type: "integer", example: 0 }
          }
        },
        PsychologistSearchResponse: {
          type: "object",
          required: ["items", "total", "page", "limit", "totalPages"],
          properties: {
            items: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistSearchItem" }
            },
            total: { type: "integer", example: 12 },
            page: { type: "integer", example: 1 },
            limit: { type: "integer", example: 9 },
            totalPages: { type: "integer", example: 2 }
          }
        },
        PsychologistPublicProfile: {
          type: "object",
          required: [
            "id", "firstName", "lastName", "biography", "photoUrl", "diplomas",
            "experienceYears", "consultationPrice", "city", "officeAddress", "languages",
            "specialties", "concerns", "ageGroups", "averageRating", "reviewCount"
          ],
          properties: {
            id: { type: "string", example: "cm12345678901234567890123" },
            firstName: { type: "string", example: "Amira" },
            lastName: { type: "string", example: "Ben Youssef" },
            biography: { type: "string", nullable: true },
            photoUrl: { type: "string", format: "uri", nullable: true },
            diplomas: { type: "string", nullable: true },
            experienceYears: { type: "integer", example: 8 },
            consultationPrice: { type: "number", nullable: true, example: 80 },
            city: { type: "string", nullable: true, example: "Tunis" },
            officeAddress: { type: "string", nullable: true },
            languages: { type: "array", items: { type: "string", enum: ["AR", "FR", "EN"] } },
            specialties: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" }
            },
            concerns: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" }
            },
            ageGroups: {
              type: "array",
              items: {
                type: "object",
                required: ["id", "name", "minAge", "maxAge"],
                properties: {
                  id: { type: "string", example: "cm12345678901234567890127" },
                  name: { type: "string", example: "Adultes" },
                  minAge: { type: "integer", example: 18 },
                  maxAge: { type: "integer", nullable: true, example: 64 }
                }
              }
            },
            averageRating: { type: "number", nullable: true, example: null },
            reviewCount: { type: "integer", example: 0 }
          }
        },
        PsychologistOwnProfile: {
          type: "object",
          description: "Profil privé retourné au psychologue propriétaire ou à l'administrateur.",
          properties: {
            id: { type: "string", example: "cm12345678901234567890123" },
            userId: { type: "string", example: "cm12345678901234567890124" },
            user: {
              type: "object",
              properties: {
                id: { type: "string", example: "cm12345678901234567890124" },
                firstName: { type: "string", example: "Amira" },
                lastName: { type: "string", example: "Ben Youssef" },
                email: { type: "string", format: "email", example: "amira@example.tn" },
                phone: { type: "string", nullable: true },
                city: { type: "string", nullable: true }
              }
            },
            biography: { type: "string", nullable: true, maxLength: 2000 },
            photoUrl: { type: "string", format: "uri", nullable: true },
            diplomas: { type: "string", nullable: true },
            licenseNumber: { type: "string", nullable: true, example: "TN-PSY-2040" },
            experienceYears: { type: "integer", example: 8 },
            consultationPrice: { type: "number", nullable: true, example: 80 },
            city: { type: "string", nullable: true, example: "Tunis" },
            officeAddress: { type: "string", nullable: true },
            languages: { type: "array", items: { type: "string", enum: ["AR", "FR", "EN"] } },
            verificationStatus: {
              type: "string",
              enum: ["EN_ATTENTE", "VERIFIE", "REFUSE", "A_COMPLETER"]
            },
            verificationComment: { type: "string", nullable: true },
            specialties: {
              type: "array",
              items: { $ref: "#/components/schemas/PsychologistReference" }
            },
            concerns: { type: "array", items: { type: "object" } },
            ageGroups: { type: "array", items: { type: "object" } },
            updatedAt: { type: "string", format: "date-time" }
          }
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
            consultationPrice: { type: "number", minimum: 20, maximum: 500, nullable: true },
            city: { type: "string", nullable: true },
            officeAddress: { type: "string", nullable: true },
            languages: { type: "array", items: { type: "string", enum: ["AR", "FR", "EN"] } },
            specialtyIds: { type: "array", items: { type: "string", example: "cm12345678901234567890125" } },
            concernIds: { type: "array", items: { type: "string", example: "cm12345678901234567890126" } },
            ageGroupIds: { type: "array", items: { type: "string", example: "cm12345678901234567890127" } }
          }
        },
        VerificationListItem: {
          type: "object",
          required: [
            "id", "city", "diplomas", "licenseNumber", "verificationStatus",
            "updatedAt", "firstName", "lastName", "email"
          ],
          properties: {
            id: { type: "string", example: "cm12345678901234567890123" },
            firstName: { type: "string", example: "Amira" },
            lastName: { type: "string", example: "Ben Youssef" },
            email: { type: "string", format: "email", example: "amira@example.tn" },
            city: { type: "string", nullable: true, example: "Tunis" },
            diplomas: { type: "string", nullable: true },
            licenseNumber: { type: "string", nullable: true },
            verificationStatus: { type: "string", enum: ["EN_ATTENTE", "VERIFIE", "REFUSE", "A_COMPLETER"] },
            updatedAt: { type: "string", format: "date-time" }
          }
        },
        VerificationDecisionRequest: {
          type: "object",
          required: ["status"],
          properties: {
            status: { type: "string", enum: ["VERIFIE", "REFUSE", "A_COMPLETER"] },
            comment: {
              type: "string",
              description: "Obligatoire avec au moins 5 caractères sauf pour VERIFIE.",
              example: "Merci de préciser votre expérience."
            }
          },
          example: { status: "VERIFIE" }
        },
        MissingFieldsErrorResponse: {
          type: "object",
          required: ["message", "status", "missingFields"],
          properties: {
            message: { type: "string", example: "Le profil est incomplet." },
            status: { type: "integer", example: 400 },
            missingFields: {
              type: "array",
              items: { type: "string" },
              example: ["biography", "specialtyIds", "ageGroupIds"]
            }
          }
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
                items: { type: "string" }
              }
            }
          }
        }
      }
    }
  },
  // Scanne routes/ aujourd'hui, et modules/ (auth, specialties...) plus tard
  apis: [`${sourceRoot}/**/*.${extension}`]
});