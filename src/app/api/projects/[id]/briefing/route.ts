import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { briefings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "@/lib/middleware";
import { nanoid } from "nanoid";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    requireAuth(request);
    const { id: projectId } = await params;

    const [briefing] = await db
      .select()
      .from(briefings)
      .where(eq(briefings.projectId, projectId))
      .limit(1);

    if (!briefing) {
      return NextResponse.json({ briefing: null }, { status: 200 });
    }

    return NextResponse.json({ briefing }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API /projects/[id]/briefing GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar briefing" },
      { status: 500 },
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    // Apenas owner e suporte podem criar/editar briefing
    requireRole(request, ["owner", "suporte"]);
    const { id: projectId } = await params;
    const body = await request.json();
    const { type, data } = body;

    if (!type || !data) {
      return NextResponse.json(
        { error: "Tipo e dados são obrigatórios" },
        { status: 400 },
      );
    }

    // Verificar se já existe briefing
    const [existing] = await db
      .select()
      .from(briefings)
      .where(eq(briefings.projectId, projectId))
      .limit(1);

    let briefing;
    if (existing) {
      // Atualizar briefing existente
      const updated = await db
        .update(briefings)
        .set({
          type,
          data,
          approved: false,
          approvedAt: null,
          updatedAt: new Date(),
        })
        .where(eq(briefings.projectId, projectId))
        .returning();
      briefing = updated[0];
    } else {
      // Criar novo briefing
      const inserted = await db
        .insert(briefings)
        .values({
          projectId,
          type,
          data,
          token: nanoid(32),
          status: 'pending',
          approved: false,
        })
        .returning();
      briefing = inserted[0];
    }

    return NextResponse.json({ briefing }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error.message === "Acesso negado") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    console.error("[API /projects/[id]/briefing POST]", error);
    return NextResponse.json(
      { error: "Erro ao salvar briefing" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    // Apenas owner e suporte podem aprovar briefing
    requireRole(request, ["owner", "suporte"]);
    const { id: projectId } = await params;
    const body = await request.json();
    const { approved } = body;

    const [briefing] = await db
      .update(briefings)
      .set({
        approved: approved === true,
        approvedAt: approved === true ? new Date() : null,
      })
      .where(eq(briefings.projectId, projectId))
      .returning();

    return NextResponse.json({ briefing }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error.message === "Acesso negado") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    console.error("[API /projects/[id]/briefing PATCH]", error);
    return NextResponse.json(
      { error: "Erro ao atualizar briefing" },
      { status: 500 },
    );
  }
}
