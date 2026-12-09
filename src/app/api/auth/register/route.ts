import { NextRequest } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { establishSession, reservedEmail, throttleAuth, userColumns } from "@/lib/portal-auth";
import { cleanText, guardWrite, jsonBody, portalError, problem } from "@/lib/portal-http";
import { hashPassword, validEmail } from "@/lib/password";

export async function POST(req: NextRequest) {
  try {
    guardWrite(req);
    const body = await jsonBody(req);
    const email = cleanText(body.email, 254, "Email").toLowerCase();
    const name = cleanText(body.name, 120, "Dentist name");
    const clinic = cleanText(body.clinic, 180, "Practice name");
    const password = typeof body.password === "string" ? body.password : "";
    throttleAuth(req, "register");
    if (!name || !clinic || !validEmail(email)) return problem("Enter your name, practice name, and a valid email address.", 400);
    if (password.trim().length < 12 || password.length > 128) return problem("Choose a password of 12–128 characters.", 400);
    if (reservedEmail(email)) return problem("This email cannot be used to register a dentist account.", 409);
    const phone = cleanText(body.phone, 50, "Contact number");
    const specialty = cleanText(body.specialty, 120, "Dental focus") || "General Dental Practitioner";
    const registrationNo = cleanText(body.registrationNo, 80, "Registration number");
    const [user] = await db.insert(users).values({ name, email, password: await hashPassword(password), role: "dentist", clinic, phone, specialty, registrationNo })
      .onConflictDoNothing({ target: users.email }).returning(userColumns);
    if (!user) return problem("An account with this email is already registered. Please sign in instead.", 409);
    return await establishSession(req, user, 201);
  } catch (error) { return portalError(error); }
}
