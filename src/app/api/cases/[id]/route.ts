import { NextRequest } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { cases, messages, uploadedFiles } from "@/db/schema";
import { accessibleCase, caseAccess } from "@/lib/case-access";
import { requirePortalUser } from "@/lib/portal-auth";
import { cleanText, guardWrite, jsonBody, portalError, positiveId, privateJson, PortalError } from "@/lib/portal-http";
import { STATUSES } from "@/lib/store";
import { removeVaultFile } from "@/lib/vault";

type Context = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Context) {
  try {
    const user = await requirePortalUser(req);
    const caseId = positiveId((await params).id);
    const row = await accessibleCase(caseId, user);
    const thread = await db.select().from(messages).where(eq(messages.caseId, caseId)).orderBy(asc(messages.id));
    return privateJson({ case: row, messages: thread });
  } catch (error) { return portalError(error); }
}

export async function PATCH(req: NextRequest, { params }: Context) {
  try {
    guardWrite(req);
    const user = await requirePortalUser(req);
    const caseId = positiveId((await params).id);
    const body = await jsonBody(req);
    const caseRow = await db.transaction(async (tx) => {
      const [current] = await tx.select().from(cases).where(caseAccess(caseId, user)).for("update");
      if (!current) throw new PortalError(404, "Case not found.");
      if (user.role === "dentist") {
        if (body.action !== "approve" || current.status !== "Ready for Your Approval") {
          throw new PortalError(409, "The plan is not awaiting approval. Refresh this case for the latest status.");
        }
        const [approved] = await tx.update(cases).set({ status: "Guide Design Approved", turnaround: "Plan approved by dentist · Awaiting guide design", updatedAt: new Date() })
          .where(eq(cases.id, caseId)).returning();
        await tx.insert(messages).values({ caseId, senderId: user.id, senderName: user.name, senderRole: user.role,
          body: "Plan reviewed and approved. Please proceed with the surgical guide design." });
        return approved;
      }
      const updates: Partial<typeof cases.$inferInsert> = { updatedAt: new Date() };
      if (body.status !== undefined) {
        const status = STATUSES.find((value) => value === body.status);
        if (!status) throw new PortalError(400, "Select a valid case status.");
        if (status === "Guide Design Approved" && current.status !== status) {
          throw new PortalError(409, "Only the referring dentist can approve the plan.");
        }
        updates.status = status;
      }
      if (body.labNotes !== undefined) updates.labNotes = cleanText(body.labNotes, 6000, "Review notes");
      if (body.planningSummary !== undefined) updates.planningSummary = cleanText(body.planningSummary, 6000, "Planning summary");
      if (body.turnaround !== undefined) updates.turnaround = cleanText(body.turnaround, 220, "Status note");
      const [updated] = await tx.update(cases).set(updates).where(and(eq(cases.id, caseId), caseAccess(caseId, user))).returning();
      return updated;
    });
    return privateJson({ case: caseRow });
  } catch (error) { return portalError(error); }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  try {
    guardWrite(req);
    const user = await requirePortalUser(req, "lab");
    const caseId = positiveId((await params).id);
    const files = await db.transaction(async (tx) => {
      const [current] = await tx.select({ id: cases.id }).from(cases).where(caseAccess(caseId, user)).for("update");
      if (!current) throw new PortalError(404, "Case not found.");
      await tx.delete(messages).where(eq(messages.caseId, caseId));
      const removed = await tx.delete(uploadedFiles).where(eq(uploadedFiles.caseId, caseId)).returning({ key: uploadedFiles.diskPath });
      await tx.delete(cases).where(eq(cases.id, caseId));
      return removed;
    });
    await Promise.all(files.map(({ key }) => removeVaultFile(key)));
    return privateJson({ ok: true });
  } catch (error) { return portalError(error); }
}
