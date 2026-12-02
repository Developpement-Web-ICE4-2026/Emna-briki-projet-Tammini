import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env";
import { errorMiddleware } from "./middlewares/error.middleware";
import { notFoundMiddleware } from "./middlewares/not-found.middleware";
import { openApiSpec } from "./docs/swagger";
import routes from "./routes";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.use("/api", routes);
app.use("/swagger", swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.get("/swagger.json", (_req, res) => {
  res.json(openApiSpec);
});

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
