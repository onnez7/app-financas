import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { comments, users, projects } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "@/lib/middleware";
import { createNotification } from "@/lib/notifications";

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

    const commentsList = await db
      .select({
        id: comments.id,
        message: comments.message,
        createdAt: comments.createdAt,
        user: {
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          avatarUrl: users.avatarUrl,
        },
      })
      .from(comments)
      .leftJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.projectId, projectId))
      .orderBy(desc(comments.createdAt));

    return NextResponse.json({ comments: commentsList }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API /projects/[id]/comments GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar comentários" },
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

    const authUser = requireAuth(request);
    const { id: projectId } = await params;
    const body = await request.json();
    const { message } = body;

    if (!message || message.trim() === "") {
      return NextResponse.json(
        { error: "Mensagem é obrigatória" },
        { status: 400 },
      );
    }

    const [newComment] = await db
      .insert(comments)
      .values({
        projectId,
        userId: authUser.userId,
        message: message.trim(),
      })
      .returning();

    // Notificar cliente do projeto (se o comentário não foi do próprio cliente)
    const [projectRow] = await db
      .select({ clientId: projects.clientId, title: projects.title })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);
    if (projectRow && projectRow.clientId !== authUser.userId) {
      const [commenter] = await db
        .select({ name: users.name })
        .from(users)
        .where(eq(users.id, authUser.userId))
        .limit(1);
      const commenterName = commenter?.name ?? "Alguém";
      await createNotification({
        userId: projectRow.clientId,
        projectId,
        type: "comment",
        message: `${commenterName} comentou no projeto "${projectRow.title}"`,
      });
    }

    // Buscar comentário com dados do usuário
    const [commentWithUser] = await db
      .select({
        id: comments.id,
        message: comments.message,
        createdAt: comments.createdAt,
        user: {
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          avatarUrl: users.avatarUrl,
        },
      })
      .from(comments)
      .leftJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.id, newComment.id))
      .limit(1);

    return NextResponse.json({ comment: commentWithUser }, { status: 201 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API /projects/[id]/comments POST]", error);
    return NextResponse.json(
      { error: "Erro ao criar comentário" },
      { status: 500 },
    );
  }
}
