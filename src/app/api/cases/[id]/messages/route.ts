import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { cases, messages, uploadedFiles } from "@/db/schema";
import { caseAccess } from "@/lib/case-access";
import { requirePortalUser } from "@/lib/portal-auth";
import { cleanText, guardWrite, jsonBody, portalError, positiveId, privateJson, PortalError } from "@/lib/portal-http";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    guardWrite(req);
    const user = await requirePortalUser(req);
    const caseId = positiveId((await params).id);
    const details = await jsonBody(req);
    const body = cleanText(details.body, 4000, "Message");
    const attachmentId = details.attachmentId === undefined ? null : positiveId(details.attachmentId);
    if (!body && !attachmentId) throw new PortalError(400, "Write a message or attach a file.");
    const message = await db.transaction(async (tx) => {
      const [record] = await tx.select({ id: cases.id }).from(cases).where(caseAccess(caseId, user)).for("update");
      if (!record) throw new PortalError(404, "Case not found.");
      let attachmentName = "";
      if (attachmentId) {
        const [file] = await tx.select({ name: uploadedFiles.fileName }).from(uploadedFiles)
          .where(and(eq(uploadedFiles.id, attachmentId), eq(uploadedFiles.caseId, caseId), eq(uploadedFiles.uploaderId, user.id)));
        if (!file) throw new PortalError(404, "Attachment not found for this case.");
        attachmentName = file.name;
      }
      const [created] = await tx.insert(messages).values({
        caseId, senderId: user.id, senderName: user.role === "lab" ? `${user.name} · Implant2Guide` : user.name,
        senderRole: user.role, body, attachmentId, attachmentName,
      }).returning();
      return created;
    });
    return privateJson({ message }, 201);
  } catch (error) { return portalError(error); }
}
