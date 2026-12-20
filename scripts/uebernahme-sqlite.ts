/**
 * Einmalige Übernahme aller Daten aus der alten SQLite-Datei (data/sqlite-alt.db) in die Postgres-Datenbank (DATABASE_URL).
 * Die Ziel-Datenbank muss migriert und leer sein (npx prisma migrate deploy, KEIN Seed).
 * Aufruf: npx tsx scripts/uebernahme-sqlite.ts
 */
import "dotenv/config";
import Database from "better-sqlite3";
import { prisma } from "../src/lib/db";

const alt = new Database("data/sqlite-alt.db", { readonly: true });
const zeilen = (tabelle: string) => alt.prepare(`SELECT * FROM "${tabelle}"`).all() as Record<string, unknown>[];
const datum = (v: unknown) => (v == null ? null : new Date(typeof v === "number" ? v : Number(v) || String(v)));

async function main() {
  if (await prisma.verein.count()) throw new Error("Ziel-Datenbank ist nicht leer – Abbruch.");

  await prisma.verein.createMany({ data: zeilen("Verein").map((r) => ({ id: r.id as number, name: r.name as string, kuerzel: r.kuerzel as string, farbe: r.farbe as string })) });
  await prisma.benutzer.createMany({ data: zeilen("Benutzer").map((r) => ({
    id: r.id as number, benutzername: r.benutzername as string, passwortHash: r.passwortHash as string,
    vereinId: r.vereinId as number, erstelltAm: datum(r.erstelltAm)!,
  })) });
  await prisma.saison.createMany({ data: zeilen("Saison").map((r) => ({ id: r.id as number, bezeichnung: r.bezeichnung as string, startjahr: r.startjahr as number })) });
  await prisma.spieler.createMany({ data: zeilen("Spieler").map((r) => ({
    id: r.id as number, vorname: r.vorname as string, nachname: r.nachname as string, geburtsdatum: datum(r.geburtsdatum)!,
    geschlecht: r.geschlecht as string, passnummer: r.passnummer as string | null, nationalitaet: r.nationalitaet as string | null,
    spielrechtAb: r.spielrechtAb as string | null, handynr: r.handynr as string | null, position: r.position as string | null,
    bemerkung: r.bemerkung as string | null, kommentar: r.kommentar as string | null, aktiv: Boolean(r.aktiv),
    vereinId: r.vereinId as number, erstelltAm: datum(r.erstelltAm)!, geaendertAm: datum(r.geaendertAm)!,
  })) });
  await prisma.kaderplatz.createMany({ data: zeilen("Kaderplatz").map((r) => ({
    id: r.id as number, saisonId: r.saisonId as number, jugend: r.jugend as string, spielerId: r.spielerId as number,
    status: r.status as string, bemerkung: r.bemerkung as string | null,
  })) });
  await prisma.aenderungslog.createMany({ data: zeilen("Aenderungslog").map((r) => ({
    id: r.id as number, zeit: datum(r.zeit)!, verein: r.verein as string, aktion: r.aktion as string, details: r.details as string | null,
  })) });

  // Zähler für neue IDs hinter die übernommenen setzen
  for (const t of ["Verein", "Benutzer", "Saison", "Spieler", "Kaderplatz", "Aenderungslog"]) {
    await prisma.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('"${t}"', 'id'), COALESCE((SELECT MAX(id) FROM "${t}"), 0) + 1, false)`);
  }
  const anzahl = { spieler: await prisma.spieler.count(), kader: await prisma.kaderplatz.count(), logins: await prisma.benutzer.count() };
  console.log("Übernommen:", anzahl);
}

main().finally(async () => { alt.close(); await prisma.$disconnect(); });
