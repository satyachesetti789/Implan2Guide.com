import { NextRequest, NextResponse } from "next/server";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { ASSET_TYPES, DEFAULT_PORTRAIT, imageType, MAX_BRAND_BYTES } from "@/lib/brand-assets";
import { requirePortalUser } from "@/lib/portal-auth";
import { guardWrite, portalError, privateJson, PortalError } from "@/lib/portal-http";

export async function GET() {
  const defaults = { founderPhotoUrl: DEFAULT_PORTRAIT, brandLogoUrl: "", brandName: "Implant2Guide", tagline: "Precision Begins Before Placement" };
  try {
    const rows = await db.select({ key: siteSettings.key, updatedAt: siteSettings.updatedAt }).from(siteSettings)
      .where(inArray(siteSettings.key, ASSET_TYPES.map((type) => `${type}_url`)));
    for (const entry of rows) {
      const type = entry.key === "founder_photo_url" ? "founder_photo" : "brand_logo";
      const url = `/api/branding/image/${type}?v=${entry.updatedAt?.getTime() || 0}`;
      if (type === "founder_photo") defaults.founderPhotoUrl = url;
      else defaults.brandLogoUrl = url;
    }
  } catch { /* The public site still has its bundled branding if the database is offline. */ }
  return NextResponse.json(defaults, { headers: { "Cache-Control": "no-cache" } });
}

export async function POST(req: NextRequest) {
  try {
    guardWrite(req);
    await requirePortalUser(req, "lab");
    if (Number(req.headers.get("content-length") || 0) > MAX_BRAND_BYTES + 65536) {
      throw new PortalError(413, "Choose an image no larger than 5 MB.");
    }
    const form = await req.formData().catch(() => null);
    if (!form) throw new PortalError(400, "Choose a valid image upload.");
    const type = ASSET_TYPES.find((item) => item === form.get("type"));
    if (!type) throw new PortalError(400, "Choose a portrait or a logo.");
    const keys = ["url", "path", "mime", "base64"].map((suffix) => `${type}_${suffix}`);
    if (form.get("reset") === "true") {
      await db.delete(siteSettings).where(inArray(siteSettings.key, keys));
      return privateJson({ ok: true });
    }
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) throw new PortalError(400, "Choose an image to upload.");
    if (file.size > MAX_BRAND_BYTES) throw new PortalError(413, "Choose an image no larger than 5 MB.");
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = imageType(bytes);
    if (!mime) throw new PortalError(400, "Use a JPEG, PNG, or WebP image.");
    const date = new Date();
    const url = `/api/branding/image/${type}?v=${date.getTime()}`;
    await db.transaction(async (tx) => {
      for (const [key, value] of [[`${type}_url`, url], [`${type}_mime`, mime], [`${type}_base64`, bytes.toString("base64")]]) {
        await tx.insert(siteSettings).values({ key, value, updatedAt: date })
          .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: date } });
      }
    });
    return privateJson({ ok: true, url });
  } catch (error) { return portalError(error); }
}
