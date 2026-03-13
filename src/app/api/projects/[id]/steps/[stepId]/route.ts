import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { projectSteps, projects } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "@/lib/middleware";
import { createNotification } from "@/lib/notifications";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; stepId: string }> },
) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    requireAuth(request);
    const { id: projectId, stepId } = await params;
    const body = await request.json();

    const [oldStep] = await db
      .select()
      .from(projectSteps)
      .where(eq(projectSteps.id, stepId))
      .limit(1);

    const updateData: any = {};
    if (body.status !== undefined) updateData.status = body.status;
    if (body.assignedUserId !== undefined)
      updateData.assignedUserId = body.assignedUserId || null;
    if (body.order !== undefined) updateData.order = body.order;
    if (body.name !== undefined) updateData.name = body.name;
    updateData.updatedAt = new Date();

    const [updatedStep] = await db
      .update(projectSteps)
      .set(updateData)
      .where(eq(projectSteps.id, stepId))
      .returning();

    // Notificar usuário atribuído ou cliente conforme a alteração
    const assigneeId =
      updatedStep?.assignedUserId ?? body.assignedUserId ?? oldStep?.assignedUserId;
    const [projectRow] = await db
      .select({ title: projects.title, clientId: projects.clientId })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);
    const projectTitle = projectRow?.title ?? "Projeto";

    if (updatedStep) {
      if (
        body.assignedUserId &&
        body.assignedUserId !== oldStep?.assignedUserId
      ) {
        await createNotification({
          userId: body.assignedUserId,
          projectId,
          type: "step_update",
          message: `Você foi atribuído à etapa "${updatedStep.name}" em "${projectTitle}"`,
        });
      } else if (body.status && body.status !== oldStep?.status) {
        const statusLabel =
          body.status === "done"
            ? "concluída"
            : body.status === "doing"
              ? "em andamento"
              : "pendente";

        if (assigneeId) {
          await createNotification({
            userId: assigneeId,
            projectId,
            type: "step_update",
            message: `Etapa "${updatedStep.name}" marcada como ${statusLabel} em "${projectTitle}"`,
          });
        }
        // Cliente também é notificado quando etapa é concluída
        if (
          body.status === "done" &&
          projectRow?.clientId &&
          projectRow.clientId !== assigneeId
        ) {
          await createNotification({
            userId: projectRow.clientId,
            projectId,
            type: "step_update",
            message: `Etapa "${updatedStep.name}" foi concluída em "${projectTitle}"`,
          });
        }
      }
    }

    return NextResponse.json({ step: updatedStep }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API /projects/[id]/steps/[stepId] PATCH]", error);
    return NextResponse.json(
      { error: "Erro ao atualizar etapa" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; stepId: string }> },
) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: "Banco de dados não configurado" },
        { status: 500 },
      );
    }

    requireAuth(request);
    const { stepId } = await params;

    await db.delete(projectSteps).where(eq(projectSteps.id, stepId));

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    if (error.message === "Não autenticado") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("[API /projects/[id]/steps/[stepId] DELETE]", error);
    return NextResponse.json(
      { error: "Erro ao deletar etapa" },
      { status: 500 },
    );
  }
}
