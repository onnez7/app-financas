import { NextRequest, NextResponse } from "next/server";
import { db, financialRecords, projects, users } from "@/db";
import { verifyToken } from "@/lib/auth";
import { createBilling } from "@/lib/abacatepay";
import { eq } from "drizzle-orm";
import { z } from "zod";

const createChargeSchema = z.object({
    projectId: z.string().uuid(),
    amount: z.number().positive(),
    description: z.string().min(3),
});

export async function POST(request: NextRequest) {
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.split(" ")[1];

    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== "owner") {
        // Only owner creates charges
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!db) {
        return NextResponse.json({ error: "Database not configured" }, { status: 500 });
    }

    try {
        const body = await request.json();
        const result = createChargeSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { error: "Invalid input", details: result.error.format() },
                { status: 400 }
            );
        }

        const { projectId, amount, description } = result.data;

        // Get client email from project -> user
        const project = await db.query.projects.findFirst({
            where: eq(projects.id, projectId),
            // We'd need to join to get client info. 
            // As defined earlier, I can't rely on `with` if relations aren't defined.
        } as any);

        if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

        // Fetch client email manually
        const client = await db
            .select()
            .from(users)
            .where(eq(users.id, project.clientId))
            .limit(1);

        const clientEmail = client[0]?.email || "customer@example.com";

        // 1. Create billing at AbacatePay
        const billing = await createBilling({
            projectId,
            amount,
            description,
            customerEmail: clientEmail
        });

        // 2. Save record in DB
        const [record] = await db
            .insert(financialRecords)
            .values({
                projectId,
                amount: amount.toString(),
                type: "revenue",
                description,
                paid: false,
                paymentGatewayId: billing.billingId,
            })
            .returning();

        return NextResponse.json({ record, url: billing.url }, { status: 201 });
    } catch (error) {
        console.error("Create charge error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
