import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { alter, datum } from "@/lib/format";
import { SpielerForm } from "../spieler-form";
import { KommentarFeld } from "../kommentar-feld";

export default async function SpielerSeite({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireSession();
  const { id } = await params;
  const s = await prisma.spieler.findUnique({ where: { id: Number(id) }, include: { verein: true } });
  if (!s) notFound();
  const eigener = s.vereinId === session.vereinId;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{s.vorname} {s.nachname}</h1>
      {eigener ? (
        <SpielerForm verein={s.verein.name} spieler={{ ...s, geburtsdatum: s.geburtsdatum.toISOString().slice(0, 10) }} />
      ) : (
        <div className="max-w-2xl space-y-4 rounded-lg bg-white p-6 shadow-sm">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <Info label="Geburtsdatum">{datum(s.geburtsdatum)} ({alter(s.geburtsdatum)} Jahre)</Info>
            <Info label="Geschlecht">{{ m: "männlich", w: "weiblich", d: "divers" }[s.geschlecht] ?? s.geschlecht}</Info>
            <Info label="Spielerpassnummer"><span className="font-mono">{s.passnummer ?? "–"}</span></Info>
            <Info label="Heimatverein">{s.verein.name}</Info>
            <Info label="Handynummer">{s.handynr ?? "–"}</Info>
            <Info label="Position">{s.position ?? "–"}</Info>
            <Info label="Status">{s.aktiv ? "aktiv" : "inaktiv"}</Info>
          </dl>
          <div className="space-y-1 border-t pt-4">
            <span className="text-sm font-medium text-slate-700">Kommentar</span>
            <div className="rounded-md border border-slate-300"><KommentarFeld spielerId={s.id} kommentar={s.kommentar} breit /></div>
          </div>
          <p className="text-xs text-slate-500">Dieser Spieler gehört zu {s.verein.name} und kann nur von diesem Verein bearbeitet werden.</p>
          <Link href="/spieler" className="btn">Zurück</Link>
        </div>
      )}
      {s.spielrechtAb && <p className="text-xs text-slate-500">Spielrecht laut DFBnet: {s.spielrechtAb}</p>}
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><dt className="text-slate-500">{label}</dt><dd className="font-medium">{children}</dd></div>;
}
