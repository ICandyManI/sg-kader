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
    <div className="space-y-6">
      <div>
        <h1 className="page-title">{s.vorname} {s.nachname}</h1>
        <p className="mt-1 text-sm text-ink-2"><span className="figure">Jg. {s.geburtsdatum.getUTCFullYear()}</span> · {s.verein.name}</p>
      </div>
      {eigener ? (
        <SpielerForm verein={s.verein.name} spieler={{ ...s, geburtsdatum: s.geburtsdatum.toISOString().slice(0, 10) }} />
      ) : (
        <div className="card max-w-2xl space-y-6 p-6">
          <dl className="grid grid-cols-1 gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
            <Info label="Geburtsdatum"><span className="figure">{datum(s.geburtsdatum)}</span> <span className="text-ink-3">· {alter(s.geburtsdatum)} Jahre</span></Info>
            <Info label="Geschlecht">{{ m: "männlich", w: "weiblich", d: "divers" }[s.geschlecht] ?? s.geschlecht}</Info>
            <Info label="Spielerpassnummer"><span className="figure">{s.passnummer ?? "–"}</span></Info>
            <Info label="Heimatverein">{s.verein.name}</Info>
            <Info label="Handynummer">{s.handynr ?? "–"}</Info>
            <Info label="Position">{s.position ?? "–"}</Info>
            <Info label="Status">{s.aktiv ? "aktiv" : "inaktiv"}</Info>
          </dl>
          <div className="space-y-2 border-t border-line pt-5">
            <span className="text-sm font-medium">Kommentar</span>
            <div className="rounded-lg border border-line-strong"><KommentarFeld spielerId={s.id} kommentar={s.kommentar} breit /></div>
          </div>
          <p className="text-xs text-ink-3">Bearbeiten kann nur {s.verein.name}</p>
          <Link href="/spieler" className="btn">Zurück</Link>
        </div>
      )}
      {s.spielrechtAb && <p className="text-xs text-ink-3">Spielrecht laut DFBnet <span className="figure">{s.spielrechtAb}</span></p>}
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1"><dt className="text-ink-3">{label}</dt><dd>{children}</dd></div>;
}
