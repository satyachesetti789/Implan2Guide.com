import { access, mkdir } from "node:fs/promises";
import { constants } from "node:fs";
import { db } from "@/db";
import { portalSessions } from "@/db/schema";
import { vaultDirectory } from "@/lib/vault";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    await db.select({ token: portalSessions.tokenHash }).from(portalSessions).limit(1);
    const directory = vaultDirectory();
    await mkdir(directory, { mode: 0o700, recursive: true });
    await access(directory, constants.W_OK | constants.R_OK);
    return Response.json({ ok: true }, { headers });
  } catch {
    return Response.json({ ok: false }, { status: 503, headers });
  }
}
