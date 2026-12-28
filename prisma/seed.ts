import "dotenv/config";
import { randomBytes } from "node:crypto";
import { writeFileSync, existsSync } from "node:fs";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { saisonBezeichnung } from "../src/lib/jugend";

const VEREINE = [
  { name: "TSV Vilslern", kuerzel: "VIL", farbe: "#4f8fd6", login: "vilslern" },
  { name: "TSV 68 Baierbach", kuerzel: "BAI", farbe: "#1f3f77", login: "baierbach" },
  { name: "SV Neufraunhofen", kuerzel: "NEU", farbe: "#1b1b1a", login: "neufraunhofen" },
];

async function main() {
  const neuePasswoerter: string[] = [];
  for (const v of VEREINE) {
    const verein = await prisma.verein.upsert({
      where: { kuerzel: v.kuerzel },
      update: {},
      create: { name: v.name, kuerzel: v.kuerzel, farbe: v.farbe },
    });
    const vorhanden = await prisma.benutzer.findUnique({ where: { benutzername: v.login } });
    if (!vorhanden) {
      const pw = randomBytes(9).toString("base64url");
      await prisma.benutzer.create({
        data: { benutzername: v.login, passwortHash: await bcrypt.hash(pw, 10), vereinId: verein.id },
      });
      neuePasswoerter.push(`${v.login}: ${pw}`);
    }
  }
  for (let jahr = 2024; jahr <= 2028; jahr++) {
    await prisma.saison.upsert({
      where: { startjahr: jahr },
      update: {},
      create: { startjahr: jahr, bezeichnung: saisonBezeichnung(jahr) },
    });
  }
  if (neuePasswoerter.length) {
    const datei = "data/zugangsdaten.txt";
    const alt = existsSync(datei) ? "" : "Erst-Passwoerter der Vereinslogins (bitte nach dem ersten Login aendern):\n";
    writeFileSync(datei, alt + neuePasswoerter.join("\n") + "\n", { flag: "a" });
    console.log(`Logins angelegt, Passwoerter stehen in ${datei}`);
  }
}

main().finally(() => prisma.$disconnect());
