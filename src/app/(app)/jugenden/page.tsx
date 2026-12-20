import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { JUGENDEN, STATUS, altersHinweis, jahrgaengeFuerJugend, jugendFuerJahrgang } from "@/lib/jugend";
import { waehleSaison } from "@/lib/saison";
import { SaisonUmschalter } from "./saison-umschalter";
import { neueSaison, vorschlagUebernehmen } from "./actions";

export default async function JugendenPage({ searchParams }: { searchParams: Promise<{ saison?: string }> }) {
  await requireSession();
  const { saison: param } = await searchParams;
  const { saisons, saison, vergangen } = await waehleSaison(param);

  const [plaetze, vereine, aktive] = await Promise.all([
    prisma.kaderplatz.findMany({
      where: { saisonId: saison.id },
      include: { spieler: { include: { verein: true } } },
      orderBy: [{ spieler: { nachname: "asc" } }],
    }),
    prisma.verein.findMany({ orderBy: { name: "asc" } }),
    prisma.spieler.findMany({ where: { aktiv: true, kaderplaetze: { none: { saisonId: saison.id } } } }),
  ]);
  const offenProJugend = new Map<string, number>();
  for (const s of aktive) {
    const j = jugendFuerJahrgang(s.geburtsdatum.getUTCFullYear(), saison.startjahr);
    if (j) offenProJugend.set(j, (offenProJugend.get(j) ?? 0) + 1);
  }
  const offenGesamt = [...offenProJugend.values()].reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Jugenden – Saison {saison.bezeichnung}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <SaisonUmschalter saisons={saisons} aktiv={saison.startjahr} pfad="/jugenden" />
          <form action={neueSaison}><button className="btn" title="Nächste Saison anlegen">+ Saison</button></form>
        </div>
      </div>

      {vergangen && <p className="rounded-md bg-slate-200 px-3 py-2 text-sm text-slate-700">Vergangene Saison – nur Ansicht.</p>}
      {!vergangen && offenGesamt > 0 && (
        <form action={vorschlagUebernehmen} className="flex flex-wrap items-center gap-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <input type="hidden" name="saisonId" value={saison.id} />
          <span>{offenGesamt} aktive Spieler sind in dieser Saison noch keiner Jugend zugeordnet.</span>
          <button className="btn py-1">Alle nach Jahrgang einplanen (als „fraglich“)</button>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {JUGENDEN.map((j) => {
          const kader = plaetze.filter((p) => p.jugend === j);
          const zaehlbar = kader.filter((p) => p.status !== "abgang");
          const [jg1, jg2] = jahrgaengeFuerJugend(j, saison.startjahr);
          const hinweise = kader.filter((p) => altersHinweis(j, p.spieler.geburtsdatum.getUTCFullYear(), p.spieler.geschlecht, saison.startjahr));
          return (
            <section key={j} className="flex flex-col rounded-lg bg-white shadow-sm">
              <header className="flex items-baseline justify-between border-b px-4 py-3">
                <Link href={`/jugenden/${j}?saison=${saison.startjahr}`} className="text-lg font-semibold text-green-800 hover:underline">{j}-Jugend</Link>
                <span className="text-sm text-slate-500">Jg. {jg1}/{jg2}{j === "G" ? " u. jünger" : ""}</span>
              </header>
              <div className="flex flex-wrap gap-2 px-4 py-2 text-xs">
                <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold">{zaehlbar.length} Spieler</span>
                {vereine.map((v) => {
                  const n = zaehlbar.filter((p) => p.spieler.vereinId === v.id).length;
                  return n ? <span key={v.id} className="rounded px-2 py-0.5 text-white" style={{ background: v.farbe }}>{v.kuerzel} {n}</span> : null;
                })}
                {(offenProJugend.get(j) ?? 0) > 0 && <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800">{offenProJugend.get(j)} offen</span>}
                {hinweise.length > 0 && <span className="rounded bg-orange-100 px-2 py-0.5 text-orange-800">⚠ {hinweise.length} außerhalb Altersklasse</span>}
              </div>
              <ul className="flex-1 divide-y px-4 pb-2 text-sm">
                {kader.map((p) => {
                  const st = STATUS.find((s) => s.wert === p.status);
                  return (
                    <li key={p.id} className="flex items-center justify-between gap-2 py-1">
                      <span className={p.status === "abgang" ? "text-slate-400 line-through" : ""}>
                        {p.spieler.nachname}, {p.spieler.vorname}
                        <span className="ml-1 text-xs text-slate-400">{p.spieler.geburtsdatum.getUTCFullYear()} · {p.spieler.verein.kuerzel}</span>
                      </span>
                      {st && st.wert !== "fest" && <span className={`rounded px-1.5 text-xs ${st.farbe}`}>{st.label}</span>}
                    </li>
                  );
                })}
                {!kader.length && <li className="py-3 text-slate-400">Noch keine Spieler geplant.</li>}
              </ul>
              <Link href={`/jugenden/${j}?saison=${saison.startjahr}`} className="border-t px-4 py-2 text-sm text-green-800 hover:bg-slate-50">
                {vergangen ? "Kader ansehen →" : "Kader planen →"}
              </Link>
            </section>
          );
        })}
      </div>
    </div>
  );
}
