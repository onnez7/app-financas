import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { projects, users, projectSteps } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole } from "@/lib/middleware";
import { getDefaultSteps } from "@/lib/project-steps";

export async function GET(request: NextRequest) {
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

    // Se for cliente, só retornar seus projetos
    const whereCondition =
      authUser.role === "cliente"
        ? eq(projects.clientId, authUser.userId)
        : undefined;

    const projectsList = await db
      .select({
        id: projects.id,
        title: projects.title,
        type: projects.type,
        status: projects.status,
        deadline: projects.deadline,
        createdAt: projects.createdAt,
        client: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
      })
      .from(projects)
      .leftJoin(users, eq(projects.clientId, users.id))
      .where(whereCondition)
      .orderBy(desc(projects.createdAt));

    return NextResponse.json({ projects: projectsList }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API /projects GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar projetos" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    // Apenas owner e suporte podem criar projetos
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
    const { clientId, type, title, description, deadline } = body;

    console.log("[API /projects POST] Dados recebidos:", {
      clientId,
      type,
      title,
      hasDescription: !!description,
      deadline,
    });

    if (!clientId || !type || !title) {
      return NextResponse.json(
        { error: "clientId, type e title são obrigatórios" },
        { status: 400 },
      );
    }

    // Verificar se o cliente existe
    const [client] = await db
      .select()
      .from(users)
      .where(eq(users.id, clientId))
      .limit(1);

    if (!client) {
      return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });
    }

    let deadlineDate = null;
    if (deadline) {
      deadlineDate = new Date(deadline);
      if (isNaN(deadlineDate.getTime())) {
        return NextResponse.json(
          { error: "Data de prazo inválida" },
          { status: 400 },
        );
      }
    }

    const [newProject] = await db
      .insert(projects)
      .values({
        clientId,
        type,
        title,
        description: description || null,
        status: "new",
        deadline: deadlineDate,
      })
      .returning();

    // Criar etapas padrão automaticamente
    const defaultSteps = getDefaultSteps(type);
    if (defaultSteps.length > 0) {
      await db.insert(projectSteps).values(
        defaultSteps.map((stepName, index) => ({
          projectId: newProject.id,
          name: stepName,
          order: index,
          status: "pending",
        })),
      );
    }

    console.log("[API /projects POST] Projeto criado com sucesso:", newProject.id);
    return NextResponse.json({ project: newProject }, { status: 201 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error.message === "Acesso negado") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    console.error("[API /projects POST]", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erro desconhecido ao criar projeto" },
      { status: 500 },
    );
  }
}
