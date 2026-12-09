import { NextRequest } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { establishSession, labCredentials, provisionLabAccount, reservedEmail, throttleAuth, userColumns } from "@/lib/portal-auth";
import { guardWrite, jsonBody, portalError, problem } from "@/lib/portal-http";
import { checkPassword, hashPassword, isPasswordHash, safeEqual, validEmail } from "@/lib/password";

export async function POST(req: NextRequest) {
  try {
    guardWrite(req);
    const body = await jsonBody(req);
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!validEmail(email) || !password || password.length > 128) return problem("Enter your email address and password.", 400);
    throttleAuth(req, "login", email);
    const lab = labCredentials();
    if (lab && email === lab.email && safeEqual(lab.password, password)) {
      const account = await provisionLabAccount(email);
      if (account) return establishSession(req, account);
      return problem("Unable to sign in. Check your account configuration.", 401);
    }
    const [row] = reservedEmail(email) ? [] : await db.select({ ...userColumns, password: users.password })
      .from(users).where(and(eq(users.email, email), eq(users.role, "dentist")));
    const valid = await checkPassword(password, row?.password);
    if (!row || !valid) return problem("Incorrect email or password.", 401);
    const { password: stored, ...user } = row;
    if (!isPasswordHash(stored)) {
      await db.update(users).set({ password: await hashPassword(password) })
        .where(and(eq(users.id, user.id), eq(users.password, stored)));
    }
    return await establishSession(req, user);
  } catch (error) { return portalError(error); }
}
