import fs from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export interface StorageProvider {
    upload(file: File, folder: string): Promise<string>;
    delete(fileUrl: string): Promise<void>;
}

export class LocalStorageProvider implements StorageProvider {
    private uploadDir = path.join(process.cwd(), "public", "uploads");

    constructor() {
        // Ensure upload dir exists
        // Note: In a real serverless env this constructor might run per request, 
        // so checking existence is fine but expensive if synchronous. 
        // We'll trust mkdir recursive.
    }

    async upload(file: File, folder: string): Promise<string> {
        const buffer = Buffer.from(await file.arrayBuffer());
        const fileName = `${uuidv4()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
        const folderPath = path.join(this.uploadDir, folder);

        await fs.mkdir(folderPath, { recursive: true });

        const filePath = path.join(folderPath, fileName);
        await fs.writeFile(filePath, buffer);

        return `/uploads/${folder}/${fileName}`;
    }

    async delete(fileUrl: string): Promise<void> {
        // fileUrl is like /uploads/project-id/filename
        if (!fileUrl.startsWith("/uploads/")) return;

        const filePath = path.join(process.cwd(), "public", fileUrl);
        try {
            await fs.unlink(filePath);
        } catch (e) {
            console.error("Error deleting file:", e);
        }
    }
}

// Factory to get provider
export function getStorageProvider(): StorageProvider {
    // Check env vars for S3/R2 later
    return new LocalStorageProvider();
}
