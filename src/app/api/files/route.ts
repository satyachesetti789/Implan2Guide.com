import { NextRequest } from "next/server";
import { and, count, eq, isNull, lt } from "drizzle-orm";
import { db } from "@/db";
import { cases, uploadedFiles } from "@/db/schema";
import { accessibleCase, caseAccess } from "@/lib/case-access";
import { requirePortalUser } from "@/lib/portal-auth";
import { cleanText, guardWrite, portalError, positiveId, privateJson, PortalError } from "@/lib/portal-http";
import { DIAGNOSTIC_SLOTS, LAB_SLOTS, MAX_CASE_FILES } from "@/lib/store";
import { fileItem, originalFileName, removeVaultFile, writeCaseFile } from "@/lib/vault";

export async function POST(req: NextRequest) {
  let savedPath: string | undefined;
  try {
    guardWrite(req);
    const user = await requirePortalUser(req);
    const allowedSlots: readonly string[] = user.role === "lab" ? LAB_SLOTS : DIAGNOSTIC_SLOTS;
    const slot = cleanText(req.headers.get("x-upload-slot"), 80, "File category");
    if (!allowedSlots.includes(slot)) throw new PortalError(400, "Select a valid file category.");
    const fileName = originalFileName(req);
    const caseRaw = req.headers.get("x-case-id");
    const caseId = caseRaw ? positiveId(caseRaw) : null;
    if (caseId) await accessibleCase(caseId, user);
    else {
      if (user.role !== "dentist") throw new PortalError(400, "Choose a case for this upload.");
      const pending = and(eq(uploadedFiles.uploaderId, user.id), isNull(uploadedFiles.caseId));
      const expired = await db.delete(uploadedFiles).where(and(pending, lt(uploadedFiles.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000))))
        .returning({ key: uploadedFiles.diskPath });
      await Promise.all(expired.map(({ key }) => removeVaultFile(key)));
      const [{ total }] = await db.select({ total: count() }).from(uploadedFiles).where(pending);
      if (total >= MAX_CASE_FILES) throw new PortalError(409, `You can stage up to ${MAX_CASE_FILES} files. Remove unused files or submit your case.`);
    }
    const saved = await writeCaseFile(req);
    savedPath = saved.diskPath;
    const item = await db.transaction(async (tx) => {
      let existing: typeof cases.$inferSelect | undefined;
      if (caseId) {
        [existing] = await tx.select().from(cases).where(caseAccess(caseId, user)).for("update");
        if (!existing) throw new PortalError(404, "Case not found.");
      }
      const field = user.role === "lab" ? "deliverables" : "files";
      if ((existing?.[field]?.length || 0) >= MAX_CASE_FILES) throw new PortalError(409, "This case has reached its file limit.");
      const [row] = await tx.insert(uploadedFiles).values({
        ...saved, caseId, fileName, slot, uploaderId: user.id, uploadedByRole: user.role, uploadedByName: user.name,
      }).returning();
      const uploaded = fileItem(row);
      if (existing) {
        await tx.update(cases).set({ [field]: [...(existing[field] || []), uploaded], updatedAt: new Date() }).where(eq(cases.id, existing.id));
      }
      return uploaded;
    });
    savedPath = undefined;
    return privateJson({ file: item }, 201);
  } catch (error) {
    if (savedPath) await removeVaultFile(savedPath);
    return portalError(error);
  }
}
