import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { financialRecords } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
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

    requireAuth(request);
    const { id: projectId } = await params;

    const records = await db
      .select()
      .from(financialRecords)
      .where(eq(financialRecords.projectId, projectId))
      .orderBy(desc(financialRecords.createdAt));

    // Calcular totais
    const totals = records.reduce(
      (acc, r) => {
        const amount = parseFloat(r.amount);
        if (r.type === "revenue") {
          acc.totalRevenue += amount;
          if (r.paid) acc.paidRevenue += amount;
        } else {
          acc.totalCost += amount;
          if (r.paid) acc.paidCost += amount;
        }
        return acc;
      },
      { totalRevenue: 0, paidRevenue: 0, totalCost: 0, paidCost: 0 },
    );

    return NextResponse.json(
      {
        records,
        totals: {
          ...totals,
          balance: totals.totalRevenue - totals.totalCost,
          paidBalance: totals.paidRevenue - totals.paidCost,
        },
      },
      { status: 200 },
    );
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API /projects/[id]/financial GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar registros financeiros" },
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

    // Apenas owner e financeiro podem adicionar registros
    requireRole(request, ["owner", "financeiro"]);
    const { id: projectId } = await params;
    const body = await request.json();
    const { amount, type, description, paid } = body;

    if (!amount || isNaN(parseFloat(amount))) {
      return NextResponse.json(
        { error: "Valor é obrigatório e deve ser numérico" },
        { status: 400 },
      );
    }

    if (!type || !["revenue", "cost"].includes(type)) {
      return NextResponse.json(
        { error: "Tipo deve ser 'revenue' ou 'cost'" },
        { status: 400 },
      );
    }

    const [newRecord] = await db
      .insert(financialRecords)
      .values({
        projectId,
        amount: String(parseFloat(amount).toFixed(2)),
        type,
        description: description || null,
        paid: paid === true,
      })
      .returning();

    return NextResponse.json({ record: newRecord }, { status: 201 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error.message === "Acesso negado") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    console.error("[API /projects/[id]/financial POST]", error);
    return NextResponse.json(
      { error: "Erro ao criar registro financeiro" },
      { status: 500 },
    );
  }
}
