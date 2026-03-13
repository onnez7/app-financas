import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "@/lib/middleware";

export async function PATCH(request: NextRequest) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    const authUser = requireAuth(request);

    await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.userId, authUser.userId));

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API notifications read-all PATCH]", error);
    return NextResponse.json(
      { error: "Erro ao marcar notificações" },
      { status: 500 },
    );
  }
}
