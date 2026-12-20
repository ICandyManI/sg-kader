"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";

export async function login(_vorher: string | undefined, formData: FormData) {
  const benutzername = String(formData.get("benutzername") ?? "");
  const passwort = String(formData.get("passwort") ?? "");
  const benutzer = await prisma.benutzer.findUnique({ where: { benutzername }, include: { verein: true } });
  if (!benutzer || !(await bcrypt.compare(passwort, benutzer.passwortHash))) {
    return "Verein oder Passwort ist falsch.";
  }
  await createSession({
    benutzerId: benutzer.id,
    vereinId: benutzer.verein.id,
    verein: benutzer.verein.name,
    kuerzel: benutzer.verein.kuerzel,
  });
  redirect("/spieler");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
