import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

const DEFAULT_DB_URL = "postgres://postgres:2Comidas.@localhost:5432/citas";
const connectionString = process.env.DATABASE_URL || DEFAULT_DB_URL;

// Conexión singleton para evitar múltiples pools en recarga caliente (HMR) / SSR
const globalForDb = globalThis as unknown as {
  client: ReturnType<typeof postgres> | undefined;
};

export const client = globalForDb.client ?? postgres(connectionString, { max: 10 });

if (process.env.NODE_ENV !== "production") {
  globalForDb.client = client;
}

export const db = drizzle(client, { schema });
