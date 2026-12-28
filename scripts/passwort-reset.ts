/**
 * Setzt das Passwort eines Vereinslogins auf ein neues Zufallspasswort.
 * Aufruf: npm run passwort-reset -- <login>        z. B. npm run passwort-reset -- baierbach
 * Ohne Login werden die vorhandenen Logins aufgelistet.
 * Das neue Passwort wird nur hier im Terminal angezeigt und gilt sofort, auch online.
 */
import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";

async function main() {
  const login = process.argv[2]?.trim().toLowerCase();
  const benutzer = await prisma.benutzer.findMany({ include: { verein: true }, orderBy: { benutzername: "asc" } });

  if (!login) {
    console.log("Aufruf: npm run passwort-reset -- <login>\n\nVorhandene Logins:");
    for (const b of benutzer) console.log(`  ${b.benutzername.padEnd(16)} ${b.verein.name}`);
    return;
  }

  const b = benutzer.find((x) => x.benutzername === login);
  if (!b) {
    console.error(`Login "${login}" gibt es nicht. Vorhanden: ${benutzer.map((x) => x.benutzername).join(", ")}`);
    process.exitCode = 1;
    return;
  }

  const passwort = randomBytes(12).toString("base64url");
  await prisma.benutzer.update({ where: { id: b.id }, data: { passwortHash: await bcrypt.hash(passwort, 10) } });
  await prisma.aenderungslog.create({ data: { verein: "Admin", aktion: "passwort-reset", details: `Passwort für ${b.benutzername} zurückgesetzt` } });

  console.log(`\nNeues Passwort für ${b.verein.name} (Login: ${b.benutzername}):\n\n  ${passwort}\n`);
  console.log("Gilt ab sofort. Bitte sicher weitergeben; der Verein kann es danach unter \"Passwort\" selbst ändern.");
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
