import Link from "next/link";
import { Plus, TriangleAlert } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { JUGENDEN, STATUS, altersHinweis, jahrgaengeFuerJugend, jugendFuerJahrgang } from "@/lib/jugend";
import { waehleSaison } from "@/lib/saison";
import { VereinPunkt } from "@/components/verein-punkt";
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Jugenden</h1>
          <p className="mt-1 text-sm text-ink-2">Saison {saison.bezeichnung}{vergangen ? " · vergangen, nur Ansicht" : ""}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SaisonUmschalter saisons={saisons} aktiv={saison.startjahr} pfad="/jugenden" />
          <form action={neueSaison}><button className="btn" title="Nächste Saison anlegen"><Plus className="size-4" strokeWidth={1.5} />Saison</button></form>
        </div>
      </div>

      {!vergangen && offenGesamt > 0 && (
        <form action={vorschlagUebernehmen} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-5 py-3 text-sm">
          <input type="hidden" name="saisonId" value={saison.id} />
          <span className="text-ink-2"><span className="figure font-medium text-ink">{offenGesamt}</span> aktive Spieler sind noch keiner Jugend zugeordnet</span>
          <button className="btn h-8">Alle nach Jahrgang einplanen, als fraglich</button>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {JUGENDEN.map((j) => {
          const kader = plaetze.filter((p) => p.jugend === j);
          const zaehlbar = kader.filter((p) => p.status !== "abgang");
          const [jg1, jg2] = jahrgaengeFuerJugend(j, saison.startjahr);
          const hinweise = kader.filter((p) => altersHinweis(j, p.spieler.geburtsdatum.getUTCFullYear(), p.spieler.geschlecht, saison.startjahr)).length;
          const offen = offenProJugend.get(j) ?? 0;
          const anteile = vereine.map((v) => ({ v, n: zaehlbar.filter((p) => p.spieler.vereinId === v.id).length })).filter((a) => a.n);
          return (
            <section key={j} className="card flex flex-col">
              <Link href={`/jugenden/${j}?saison=${saison.startjahr}`} className="group block space-y-4 p-5 transition-colors duration-150 hover:bg-canvas rounded-t-xl">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-lg font-medium group-hover:underline">{j}-Jugend</h2>
                  <span className="figure text-xs text-ink-3">Jg. {jg1}/{String(jg2).slice(2)}{j === "G" ? " u. jünger" : ""}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="figure text-[32px] leading-none font-medium">{zaehlbar.length}</span>
                  <span className="text-sm text-ink-2">Spieler</span>
                </div>
                {/* Anteil der Vereine: der einzige farbige Moment der Karte */}
                <div className="space-y-2">
                  <div className="flex h-1.5 overflow-hidden rounded-full bg-raised">
                    {anteile.map(({ v, n }) => (
                      <span key={v.id} style={{ width: `${(n / zaehlbar.length) * 100}%`, background: v.farbe }} title={`${v.name}: ${n}`} />
                    ))}
                  </div>
                  <div className="flex min-h-4 flex-wrap gap-x-4 gap-y-1 text-xs">
                    {anteile.map(({ v, n }) => (
                      <span key={v.id} className="inline-flex items-center gap-1"><VereinPunkt farbe={v.farbe} kuerzel={v.kuerzel} name={v.name} /><span className="figure text-ink-2">{n}</span></span>
                    ))}
                  </div>
                </div>
                {(offen > 0 || hinweise > 0) && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
                    {offen > 0 && <span><span className="figure">{offen}</span> noch offen</span>}
                    {hinweise > 0 && <span className="inline-flex items-center gap-1 text-warn"><TriangleAlert className="size-3.5" strokeWidth={1.5} /><span className="figure">{hinweise}</span> außerhalb Altersklasse</span>}
                  </div>
                )}
              </Link>
              <ul className="flex-1 border-t border-line px-5 py-2 text-sm">
                {kader.map((p) => {
                  const st = STATUS.find((s) => s.wert === p.status);
                  return (
                    <li key={p.id} className="flex h-8 items-center justify-between gap-2">
                      <span className={`truncate ${p.status === "abgang" ? "text-ink-3 line-through" : ""}`}>{p.spieler.nachname}, {p.spieler.vorname}</span>
                      <span className="flex shrink-0 items-center gap-3 text-xs">
                        {st && st.wert !== "fest" && <span className={st.farbe}>{st.label}</span>}
                        <span className="figure text-ink-3">{p.spieler.geburtsdatum.getUTCFullYear()}</span>
                        <VereinPunkt farbe={p.spieler.verein.farbe} kuerzel={p.spieler.verein.kuerzel} name={p.spieler.verein.name} mitText={false} />
                      </span>
                    </li>
                  );
                })}
                {!kader.length && <li className="flex h-8 items-center text-ink-3">Noch keine Spieler geplant</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
