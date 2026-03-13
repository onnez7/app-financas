import { db } from "@/db";
import { notifications } from "@/db/schema";

export type NotificationType =
  | "comment"
  | "step_update"
  | "status_change"
  | "file_upload"
  | "briefing_approved";

export async function createNotification(params: {
  userId: string;
  projectId?: string;
  type: NotificationType;
  message: string;
}) {
  if (!db) return;
  await db.insert(notifications).values({
    userId: params.userId,
    projectId: params.projectId ?? null,
    type: params.type,
    message: params.message,
  });
}
