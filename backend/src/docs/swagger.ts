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
            id: { type: "string", example: "cm123user" },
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