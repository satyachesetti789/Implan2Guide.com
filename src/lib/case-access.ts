import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { cases } from "@/db/schema";
import type { PortalUser } from "@/lib/portal-auth";
import { PortalError } from "@/lib/portal-http";

export function caseScope(user: PortalUser) {
  return user.role === "lab" ? undefined : eq(cases.dentistId, user.id);
}

export function caseAccess(id: number, user: PortalUser) {
  return and(eq(cases.id, id), caseScope(user));
}

export async function accessibleCase(id: number, user: PortalUser) {
  const [record] = await db.select().from(cases).where(caseAccess(id, user));
  if (!record) throw new PortalError(404, "Case not found.");
  return record;
}
