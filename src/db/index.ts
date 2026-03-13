import { drizzle } from "drizzle-orm/node-postgres";
import pkg from "pg";
import * as schema from "./schema";

const { Pool } = pkg;

if (!process.env.DATABASE_URL) {
  // Em desenvolvimento, apenas logar aviso se não houver URL configurada.
  console.warn(
    "[db] DATABASE_URL não configurada. Configure o banco antes de usar o backend.",
  );
}

const pool =
  process.env.DATABASE_URL != null && process.env.DATABASE_URL !== ""
    ? new Pool({
        connectionString: process.env.DATABASE_URL,
      })
    : undefined;

export const db = pool ? drizzle(pool, { schema }) : undefined;
export * from "./schema";

