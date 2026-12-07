import dotenv from "dotenv";

dotenv.config();

const portValue = process.env.API_PORT ?? "5000";
const API_PORT = Number(portValue);

if (!Number.isInteger(API_PORT) || API_PORT < 1 || API_PORT > 65535) {
  throw new Error("API_PORT must be an integer between 1 and 65535.");
}

const CORS_ORIGIN = process.env.CORS_ORIGIN ?? "*";

if (CORS_ORIGIN.trim().length === 0) {
  throw new Error("CORS_ORIGIN must not be empty.");
}

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET must be set.");
}

export const env = {
  API_PORT,
  CORS_ORIGIN,
  JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? "1d"
};
