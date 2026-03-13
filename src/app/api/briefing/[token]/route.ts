import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { briefings } from '@/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/briefing/[token] - Busca briefing por token
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ token: string }> }
) {
    try {
        if (!db) {
            return NextResponse.json(
                { error: 'Banco de dados não configurado' },
                { status: 500 }
            );
        }
        const { token } = await params;

        const briefing = await db
            .select()
            .from(briefings)
            .where(eq(briefings.token, token))
            .limit(1);

        if (!briefing || briefing.length === 0) {
            return NextResponse.json(
                { error: 'Briefing não encontrado' },
                { status: 404 }
            );
        }

        return NextResponse.json(briefing[0]);
    } catch (error) {
        console.error('Erro ao buscar briefing:', error);
        return NextResponse.json(
            { error: 'Erro ao buscar briefing' },
            { status: 500 }
        );
    }
}

// POST /api/briefing/[token] - Cliente submete briefing
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ token: string }> }
) {
    try {
        if (!db) {
            return NextResponse.json(
                { error: 'Banco de dados não configurado' },
                { status: 500 }
            );
        }
        const { token } = await params;
        const body = await request.json();

        // Busca o briefing pelo token
        const existingBriefing = await db
            .select()
            .from(briefings)
            .where(eq(briefings.token, token))
            .limit(1);

        if (!existingBriefing || existingBriefing.length === 0) {
            return NextResponse.json(
                { error: 'Briefing não encontrado' },
                { status: 404 }
            );
        }

        // Atualiza o briefing com as respostas
        const updatedBriefing = await db
            .update(briefings)
            .set({
                data: body.responses,
                status: 'completed',
                submittedAt: new Date(),
                updatedAt: new Date(),
            })
            .where(eq(briefings.token, token))
            .returning();

        return NextResponse.json({
            success: true,
            briefing: updatedBriefing[0],
        });
    } catch (error) {
        console.error('Erro ao salvar briefing:', error);
        return NextResponse.json(
            { error: 'Erro ao salvar briefing' },
            { status: 500 }
        );
    }
}

// PATCH /api/briefing/[token] - Salva draft (auto-save)
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ token: string }> }
) {
    try {
        if (!db) {
            return NextResponse.json(
                { error: 'Banco de dados não configurado' },
                { status: 500 }
            );
        }
        const { token } = await params;
        const body = await request.json();

        const updatedBriefing = await db
            .update(briefings)
            .set({
                data: body.responses,
                updatedAt: new Date(),
            })
            .where(eq(briefings.token, token))
            .returning();

        return NextResponse.json({
            success: true,
            briefing: updatedBriefing[0],
        });
    } catch (error) {
        console.error('Erro ao salvar draft:', error);
        return NextResponse.json(
            { error: 'Erro ao salvar draft' },
            { status: 500 }
        );
    }
}
