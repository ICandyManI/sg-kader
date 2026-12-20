/**
 * Import einer DFBnet-Spielerliste (CSV, ";" getrennt, ISO-8859-1).
 * Aufruf: npx tsx scripts/import-csv.ts <VereinsKuerzel> <datei.csv> [weitere.csv ...]
 * Spieler werden über die Passnummer abgeglichen (vorhandene werden aktualisiert, nicht doppelt angelegt).
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { prisma } from "../src/lib/db";

function parseDatum(s: string) {
  const [t, m, j] = s.trim().split(".").map(Number);
  return new Date(Date.UTC(j, m - 1, t));
}

async function main() {
  const [kuerzel, ...dateien] = process.argv.slice(2);
  if (!kuerzel || !dateien.length) throw new Error("Aufruf: import-csv.ts <Kuerzel> <datei.csv> ...");
  const verein = await prisma.verein.findUniqueOrThrow({ where: { kuerzel } });
  let neu = 0, aktualisiert = 0, uebersprungen = 0;

  for (const datei of dateien) {
    const zeilen = new TextDecoder("latin1").decode(readFileSync(datei)).split(/\r?\n/).filter((z) => z.trim());
    for (const zeile of zeilen.slice(1)) {
      const [name, vornameRoh, geb, nat, , , pass, spielrecht] = zeile.split(";").map((s) => s?.trim() ?? "");
      if (!name || !geb) { uebersprungen++; continue; }
      const m = vornameRoh.match(/^(.*?)\s*\((m|w|d)\)\s*$/);
      const daten = {
        nachname: name,
        vorname: m ? m[1].trim() : vornameRoh,
        geschlecht: m ? m[2] : "m",
        geburtsdatum: parseDatum(geb),
        nationalitaet: nat || null,
        spielrechtAb: spielrecht || null,
        vereinId: verein.id,
      };
      if (pass) {
        const vorher = await prisma.spieler.findUnique({ where: { passnummer: pass } });
        await prisma.spieler.upsert({ where: { passnummer: pass }, update: daten, create: { ...daten, passnummer: pass } });
        if (vorher) aktualisiert++; else neu++;
      } else {
        await prisma.spieler.create({ data: daten });
        neu++;
      }
    }
  }
  await prisma.aenderungslog.create({
    data: { verein: verein.kuerzel, aktion: "CSV-Import", details: `${neu} neu, ${aktualisiert} aktualisiert` },
  });
  console.log(`${verein.name}: ${neu} neu, ${aktualisiert} aktualisiert, ${uebersprungen} übersprungen`);
}

main().finally(() => prisma.$disconnect());
