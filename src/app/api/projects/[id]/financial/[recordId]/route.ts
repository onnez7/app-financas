import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { financialRecords } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireRole } from "@/lib/middleware";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; recordId: string }> },
) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    requireRole(request, ["owner", "financeiro"]);
    const { id: projectId, recordId } = await params;
    const body = await request.json();

    const updateData: any = {};
    if (body.amount !== undefined) {
      updateData.amount = String(parseFloat(body.amount).toFixed(2));
    }
    if (body.type !== undefined) {
      if (!["revenue", "cost"].includes(body.type)) {
        return NextResponse.json(
          { error: "Tipo deve ser 'revenue' ou 'cost'" },
          { status: 400 },
        );
      }
      updateData.type = body.type;
    }
    if (body.description !== undefined) {
      updateData.description = body.description || null;
    }
    if (body.paid !== undefined) {
      updateData.paid = body.paid === true;
    }

    const [updatedRecord] = await db
      .update(financialRecords)
      .set(updateData)
      .where(
        and(
          eq(financialRecords.id, recordId),
          eq(financialRecords.projectId, projectId),
        ),
      )
      .returning();

    if (!updatedRecord) {
      return NextResponse.json(
        { error: "Registro não encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json({ record: updatedRecord }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error.message === "Acesso negado") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    console.error("[API /projects/[id]/financial/[recordId] PATCH]", error);
    return NextResponse.json(
      { error: "Erro ao atualizar registro" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; recordId: string }> },
) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    requireRole(request, ["owner", "financeiro"]);
    const { id: projectId, recordId } = await params;

    const [deleted] = await db
      .delete(financialRecords)
      .where(
        and(
          eq(financialRecords.id, recordId),
          eq(financialRecords.projectId, projectId),
        ),
      )
      .returning();

    if (!deleted) {
      return NextResponse.json(
        { error: "Registro não encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error.message === "Acesso negado") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    console.error("[API /projects/[id]/financial/[recordId] DELETE]", error);
    return NextResponse.json(
      { error: "Erro ao excluir registro" },
      { status: 500 },
    );
  }
}
