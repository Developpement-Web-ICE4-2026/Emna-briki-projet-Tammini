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
      }
    }
  },
  // Scanne routes/ aujourd'hui, et modules/ (auth, specialties...) plus tard
  apis: [`${sourceRoot}/**/*.${extension}`]
});