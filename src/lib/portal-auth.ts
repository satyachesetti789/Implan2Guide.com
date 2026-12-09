import { createHash, createHmac, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { and, eq, gt, inArray, lt } from "drizzle-orm";
import { db } from "@/db";
import { portalSessions, users } from "@/db/schema";
import { PortalError, privateJson } from "@/lib/portal-http";
import { validEmail } from "@/lib/password";

const COOKIE = "implant2guide_session";
const TTL = 60 * 60 * 24;
const legacyLabEmails = [
  "anitha@implantplanstudio.com", "anitha@implant2guide.com", "lab@implant2guide.com",
  "anitha@implan2guide.com", "lab@implan2guide.com", "lab@implantplanstudio.com",
];

export type PortalUser = Pick<typeof users.$inferSelect, "id" | "name" | "email" | "role" | "clinic" | "phone" | "specialty" | "registrationNo">;
export const userColumns = {
  id: users.id, name: users.name, email: users.email, role: users.role, clinic: users.clinic,
  phone: users.phone, specialty: users.specialty, registrationNo: users.registrationNo,
};

export function labCredentials() {
  const email = (process.env.STUDIO_LAB_EMAIL || "").trim().toLowerCase();
  const password = process.env.STUDIO_LAB_PASSWORD || "";
  return validEmail(email) && password.trim().length >= 16 && password.length <= 128 ? { email, password } : null;
}

export function reservedEmail(email: string) {
  return legacyLabEmails.includes(email) || email === process.env.STUDIO_LAB_EMAIL?.trim().toLowerCase();
}

// Called only after the configured lab credentials have been verified on the server.
export async function provisionLabAccount(email: string) {
  const [matching] = await db.select(userColumns).from(users).where(eq(users.email, email));
  if (matching && matching.role !== "lab") return null;
  const profile = {
    email,
    name: "Dr. Anitha Chesetti",
    role: "lab",
    password: "!environment-managed",
    clinic: "Implant2Guide — Oral Medicine & Radiology",
    specialty: "BDS, MDS — Oral Medicine & Radiology",
    registrationNo: "Founder · Implant2Guide",
  };
  const legacy = matching ?? (await db.select(userColumns).from(users)
    .where(and(eq(users.role, "lab"), inArray(users.email, legacyLabEmails))).limit(1))[0];
  if (legacy) {
    const [account] = await db.update(users).set(profile).where(and(eq(users.id, legacy.id), eq(users.role, "lab"))).returning(userColumns);
    return account ?? null;
  }
  const [created] = await db.insert(users).values(profile).onConflictDoNothing({ target: users.email }).returning(userColumns);
  return created ?? null;
}

function dentistKey(token: string) { return createHash("sha256").update(token).digest("hex"); }
function labKey(token: string, password: string) { return createHmac("sha256", password).update(`implant2guide-lab-session:${token}`).digest("hex"); }
function cookieToken(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value;
  return token && /^[a-f0-9]{64}$/.test(token) ? token : null;
}
function cookieOptions(req: NextRequest) {
  return {
    httpOnly: true, sameSite: "lax" as const, path: "/",
    secure: process.env.NODE_ENV === "production" || req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https",
  };
}

export async function establishSession(req: NextRequest, user: PortalUser, status = 200) {
  const token = randomBytes(32).toString("hex");
  const lab = labCredentials();
  if (user.role === "lab" && !lab) throw new PortalError(401, "Unable to sign in.");
  await revokeSession(req);
  await db.delete(portalSessions).where(lt(portalSessions.expiresAt, new Date()));
  await db.insert(portalSessions).values({
    tokenHash: user.role === "lab" && lab ? labKey(token, lab.password) : dentistKey(token),
    userId: user.id, expiresAt: new Date(Date.now() + TTL * 1000),
  });
  const res = privateJson({ user }, status);
  res.cookies.set(COOKIE, token, { ...cookieOptions(req), maxAge: TTL });
  return res;
}

export async function sessionUser(req: NextRequest): Promise<PortalUser | null> {
  const token = cookieToken(req);
  if (!token) return null;
  const hash = dentistKey(token);
  const lab = labCredentials();
  const labHash = lab ? labKey(token, lab.password) : null;
  const [session] = await db.select({ user: userColumns, tokenHash: portalSessions.tokenHash })
    .from(portalSessions).innerJoin(users, eq(portalSessions.userId, users.id))
    .where(and(inArray(portalSessions.tokenHash, labHash ? [hash, labHash] : [hash]), gt(portalSessions.expiresAt, new Date())));
  if (!session) return null;
  if (session.user.role === "lab") {
    return lab && session.tokenHash === labHash && session.user.email === lab.email ? session.user : null;
  }
  return session.user.role === "dentist" && session.tokenHash === hash ? session.user : null;
}

export async function requirePortalUser(req: NextRequest, role?: "dentist" | "lab") {
  const user = await sessionUser(req);
  if (!user) throw new PortalError(401, "Please sign in to continue.");
  if (role && user.role !== role) throw new PortalError(403, "This action is not available for your account.");
  return user;
}

async function revokeSession(req: NextRequest) {
  const token = cookieToken(req);
  if (!token) return;
  const lab = labCredentials();
  const hashes = [dentistKey(token), ...(lab ? [labKey(token, lab.password)] : [])];
  await db.delete(portalSessions).where(inArray(portalSessions.tokenHash, hashes));
}

export async function endSession(req: NextRequest, res: NextResponse) {
  await revokeSession(req);
  res.cookies.set(COOKIE, "", { ...cookieOptions(req), maxAge: 0 });
  return res;
}

const attempts = new Map<string, { count: number; until: number }>();
export function throttleAuth(req: NextRequest, action: "login" | "register", email = "") {
  const now = Date.now();
  const ip = req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim().slice(0, 80) || "local";
  if (attempts.size >= 4000) {
    for (const [key, hit] of attempts) if (hit.until < now) attempts.delete(key);
    if (attempts.size >= 4000) throw new PortalError(429, "Too many attempts. Please try again later.");
  }
  const limits: [string, number][] = [[`${action}:ip:${ip}`, 30]];
  if (action === "login") limits.push([`login:email:${email}`, 10]);
  for (const [key, limit] of limits) {
    let hit = attempts.get(key);
    if (!hit || hit.until < now) hit = { count: 0, until: now + 5 * 60 * 1000 };
    if (hit.count >= limit) throw new PortalError(429, "Too many attempts. Please wait a few minutes and try again.");
    hit.count++;
    attempts.set(key, hit);
  }
}
