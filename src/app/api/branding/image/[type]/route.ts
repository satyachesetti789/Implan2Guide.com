import { readFile } from "node:fs/promises";
import path from "node:path";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { ASSET_TYPES, DEFAULT_PORTRAIT, imageType, legacyAsset, MAX_BRAND_BYTES } from "@/lib/brand-assets";

export async function GET(_req: Request, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!ASSET_TYPES.some((asset) => asset === type)) return new Response(null, { status: 404 });
  let bytes: Buffer | null = null;
  try {
    const rows = await db.select().from(siteSettings).where(inArray(siteSettings.key, [`${type}_base64`, `${type}_path`]));
    const b64 = rows.find((row) => row.key === `${type}_base64`)?.value;
    const previous = rows.find((row) => row.key === `${type}_path`)?.value;
    if (b64 && b64.length <= Math.ceil(MAX_BRAND_BYTES / 3) * 4) bytes = Buffer.from(b64, "base64");
    else if (previous) bytes = await legacyAsset(previous);
  } catch { /* Serve the bundled brand artwork if stored artwork is unavailable. */ }
  if (!bytes || !imageType(bytes)) {
    const assetPath = type === "founder_photo" ? DEFAULT_PORTRAIT : "/images/logo-emblem.png";
    bytes = await readFile(path.join(process.cwd(), "public", assetPath.slice(1))).catch(() => null);
  }
  const mime = bytes && imageType(bytes);
  if (!bytes || !mime) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": mime, "Content-Length": String(bytes.length), "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
