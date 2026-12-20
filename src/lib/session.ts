import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "sg_session";
const LAUFZEIT_TAGE = 14;

export type Session = { benutzerId: number; vereinId: number; verein: string; kuerzel: string; exp: number };

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET fehlt in .env");
  return s;
}
function sign(data: string) {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}

export async function createSession(daten: Omit<Session, "exp">) {
  const exp = Date.now() + LAUFZEIT_TAGE * 86400_000;
  const payload = Buffer.from(JSON.stringify({ ...daten, exp })).toString("base64url");
  (await cookies()).set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1",
    sameSite: "lax",
    path: "/",
    expires: new Date(exp),
  });
}

export async function readSession(): Promise<Session | null> {
  const wert = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!wert) return null;
  const [payload, sig] = wert.split(".");
  if (!payload || !sig) return null;
  const erwartet = Buffer.from(sign(payload));
  const erhalten = Buffer.from(sig);
  if (erwartet.length !== erhalten.length || !timingSafeEqual(erwartet, erhalten)) return null;
  try {
    const s = JSON.parse(Buffer.from(payload, "base64url").toString()) as Session;
    return s.exp > Date.now() ? s : null;
  } catch {
    return null;
  }
}

/** Für Seiten und Server Actions: Session oder Weiterleitung zum Login. */
export async function requireSession(): Promise<Session> {
  const s = await readSession();
  if (!s) redirect("/login");
  return s;
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
