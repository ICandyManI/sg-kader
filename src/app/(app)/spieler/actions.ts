"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";

export type FormStatus = { fehler?: string } | undefined;

function leer(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}

/** Anlegen/Bearbeiten: nur Spieler des eigenen Vereins. */
export async function speichereSpieler(_vorher: FormStatus, fd: FormData): Promise<FormStatus> {
  const session = await requireSession();
  const id = Number(fd.get("id")) || null;
  if (id) {
    const vorhanden = await prisma.spieler.findUnique({ where: { id } });
    if (!vorhanden || vorhanden.vereinId !== session.vereinId) {
      return { fehler: "Du darfst nur Spieler deines eigenen Vereins bearbeiten." };
    }
  }
  const vorname = leer(fd.get("vorname"));
  const nachname = leer(fd.get("nachname"));
  const geb = leer(fd.get("geburtsdatum"));
  if (!vorname || !nachname || !geb) return { fehler: "Vorname, Nachname und Geburtsdatum sind Pflichtfelder." };
  const daten = {
    vorname, nachname,
    geburtsdatum: new Date(`${geb}T00:00:00Z`),
    geschlecht: String(fd.get("geschlecht") ?? "m"),
    passnummer: leer(fd.get("passnummer")),
    vereinId: session.vereinId,
    handynr: leer(fd.get("handynr")),
    position: leer(fd.get("position")),
    bemerkung: leer(fd.get("bemerkung")),
    kommentar: leer(fd.get("kommentar")),
    aktiv: fd.get("aktiv") === "on",
  };
  if (daten.passnummer) {
    const andere = await prisma.spieler.findUnique({ where: { passnummer: daten.passnummer } });
    if (andere && andere.id !== id) return { fehler: `Passnummer ist schon vergeben (${andere.vorname} ${andere.nachname}).` };
  }
  const s = id
    ? await prisma.spieler.update({ where: { id }, data: daten })
    : await prisma.spieler.create({ data: daten });
  await prisma.aenderungslog.create({
    data: { verein: session.kuerzel, aktion: id ? "Spieler geändert" : "Spieler angelegt", details: `${s.vorname} ${s.nachname} (#${s.id})` },
  });
  revalidatePath("/spieler");
  redirect("/spieler");
}

/** Kommentar: darf jeder Verein bei jedem Spieler erfassen. */
export async function speichereKommentar(spielerId: number, kommentar: string) {
  const session = await requireSession();
  const text = kommentar.trim() || null;
  const s = await prisma.spieler.update({ where: { id: spielerId }, data: { kommentar: text } });
  await prisma.aenderungslog.create({
    data: { verein: session.kuerzel, aktion: "Kommentar geändert", details: `${s.vorname} ${s.nachname} (#${s.id})` },
  });
  revalidatePath("/spieler");
}
