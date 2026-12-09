import { NextRequest, NextResponse } from "next/server";

export function privateJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function problem(error: string, status: number) {
  return privateJson({ error }, status);
}

export function portalError(error: unknown) {
  if (error instanceof PortalError) return problem(error.message, error.status);
  console.error("Implant2Guide request failed", error instanceof Error ? error.name : "UnknownError");
  return problem("Something went wrong. Please try again.", 500);
}

export class PortalError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export function guardWrite(req: NextRequest) {
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    throw new PortalError(403, "This action is only available inside the portal.");
  }
  const origin = req.headers.get("origin");
  if (!origin) return;
  const hosts = [req.nextUrl.host, req.headers.get("host"), req.headers.get("x-forwarded-host")?.split(",")[0].trim()];
  try {
    const source = new URL(origin);
    if (["https:", "http:"].includes(source.protocol) && hosts.includes(source.host)) return;
  } catch { /* reject an invalid origin */ }
  throw new PortalError(403, "This action is only available inside the portal.");
}

export async function jsonBody(req: Request): Promise<Record<string, unknown>> {
  const body = req.body;
  if (!body || !/^application\/json\b/i.test(req.headers.get("content-type") || "")) {
    throw new PortalError(400, "A JSON request is required.");
  }
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let raw = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > 64 * 1024) {
        await reader.cancel().catch(() => {});
        throw new PortalError(413, "The submitted details are too long.");
      }
      raw += decoder.decode(value, { stream: true });
    }
    const data: unknown = JSON.parse(raw + decoder.decode());
    if (data && typeof data === "object" && !Array.isArray(data)) return data as Record<string, unknown>;
  } catch (error) {
    if (error instanceof PortalError) throw error;
  } finally {
    reader.releaseLock();
  }
  throw new PortalError(400, "Invalid request details.");
}

export function positiveId(value: unknown): number {
  if ((typeof value !== "string" && typeof value !== "number") || !/^[1-9]\d{0,9}$/.test(String(value))) {
    throw new PortalError(400, "Invalid reference.");
  }
  const id = Number(value);
  if (id > 2147483647) throw new PortalError(400, "Invalid reference.");
  return id;
}

export function cleanText(value: unknown, maxLength: number, label = "Field"): string {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string" || value.includes("\0")) throw new PortalError(400, `${label} is invalid.`);
  const cleaned = value.trim();
  if (cleaned.length > maxLength) throw new PortalError(400, `${label} must be ${maxLength} characters or fewer.`);
  return cleaned;
}
