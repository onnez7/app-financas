import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { projectSteps, users } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { requireAuth } from "@/lib/middleware";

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

    const steps = await db
      .select({
        id: projectSteps.id,
        name: projectSteps.name,
        order: projectSteps.order,
        status: projectSteps.status,
        assignedUserId: projectSteps.assignedUserId,
        assignedUser: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
        createdAt: projectSteps.createdAt,
        updatedAt: projectSteps.updatedAt,
      })
      .from(projectSteps)
      .leftJoin(users, eq(projectSteps.assignedUserId, users.id))
      .where(eq(projectSteps.projectId, projectId))
      .orderBy(asc(projectSteps.order));

    return NextResponse.json({ steps }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API /projects/[id]/steps GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar etapas" },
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

    requireAuth(request);
    const { id: projectId } = await params;
    const body = await request.json();
    const { name, order, assignedUserId } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Nome da etapa é obrigatório" },
        { status: 400 },
      );
    }

    const [newStep] = await db
      .insert(projectSteps)
      .values({
        projectId,
        name,
        order: order ?? 0,
        status: "pending",
        assignedUserId: assignedUserId || null,
      })
      .returning();

    return NextResponse.json({ step: newStep }, { status: 201 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API /projects/[id]/steps POST]", error);
    return NextResponse.json(
      { error: "Erro ao criar etapa" },
      { status: 500 },
    );
  }
}
