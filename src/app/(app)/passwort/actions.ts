"use server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";

export type PwStatus = { fehler?: string; ok?: boolean } | undefined;

export async function aenderePasswort(_vorher: PwStatus, fd: FormData): Promise<PwStatus> {
  const session = await requireSession();
  const alt = String(fd.get("alt") ?? "");
  const neu = String(fd.get("neu") ?? "");
  const wdh = String(fd.get("wdh") ?? "");
  const benutzer = await prisma.benutzer.findUnique({ where: { id: session.benutzerId } });
  if (!benutzer || !(await bcrypt.compare(alt, benutzer.passwortHash))) return { fehler: "Das aktuelle Passwort ist falsch." };
  if (neu.length < 10) return { fehler: "Das neue Passwort muss mindestens 10 Zeichen haben." };
  if (neu !== wdh) return { fehler: "Die beiden neuen Passwörter stimmen nicht überein." };
  await prisma.benutzer.update({ where: { id: benutzer.id }, data: { passwortHash: await bcrypt.hash(neu, 10) } });
  await prisma.aenderungslog.create({ data: { verein: session.kuerzel, aktion: "Passwort geändert" } });
  return { ok: true };
}
