import fs from "fs/promises";
import path from "path";
import { FILE_UPLOAD } from "@shared/constants";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

// Ensure upload directory exists
export async function ensureUploadDir() {
  try {
    await fs.access(UPLOAD_DIR);
  } catch {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
  }
}

// Validate file type
export function validateFileType(filename: string): boolean {
  const ext = path.extname(filename).toLowerCase();
  return FILE_UPLOAD.ALLOWED_TYPES.includes(ext);
}

// Validate file size
export function validateFileSize(size: number): boolean {
  return size <= FILE_UPLOAD.MAX_SIZE_BYTES;
}

// Generate unique filename
export function generateUniqueFilename(
  userId: string,
  credentialType: string,
  originalName: string
): string {
  const timestamp = Date.now();
  const ext = path.extname(originalName);
  const safeName = path.basename(originalName, ext).replace(/[^a-z0-9]/gi, "_");
  return `${userId}_${credentialType}_${timestamp}_${safeName}${ext}`;
}

// Save file to disk
export async function saveFile(
  buffer: Buffer,
  filename: string
): Promise<string> {
  await ensureUploadDir();
  const filepath = path.join(UPLOAD_DIR, filename);
  await fs.writeFile(filepath, buffer);
  return `/uploads/${filename}`; // Return relative path for storage
}

// Delete file from disk
export async function deleteFile(filepath: string): Promise<void> {
  try {
    const fullPath = path.join(process.cwd(), filepath);
    await fs.unlink(fullPath);
  } catch (error) {
    console.error("Error deleting file:", error);
    // Don't throw - file might already be deleted
  }
}

// Get file from disk
export async function getFile(filepath: string): Promise<Buffer> {
  const fullPath = path.join(process.cwd(), filepath);
  return await fs.readFile(fullPath);
}
