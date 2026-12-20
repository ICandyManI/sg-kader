"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { JUGENDEN, jugendFuerJahrgang, saisonBezeichnung } from "@/lib/jugend";

async function log(aktion: string, details: string) {
  const s = await requireSession();
  await prisma.aenderungslog.create({ data: { verein: s.kuerzel, aktion, details } });
}
function aktualisieren() {
  revalidatePath("/jugenden", "layout");
  revalidatePath("/spieler");
}

export async function zumKader(fd: FormData) {
  await requireSession();
  const saisonId = Number(fd.get("saisonId"));
  const spielerId = Number(fd.get("spielerId"));
  const jugend = String(fd.get("jugend"));
  if (!JUGENDEN.includes(jugend as never)) return;
  await prisma.kaderplatz.upsert({
    where: { saisonId_spielerId: { saisonId, spielerId } },
    update: { jugend },
    create: { saisonId, spielerId, jugend },
  });
  await log("Kader: hinzugefügt", `Spieler #${spielerId} → ${jugend}-Jugend, Saison #${saisonId}`);
  aktualisieren();
}

export async function ausKader(fd: FormData) {
  await requireSession();
  const id = Number(fd.get("kaderplatzId"));
  const k = await prisma.kaderplatz.delete({ where: { id } });
  await log("Kader: entfernt", `Spieler #${k.spielerId} aus ${k.jugend}-Jugend, Saison #${k.saisonId}`);
  aktualisieren();
}

export async function setzeStatus(fd: FormData) {
  await requireSession();
  const id = Number(fd.get("kaderplatzId"));
  const status = String(fd.get("status"));
  await prisma.kaderplatz.update({ where: { id }, data: { status } });
  aktualisieren();
}

export async function neueSaison() {
  await requireSession();
  const letzte = await prisma.saison.findFirst({ orderBy: { startjahr: "desc" } });
  const jahr = (letzte?.startjahr ?? new Date().getFullYear()) + 1;
  await prisma.saison.create({ data: { startjahr: jahr, bezeichnung: saisonBezeichnung(jahr) } });
  await log("Saison angelegt", saisonBezeichnung(jahr));
  aktualisieren();
}

/** Alle aktiven, noch nicht eingeplanten Spieler der Jugend ihres Jahrgangs zuordnen (Status „fraglich“). */
export async function vorschlagUebernehmen(fd: FormData) {
  await requireSession();
  const saisonId = Number(fd.get("saisonId"));
  const saison = await prisma.saison.findUniqueOrThrow({ where: { id: saisonId } });
  const offen = await prisma.spieler.findMany({
    where: { aktiv: true, kaderplaetze: { none: { saisonId } } },
  });
  const daten = offen
    .map((s) => ({ spielerId: s.id, jugend: jugendFuerJahrgang(s.geburtsdatum.getUTCFullYear(), saison.startjahr) }))
    .filter((d): d is { spielerId: number; jugend: (typeof JUGENDEN)[number] } => d.jugend !== null)
    .map((d) => ({ ...d, saisonId, status: "fraglich" }));
  if (daten.length) await prisma.kaderplatz.createMany({ data: daten });
  await log("Vorschlag übernommen", `${daten.length} Spieler in Saison ${saison.bezeichnung}`);
  aktualisieren();
}
