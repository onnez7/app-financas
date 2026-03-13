import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRole } from "@/lib/middleware";
import { hashPassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    // Apenas owner e suporte podem criar/buscar usuários
    let authUser;
    try {
      authUser = requireRole(request, ["owner", "suporte"]);
    } catch (authError: any) {
      if (authError.message === "Não autenticado") {
        return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
      }
      if (authError.message === "Acesso negado") {
        return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
      }
      throw authError;
    }

    const body = await request.json();
    const { email, name } = body;

    if (!email) {
      return NextResponse.json(
        { error: "E-mail é obrigatório" },
        { status: 400 },
      );
    }

    // Buscar usuário existente
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase().trim()))
      .limit(1);

    if (existingUser) {
      const { passwordHash, ...userWithoutPassword } = existingUser;
      return NextResponse.json({ user: userWithoutPassword }, { status: 200 });
    }

    // Se não existe, criar automaticamente como cliente
    // Usar o nome fornecido ou extrair do email como fallback
    const clientName = name || email.split("@")[0].replace(/[._-]/g, " ");

    // Criar novo usuário como cliente
    const [newUser] = await db
      .insert(users)
      .values({
        email: email.toLowerCase().trim(),
        name: clientName,
        passwordHash: await hashPassword("temp123"), // Senha temporária
        role: "cliente",
      })
      .returning();

    const { passwordHash, ...userWithoutPassword } = newUser;
    return NextResponse.json({ user: userWithoutPassword }, { status: 201 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error.message === "Acesso negado") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    console.error("[API /users/by-email POST]", error);
    return NextResponse.json(
      { error: error.message || "Erro ao buscar/criar usuário" },
      { status: 500 },
    );
  }
}
