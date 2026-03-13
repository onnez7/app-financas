import { NextRequest, NextResponse } from 'next/server';
import { sendBriefingEmail } from '@/lib/email';
import { db } from '@/db';
import { projects, briefings, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

export async function POST(request: NextRequest) {
    try {
        if (!db) {
            return NextResponse.json(
                { error: 'Banco de dados não configurado' },
                { status: 500 }
            );
        }
        const body = await request.json();
        const { projectId } = body;

        if (!projectId) {
            return NextResponse.json(
                { error: 'projectId é obrigatório' },
                { status: 400 }
            );
        }

        // Busca o projeto
        const [projectData] = await db
            .select()
            .from(projects)
            .where(eq(projects.id, projectId))
            .limit(1);

        if (!projectData) {
            return NextResponse.json(
                { error: 'Projeto não encontrado' },
                { status: 404 }
            );
        }

        // Busca informações do cliente
        const [clientData] = await db
            .select()
            .from(users)
            .where(eq(users.id, projectData.clientId))
            .limit(1);

        if (!clientData) {
            return NextResponse.json(
                { error: 'Cliente não encontrado' },
                { status: 404 }
            );
        }

        // Gera token único
        const token = nanoid(32);

        // Verifica se já existe um briefing para este projeto
        const [existingBriefing] = await db
            .select()
            .from(briefings)
            .where(eq(briefings.projectId, projectId))
            .limit(1);

        let briefing;
        if (existingBriefing) {
            // Atualiza o token e status do briefing existente
            const updated = await db
                .update(briefings)
                .set({
                    token,
                    status: 'pending',
                    updatedAt: new Date(),
                })
                .where(eq(briefings.projectId, projectId))
                .returning();
            briefing = updated[0];
        } else {
            // Cria registro de briefing
            const inserted = await db
                .insert(briefings)
                .values({
                    projectId: projectData.id,
                    type: projectData.type,
                    token,
                    data: {},
                    status: 'pending',
                })
                .returning();
            briefing = inserted[0];
        }

        // Envia email
        const emailResult = await sendBriefingEmail({
            to: clientData.email,
            clientName: clientData.name,
            token,
            projectName: projectData.title,
        });

        if (!emailResult.success) {
            // Mesmo se o email falhar, o briefing foi criado/atualizado
            return NextResponse.json({
                success: true,
                briefing,
                emailSent: false,
                error: 'Briefing criado mas houve um erro ao enviar o email.'
            });
        }

        return NextResponse.json({
            success: true,
            briefing,
            emailSent: true,
        });
    } catch (error) {
        console.error('Erro ao enviar briefing:', error);
        return NextResponse.json(
            { error: 'Erro ao enviar briefing' },
            { status: 500 }
        );
    }
}
