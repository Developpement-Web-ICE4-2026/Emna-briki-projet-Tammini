import app from "./app";
import { env } from "./config/env";

app.listen(env.API_PORT, () => {
  console.log(`Tammini API is listening on port ${env.API_PORT}.`);
});
