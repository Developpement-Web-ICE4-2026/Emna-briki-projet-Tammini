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
      },
    },
  },
  // Scanne routes/ aujourd'hui, et modules/ (auth, specialties...) plus tard
  apis: [`${sourceRoot}/**/*.${extension}`],
});
