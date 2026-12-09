import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const derive = (password: string, salt: Buffer) => new Promise<Buffer>((resolve, reject) => {
  scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (error, key) => {
    if (error) reject(error);
    else resolve(key);
  });
});
const hashPattern = /^scrypt-v1:([0-9a-f]{32}):([0-9a-f]{128})$/;

export function isPasswordHash(value: string) { return hashPattern.test(value); }

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `scrypt-v1:${salt.toString("hex")}:${key.toString("hex")}`;
}

export function safeEqual(left: string, right: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(left), digest(right));
}

export async function checkPassword(password: string, stored?: string) {
  const match = stored && hashPattern.exec(stored);
  if (match) {
    const key = await derive(password, Buffer.from(match[1], "hex"));
    return timingSafeEqual(key, Buffer.from(match[2], "hex"));
  }
  // Keep unknown accounts on the same work path. Imported dentist accounts
  // from the earlier portal are converted to scrypt after a valid sign-in.
  await derive(password, Buffer.alloc(16));
  return !!stored && !stored.startsWith("!") && safeEqual(password, stored);
}

export const validEmail = (email: string) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
