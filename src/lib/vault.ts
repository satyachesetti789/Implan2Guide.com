import { createWriteStream } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { Readable, Transform } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import { pipeline } from "node:stream/promises";
import { type CaseFileItem, uploadedFiles } from "@/db/schema";
import { PortalError } from "@/lib/portal-http";
import { CASE_FILE_ACCEPT, MAX_CASE_FILE_BYTES } from "@/lib/store";

export function vaultDirectory() {
  // The vault is mounted at runtime; its bytes are never a build dependency.
  const directory = path.resolve(/*turbopackIgnore: true*/ process.env.CASE_FILES_DIR || "storage/vault");
  const publicDir = path.resolve("public");
  if (directory === publicDir || directory.startsWith(publicDir + path.sep)) {
    throw new Error("Case file storage must not be inside public/.");
  }
  return directory;
}

// Older records stored an absolute path. Use only their basename so a vault
// can be copied to a different mount without rewriting any case records.
export function vaultPath(storedName: string) {
  const file = path.basename(storedName);
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,254}$/.test(file)) throw new Error("Invalid vault key.");
  return path.join(/*turbopackIgnore: true*/ vaultDirectory(), file);
}

export function originalFileName(req: Request) {
  let decoded = "";
  try { decoded = decodeURIComponent(req.headers.get("x-upload-name") || ""); }
  catch { throw new PortalError(400, "Invalid filename."); }
  const name = decoded.normalize("NFC").replace(/[\u0000-\u001F\u007F/\\]/g, "_").trim();
  if (!name || name.length > 180 || !CASE_FILE_ACCEPT.split(",").includes(path.extname(name).toLowerCase())) {
    throw new PortalError(400, "Choose a DICOM, ZIP, STL, PLY, PDF, JPEG, PNG, or WebP file with a valid filename.");
  }
  return name;
}

export async function writeCaseFile(req: Request) {
  const expected = Number(req.headers.get("content-length") || 0);
  if (expected > MAX_CASE_FILE_BYTES) throw new PortalError(413, "Each file must be 250 MB or smaller.");
  if (req.headers.get("content-type") !== "application/octet-stream" || !req.body) {
    throw new PortalError(400, "Choose a file to upload.");
  }
  await mkdir(vaultDirectory(), { mode: 0o700, recursive: true });
  const diskPath = randomUUID();
  const dest = vaultPath(diskPath);
  let sizeBytes = 0;
  const limiter = new Transform({
    transform(chunk: Buffer, _encoding, done) {
      sizeBytes += chunk.byteLength;
      if (sizeBytes > MAX_CASE_FILE_BYTES) done(new PortalError(413, "Each file must be 250 MB or smaller."));
      else done(null, chunk);
    },
  });
  try {
    await pipeline(Readable.fromWeb(req.body as NodeReadableStream), limiter, createWriteStream(dest, { flags: "wx", mode: 0o600 }));
    if (!sizeBytes || (expected > 0 && expected !== sizeBytes)) throw new PortalError(400, "The upload is empty or incomplete.");
    return { diskPath, sizeBytes, sizeLabel: formatBytes(sizeBytes) };
  } catch (error) {
    await removeVaultFile(diskPath);
    throw error;
  }
}

export async function removeVaultFile(storedName: string) {
  try { await rm(vaultPath(storedName), { force: true }); }
  catch { console.error("Unable to clean up a portal upload."); }
}

function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function fileItem(file: typeof uploadedFiles.$inferSelect): CaseFileItem {
  return {
    id: file.id, name: file.fileName, size: file.sizeLabel, sizeBytes: file.sizeBytes, slot: file.slot,
    type: path.extname(file.fileName).slice(1).toUpperCase(), uploadedBy: file.uploadedByName ?? undefined,
    uploadedAt: file.createdAt?.toISOString(),
  };
}
