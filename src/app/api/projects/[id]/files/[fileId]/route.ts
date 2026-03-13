import { NextRequest, NextResponse } from "next/server";
import { db, files } from "@/db";
import { verifyToken } from "@/lib/auth";
import { getStorageProvider } from "@/lib/storage";
import { eq, and } from "drizzle-orm";

export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string; fileId: string }> }
) {
  const params = await props.params;
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  if (!db) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  try {
    // Check if file exists and get URL
    const fileRecord = await db
      .select()
      .from(files)
      .where(and(eq(files.id, params.fileId), eq(files.projectId, params.id)))
      .limit(1);

    if (fileRecord.length === 0) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const fileToDelete = fileRecord[0];

    // Check permissions: Owner/Admin or the uploader
    const canDelete =
      decoded.role === 'owner' ||
      decoded.role === 'suporte' ||
      fileToDelete.userId === decoded.userId;

    if (!canDelete) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 1. Delete from storage
    const storage = getStorageProvider();
    await storage.delete(fileToDelete.fileUrl);

    // 2. Delete from DB
    await db.delete(files).where(eq(files.id, params.fileId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete file error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
