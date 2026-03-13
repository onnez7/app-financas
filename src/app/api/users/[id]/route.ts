import { NextRequest, NextResponse } from "next/server";
import { db, users } from "@/db";
import { verifyToken } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { z } from "zod";

const updateUserSchema = z.object({
    role: z.enum([
        "owner",
        "designer",
        "dev",
        "editor",
        "social",
        "copy",
        "suporte",
        "financeiro",
        "cliente",
    ]),
});

export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.split(" ")[1];

    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== "owner") {
        // Only owner can change roles
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!db) {
        return NextResponse.json({ error: "Database not configured" }, { status: 500 });
    }

    try {
        const body = await request.json();
        const result = updateUserSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { error: "Invalid input", details: result.error.format() },
                { status: 400 }
            );
        }

        const { role } = result.data;

        const [updatedUser] = await db
            .update(users)
            .set({ role })
            .where(eq(users.id, params.id))
            .returning({
                id: users.id,
                role: users.role,
            });

        if (!updatedUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json({ user: updatedUser });
    } catch (error) {
        console.error("Update user error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
