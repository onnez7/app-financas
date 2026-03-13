import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { notifications, projects } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "@/lib/middleware";

export async function GET(request: NextRequest) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    const authUser = requireAuth(request);

    const list = await db
      .select({
        id: notifications.id,
        type: notifications.type,
        message: notifications.message,
        read: notifications.read,
        createdAt: notifications.createdAt,
        projectId: notifications.projectId,
        projectTitle: projects.title,
      })
      .from(notifications)
      .leftJoin(projects, eq(notifications.projectId, projects.id))
      .where(eq(notifications.userId, authUser.userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);

    const unreadCount = list.filter((n) => !n.read).length;

    return NextResponse.json(
      {
        notifications: list,
        unreadCount,
      },
      { status: 200 },
    );
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API notifications GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar notificações" },
      { status: 500 },
    );
  }
}
