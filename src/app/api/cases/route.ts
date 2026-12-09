import { randomBytes } from "node:crypto";
import { NextRequest } from "next/server";
import { and, asc, count, desc, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { cases, messages, uploadedFiles } from "@/db/schema";
import { caseScope } from "@/lib/case-access";
import { requirePortalUser } from "@/lib/portal-auth";
import { cleanText, guardWrite, jsonBody, portalError, positiveId, privateJson, PortalError } from "@/lib/portal-http";
import { MAX_CASE_FILES } from "@/lib/store";
import { fileItem } from "@/lib/vault";

export async function GET(req: NextRequest) {
  try {
    const user = await requirePortalUser(req);
    const rows = await db.select().from(cases).where(caseScope(user)).orderBy(desc(cases.createdAt), desc(cases.id));
    if (!rows.length) return privateJson({ cases: [] });
    const threadFilter = inArray(messages.caseId, rows.map((row) => row.id));
    const [latest, counts] = await Promise.all([
      db.selectDistinctOn([messages.caseId]).from(messages).where(threadFilter).orderBy(asc(messages.caseId), desc(messages.id)),
      db.select({ caseId: messages.caseId, total: count() }).from(messages).where(threadFilter).groupBy(messages.caseId),
    ]);
    const lastByCase = new Map(latest.map((item) => [item.caseId, item]));
    const countByCase = new Map(counts.map((item) => [item.caseId, item.total]));
    return privateJson({ cases: rows.map((row) => ({ ...row, messageCount: countByCase.get(row.id) || 0, lastMessage: lastByCase.get(row.id) || null })) });
  } catch (error) { return portalError(error); }
}

export async function POST(req: NextRequest) {
  try {
    guardWrite(req);
    const user = await requirePortalUser(req, "dentist");
    const body = await jsonBody(req);
    const patientRef = cleanText(body.patientRef, 100, "Patient reference");
    const caseType = cleanText(body.caseType, 120, "Case type");
    const arch = cleanText(body.arch, 80, "Arch or region");
    if (!patientRef || !caseType || !arch || body.agreed !== true) {
      throw new PortalError(400, "Enter the case details and confirm the submission declaration.");
    }
    if (!Array.isArray(body.fileIds) || !body.fileIds.length || body.fileIds.length > MAX_CASE_FILES) {
      throw new PortalError(400, `Attach 1–${MAX_CASE_FILES} diagnostic files before submitting.`);
    }
    const fileIds = Array.from(new Set(body.fileIds.map(positiveId)));
    const caseCode = `I2G-${randomBytes(6).toString("hex").toUpperCase()}`;
    const values = {
      caseCode, patientRef, caseType, arch, dentistId: user.id, dentistName: user.name, clinic: user.clinic,
      patientAge: cleanText(body.patientAge, 8, "Age"), patientGender: cleanText(body.patientGender, 32, "Gender"),
      implantSites: cleanText(body.implantSites, 250, "Implant sites"), implantSystem: cleanText(body.implantSystem, 200, "Implant system"),
      urgency: cleanText(body.urgency, 150, "Timeframe"), clinicalNotes: cleanText(body.clinicalNotes, 6000, "Clinical notes"),
      prostheticPlan: cleanText(body.prostheticPlan, 6000, "Prosthetic plan"), boneNotes: cleanText(body.boneNotes, 6000, "Anatomical notes"),
      turnaround: "Case received · Awaiting file verification",
    };
    const row = await db.transaction(async (tx) => {
      const ready = await tx.select().from(uploadedFiles)
        .where(and(inArray(uploadedFiles.id, fileIds), eq(uploadedFiles.uploaderId, user.id), isNull(uploadedFiles.caseId)))
        .orderBy(asc(uploadedFiles.id)).for("update");
      if (ready.length !== fileIds.length || !ready.some((item) => item.slot === "CBCT (DICOM)")) {
        throw new PortalError(400, "Add a CBCT file and check that all selected files have finished uploading.");
      }
      const [created] = await tx.insert(cases).values({ ...values, files: ready.map(fileItem) }).returning();
      await tx.update(uploadedFiles).set({ caseId: created.id }).where(inArray(uploadedFiles.id, fileIds));
      await tx.insert(messages).values({ caseId: created.id, senderId: 0, senderName: "Implant2Guide · Case received", senderRole: "system",
        body: `Case ${caseCode} was submitted. Dr. Anitha will post file verification and planning updates here.` });
      return created;
    });
    return privateJson({ case: row }, 201);
  } catch (error) { return portalError(error); }
}
