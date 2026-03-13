import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { projects, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "@/lib/middleware";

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

    let authUser;
    try {
      authUser = requireAuth(request);
    } catch (authError: any) {
      if (authError.message === "Não autenticado") {
        return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
      }
      throw authError;
    }

    const { id: projectId } = await params;
    console.log("[API /projects/[id] GET] Buscando projeto:", projectId);

    const [project] = await db
      .select({
        id: projects.id,
        title: projects.title,
        type: projects.type,
        status: projects.status,
        description: projects.description,
        deadline: projects.deadline,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
        client: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
      })
      .from(projects)
      .leftJoin(users, eq(projects.clientId, users.id))
      .where(eq(projects.id, projectId))
      .limit(1);

    console.log("[API /projects/[id] GET] Projeto encontrado:", project ? "sim" : "não");

    if (!project) {
      return NextResponse.json({ error: "Projeto não encontrado" }, { status: 404 });
    }

    // Cliente só pode ver seus próprios projetos
    if (authUser.role === "cliente" && project.client?.id !== authUser.userId) {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }

    return NextResponse.json({ project }, { status: 200 });
  } catch (error: any) {
    console.error("[API /projects/[id] GET] Erro:", error);
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || "Erro ao buscar projeto" },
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

    const authUser = requireAuth(request);
    const { id: projectId } = await params;
    const body = await request.json();

    // Verificar se o projeto existe e se o usuário tem permissão
    const [existingProject] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!existingProject) {
      return NextResponse.json({ error: "Projeto não encontrado" }, { status: 404 });
    }

    // Apenas owner pode editar qualquer campo, outros só podem editar sua etapa
    if (authUser.role !== "owner" && existingProject.clientId !== authUser.userId) {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }

    const updateData: any = {};
    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.deadline !== undefined)
      updateData.deadline = body.deadline ? new Date(body.deadline) : null;
    updateData.updatedAt = new Date();

    const [updatedProject] = await db
      .update(projects)
      .set(updateData)
      .where(eq(projects.id, projectId))
      .returning();

    return NextResponse.json({ project: updatedProject }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API /projects/[id] PATCH]", error);
    return NextResponse.json(
      { error: "Erro ao atualizar projeto" },
      { status: 500 },
    );
  }
}
