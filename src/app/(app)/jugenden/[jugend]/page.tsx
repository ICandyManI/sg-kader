import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock, LockOpen, Plus, TriangleAlert, X } from "lucide-react";
import { VereinPunkt } from "@/components/verein-punkt";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { JUGENDEN, altersHinweis, jahrgaengeFuerJugend, jugendFuerJahrgang, type Jugend } from "@/lib/jugend";
import { waehleSaison } from "@/lib/saison";
import { alter, datum } from "@/lib/format";
import { SaisonUmschalter } from "../saison-umschalter";
import { ausKader, zumKader } from "../actions";
import { StatusSelect } from "./status-select";

type Params = { saison?: string; alle?: string; bearbeiten?: string };

export default async function KaderPage({ params, searchParams }: { params: Promise<{ jugend: string }>; searchParams: Promise<Params> }) {
  await requireSession();
  const { jugend: j } = await params;
  const jugend = j.toUpperCase() as Jugend;
  if (!JUGENDEN.includes(jugend)) notFound();
  const p = await searchParams;
  const { saisons, saison, vergangen } = await waehleSaison(p.saison);
  const darfBearbeiten = !vergangen || p.bearbeiten === "1";
  const [jg1, jg2] = jahrgaengeFuerJugend(jugend, saison.startjahr);

  const [kader, frei] = await Promise.all([
    prisma.kaderplatz.findMany({
      where: { saisonId: saison.id, jugend },
      include: { spieler: { include: { verein: true } } },
      orderBy: [{ spieler: { geburtsdatum: "asc" } }],
    }),
    prisma.spieler.findMany({
      where: { aktiv: true, kaderplaetze: { none: { saisonId: saison.id } } },
      include: { verein: true },
      orderBy: [{ geburtsdatum: "asc" }],
    }),
  ]);
  // Standard: Spieler der eigenen Jugend sowie der direkt darüber und darunter liegenden Jugend
  const kandidaten = p.alle ? frei : frei.filter((s) => {
    const soll = jugendFuerJahrgang(s.geburtsdatum.getUTCFullYear(), saison.startjahr);
    return soll !== null && Math.abs(JUGENDEN.indexOf(soll) - JUGENDEN.indexOf(jugend)) <= 1;
  });
  const basis = `/jugenden/${jugend}?saison=${saison.startjahr}`;
  const aktiveAnzahl = kader.filter((k) => k.status !== "abgang").length;

  const icon = { className: "size-4", strokeWidth: 1.5 } as const;

  return (
    <div className="space-y-6">
      <Link href={`/jugenden?saison=${saison.startjahr}`} className="btn-ghost -ml-2"><ArrowLeft {...icon} />Alle Jugenden</Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">{jugend}-Jugend</h1>
          <p className="mt-1 text-sm text-ink-2">Saison {saison.bezeichnung} · <span className="figure">Jg. {jg1}/{jg2}</span>{jugend === "G" ? " und jünger" : ""}</p>
        </div>
        <SaisonUmschalter saisons={saisons} aktiv={saison.startjahr} pfad={`/jugenden/${jugend}`} />
      </div>

      <nav className="flex gap-1" aria-label="Jugend wählen">
        {JUGENDEN.map((x) => (
          <Link key={x} href={`/jugenden/${x}?saison=${saison.startjahr}`} aria-current={x === jugend ? "page" : undefined}
            className={`inline-flex size-9 items-center justify-center rounded-lg text-sm font-medium transition-colors duration-150 ${x === jugend ? "bg-ink text-white" : "border border-line bg-surface text-ink-2 hover:bg-raised hover:text-ink"}`}>{x}</Link>
        ))}
      </nav>

      {vergangen && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-5 py-3 text-sm text-ink-2">
          <span className="inline-flex items-center gap-2">{darfBearbeiten ? <LockOpen {...icon} /> : <Lock {...icon} />}Vergangene Saison{darfBearbeiten ? ", Bearbeiten freigeschaltet" : ", nur Ansicht"}</span>
          <Link href={darfBearbeiten ? basis : `${basis}&bearbeiten=1`} className="btn h-8">{darfBearbeiten ? "Sperren" : "Bearbeiten"}</Link>
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-5">
        <section className="card lg:col-span-3">
          <header className="flex h-14 items-center justify-between border-b border-line px-5">
            <h2 className="font-medium">Kader</h2>
            <span className="figure text-sm text-ink-2">{aktiveAnzahl} Spieler</span>
          </header>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="border-b border-line"><tr>
                <th className="th">Name</th><th className="th">Geburtsdatum</th><th className="th">Verein</th><th className="th">Position</th><th className="th">Status</th><th className="th"><span className="sr-only">Entfernen</span></th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {kader.map((k) => {
                  const s = k.spieler;
                  const hinweis = altersHinweis(jugend, s.geburtsdatum.getUTCFullYear(), s.geschlecht, saison.startjahr);
                  return (
                    <tr key={k.id} className="transition-colors duration-150 hover:bg-canvas">
                      <td className="td">
                        <Link href={`/spieler/${s.id}`} className={`font-medium hover:underline ${k.status === "abgang" ? "text-ink-3 line-through" : ""}`}>{s.nachname}, {s.vorname}</Link>
                        {s.geschlecht === "w" && <span className="ml-2 text-xs text-ink-3">w</span>}
                        {hinweis && <span className="ml-2 inline-flex items-center gap-1 text-xs text-warn"><TriangleAlert className="size-3.5" strokeWidth={1.5} />{hinweis}</span>}
                      </td>
                      <td className="td figure text-ink-2">{datum(s.geburtsdatum)} <span className="text-ink-3">· {alter(s.geburtsdatum)}</span></td>
                      <td className="td"><VereinPunkt farbe={s.verein.farbe} kuerzel={s.verein.kuerzel} name={s.verein.name} /></td>
                      <td className="td text-ink-2">{s.position ?? "–"}</td>
                      <td className="td py-0"><StatusSelect kaderplatzId={k.id} status={k.status} disabled={!darfBearbeiten} name={`${s.vorname} ${s.nachname}`} /></td>
                      <td className="td w-12 py-0 text-right">
                        {darfBearbeiten && (
                          <form action={ausKader}>
                            <input type="hidden" name="kaderplatzId" value={k.id} />
                            <button className="inline-flex size-8 items-center justify-center rounded-md text-ink-3 transition-colors duration-150 hover:bg-raised hover:text-danger" title="Aus dem Kader nehmen" aria-label={`${s.vorname} ${s.nachname} aus dem Kader nehmen`}><X {...icon} /></button>
                          </form>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {!kader.length && <tr><td colSpan={6} className="td h-24 text-center text-ink-3">Noch keine Spieler im Kader</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card lg:col-span-2">
          <header className="flex h-14 items-center justify-between border-b border-line px-5">
            <h2 className="font-medium">Verfügbar <span className="figure ml-1 text-sm font-normal text-ink-3">{kandidaten.length}</span></h2>
            <Link href={p.alle ? basis : `${basis}&alle=1`} className="text-sm text-accent hover:underline">
              {p.alle ? "Nur passende Jahrgänge" : "Alle Jahrgänge"}
            </Link>
          </header>
          <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto">
            {kandidaten.map((s) => {
              const hinweis = altersHinweis(jugend, s.geburtsdatum.getUTCFullYear(), s.geschlecht, saison.startjahr);
              return (
                <li key={s.id} className="flex h-11 items-center justify-between gap-3 px-5 text-sm">
                  <span className="flex min-w-0 items-center gap-3">
                    <VereinPunkt farbe={s.verein.farbe} kuerzel={s.verein.kuerzel} name={s.verein.name} mitText={false} />
                    <span className="truncate">{s.nachname}, {s.vorname}</span>
                    <span className="figure shrink-0 text-xs text-ink-3">{s.geburtsdatum.getUTCFullYear()}</span>
                    {hinweis && <span className="shrink-0 text-xs text-warn" title={hinweis}>{hinweis.startsWith("hoch") ? "jünger" : "älter"}</span>}
                  </span>
                  {darfBearbeiten && (
                    <form action={zumKader} className="shrink-0">
                      <input type="hidden" name="saisonId" value={saison.id} />
                      <input type="hidden" name="spielerId" value={s.id} />
                      <input type="hidden" name="jugend" value={jugend} />
                      <button className="btn h-8 px-3" aria-label={`${s.vorname} ${s.nachname} zum Kader`}><Plus className="size-3.5" strokeWidth={1.5} />Kader</button>
                    </form>
                  )}
                </li>
              );
            })}
            {!kandidaten.length && <li className="px-5 py-8 text-center text-sm text-ink-3">Keine freien Spieler</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
