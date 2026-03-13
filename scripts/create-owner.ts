/**
 * Script para criar usuário owner inicial
 * Execute: npm run create-owner
 */

import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { users } from "../src/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword } from "../src/lib/auth";

async function createOwner() {
  if (!process.env.DATABASE_URL) {
    console.error("❌ DATABASE_URL não configurada no .env.local");
    process.exit(1);
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db = drizzle(pool, { schema: { users } });

  const email = process.argv[2] || "owner@agencia.com";
  const password = process.argv[3] || "admin123";
  const name = process.argv[4] || "Owner";

  try {
    // Verificar se já existe
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      console.log("⚠️  Usuário já existe:", email);
      await pool.end();
      return;
    }

    // Criar usuário
    const passwordHash = await hashPassword(password);
    const [newUser] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        role: "owner",
      })
      .returning();

    console.log("✅ Usuário owner criado com sucesso!");
    console.log("📧 E-mail:", newUser.email);
    console.log("👤 Nome:", newUser.name);
    console.log("🔑 Senha:", password);
    console.log("\n⚠️  IMPORTANTE: Altere a senha após o primeiro login!");

    await pool.end();
  } catch (error) {
    console.error("❌ Erro ao criar usuário:", error);
    await pool.end();
    process.exit(1);
  }
}

createOwner();
