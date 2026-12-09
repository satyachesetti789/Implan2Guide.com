import { NextRequest } from "next/server";
import { endSession, sessionUser } from "@/lib/portal-auth";
import { guardWrite, portalError, privateJson } from "@/lib/portal-http";

export async function GET(req: NextRequest) {
  try { return privateJson({ user: await sessionUser(req) }); }
  catch (error) { return portalError(error); }
}

export async function DELETE(req: NextRequest) {
  try {
    guardWrite(req);
    return await endSession(req, privateJson({ ok: true }));
  } catch (error) { return portalError(error); }
}
