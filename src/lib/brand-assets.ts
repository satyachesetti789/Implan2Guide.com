import { readFile } from "node:fs/promises";
import path from "node:path";

export const ASSET_TYPES = ["founder_photo", "brand_logo"] as const;
export type AssetType = (typeof ASSET_TYPES)[number];
export const MAX_BRAND_BYTES = 5 * 1024 * 1024;
export const DEFAULT_PORTRAIT = "/images/dr-anitha-chesetti.jpg";

export function imageType(bytes: Buffer) {
  if (bytes.length < 12 || bytes.length > MAX_BRAND_BYTES) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function legacyAsset(stored: string) {
  // Imported installations might have branding records stored before DB-backed
  // images were introduced. Never read arbitrary absolute paths from a row.
  const name = path.basename(stored);
  if (!/^(founder_photo|brand_logo)_\d+\.(jpe?g|png|webp)$/i.test(name)) return null;
  return readFile(path.resolve("storage/branding", name)).catch(() => null);
}
