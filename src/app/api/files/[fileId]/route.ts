import { lstat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { NextRequest } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { cases, uploadedFiles } from "@/db/schema";
import { caseScope } from "@/lib/case-access";
import { requirePortalUser } from "@/lib/portal-auth";
import { guardWrite, portalError, positiveId, privateJson, PortalError } from "@/lib/portal-http";
import { removeVaultFile, vaultPath } from "@/lib/vault";

type Context = { params: Promise<{ fileId: string }> };

export async function GET(req: NextRequest, { params }: Context) {
  try {
    const user = await requirePortalUser(req);
    const id = positiveId((await params).fileId);
    const [record] = await db.select({ path: uploadedFiles.diskPath, name: uploadedFiles.fileName })
      .from(uploadedFiles).innerJoin(cases, eq(uploadedFiles.caseId, cases.id))
      .where(and(eq(uploadedFiles.id, id), caseScope(user)));
    if (!record) throw new PortalError(404, "File not found.");
    const location = vaultPath(record.path);
    const info = await lstat(location).catch(() => null);
    if (!info?.isFile()) throw new PortalError(404, "The original file is not available in storage.");
    const name = record.name.toWellFormed().replace(/[\u0000-\u001F\u007F/\\]/g, "_");
    const ascii = name.replace(/[^A-Za-z0-9._-]/g, "_");
    const encoded = encodeURIComponent(name).replace(/['()*]/g, (value) => `%${value.charCodeAt(0).toString(16)}`);
    return new Response(Readable.toWeb(createReadStream(location)) as ReadableStream<Uint8Array>, {
      headers: {
        "Content-Type": "application/octet-stream", "Content-Length": String(info.size),
        "Content-Disposition": `attachment; filename="${ascii || "download"}"; filename*=UTF-8''${encoded}`,
        "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store",
      },
    });
  } catch (error) { return portalError(error); }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  try {
    guardWrite(req);
    const user = await requirePortalUser(req, "dentist");
    const id = positiveId((await params).fileId);
    const [removed] = await db.delete(uploadedFiles)
      .where(and(eq(uploadedFiles.id, id), eq(uploadedFiles.uploaderId, user.id), isNull(uploadedFiles.caseId)))
      .returning({ path: uploadedFiles.diskPath });
    if (!removed) throw new PortalError(404, "Staged file not found.");
    await removeVaultFile(removed.path);
    return privateJson({ ok: true });
  } catch (error) { return portalError(error); }
}
