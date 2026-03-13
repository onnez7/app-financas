import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { financialRecords, projects } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { requireRole } from "@/lib/middleware";

export async function GET(request: NextRequest) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    // Apenas owner e financeiro podem ver visão geral
    requireRole(request, ["owner", "financeiro"]);

    const records = await db
      .select({
        id: financialRecords.id,
        amount: financialRecords.amount,
        type: financialRecords.type,
        description: financialRecords.description,
        paid: financialRecords.paid,
        createdAt: financialRecords.createdAt,
        projectId: financialRecords.projectId,
        projectTitle: projects.title,
      })
      .from(financialRecords)
      .leftJoin(projects, eq(financialRecords.projectId, projects.id))
      .orderBy(desc(financialRecords.createdAt))
      .limit(100);

    // Calcular totais gerais
    const allRecords = await db.select().from(financialRecords);
    const totals = allRecords.reduce(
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
    if (error.message === "Acesso negado") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    console.error("[API /financial GET]", error);
    return NextResponse.json(
      { error: "Erro ao buscar dados financeiros" },
      { status: 500 },
    );
  }
}
