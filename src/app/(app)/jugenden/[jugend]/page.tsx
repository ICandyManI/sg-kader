import Link from "next/link";
import { notFound } from "next/navigation";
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href={`/jugenden?saison=${saison.startjahr}`} className="text-sm text-green-800 hover:underline">← Alle Jugenden</Link>
          <h1 className="text-2xl font-semibold">{jugend}-Jugend <span className="text-base font-normal text-slate-500">Saison {saison.bezeichnung} · Jg. {jg1}/{jg2}{jugend === "G" ? " u. jünger" : ""}</span></h1>
        </div>
        <SaisonUmschalter saisons={saisons} aktiv={saison.startjahr} pfad={`/jugenden/${jugend}`} />
      </div>

      <nav className="flex flex-wrap gap-1">
        {JUGENDEN.map((x) => (
          <Link key={x} href={`/jugenden/${x}?saison=${saison.startjahr}`}
            className={`rounded px-3 py-1 text-sm ${x === jugend ? "bg-green-700 text-white" : "bg-white shadow-sm hover:bg-slate-100"}`}>{x}</Link>
        ))}
      </nav>

      {vergangen && (
        <p className="flex items-center gap-3 rounded-md bg-slate-200 px-3 py-2 text-sm text-slate-700">
          Vergangene Saison{darfBearbeiten ? " – Bearbeitung freigeschaltet." : " – nur Ansicht."}
          <Link href={darfBearbeiten ? basis : `${basis}&bearbeiten=1`} className="btn py-0.5">{darfBearbeiten ? "Sperren" : "Bearbeiten"}</Link>
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="rounded-lg bg-white shadow-sm lg:col-span-3">
          <header className="border-b px-4 py-3 font-semibold">Kader ({aktiveAnzahl})</header>
          <table className="min-w-full">
            <thead className="bg-slate-50"><tr>
              <th className="th">Name</th><th className="th">Geb.</th><th className="th">Verein</th><th className="th">Pos.</th><th className="th">Status</th><th className="th"></th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {kader.map((k) => {
                const s = k.spieler;
                const hinweis = altersHinweis(jugend, s.geburtsdatum.getUTCFullYear(), s.geschlecht, saison.startjahr);
                return (
                  <tr key={k.id}>
                    <td className="td">
                      <Link href={`/spieler/${s.id}`} className="font-medium hover:underline">{s.nachname}, {s.vorname}</Link>
                      {s.geschlecht === "w" && <span className="ml-1 rounded bg-pink-100 px-1 text-xs text-pink-700">w</span>}
                      {hinweis && <span className="ml-1 text-xs text-orange-700">⚠ {hinweis}</span>}
                    </td>
                    <td className="td">{datum(s.geburtsdatum)} <span className="text-slate-400">({alter(s.geburtsdatum)})</span></td>
                    <td className="td"><span className="rounded px-2 py-0.5 text-xs text-white" style={{ background: s.verein.farbe }}>{s.verein.kuerzel}</span></td>
                    <td className="td">{s.position ?? "–"}</td>
                    <td className="td"><StatusSelect kaderplatzId={k.id} status={k.status} disabled={!darfBearbeiten} /></td>
                    <td className="td text-right">
                      {darfBearbeiten && (
                        <form action={ausKader}>
                          <input type="hidden" name="kaderplatzId" value={k.id} />
                          <button className="rounded px-2 text-slate-400 hover:bg-red-50 hover:text-red-600" title="Aus Kader entfernen">✕</button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!kader.length && <tr><td colSpan={6} className="td py-8 text-center text-slate-400">Noch keine Spieler im Kader.</td></tr>}
            </tbody>
          </table>
        </section>

        <section className="rounded-lg bg-white shadow-sm lg:col-span-2">
          <header className="flex items-center justify-between border-b px-4 py-3">
            <span className="font-semibold">Verfügbar ({kandidaten.length})</span>
            <Link href={p.alle ? basis : `${basis}&alle=1`} className="text-sm text-green-800 hover:underline">
              {p.alle ? "Nur passende Jahrgänge" : "Alle Jahrgänge zeigen"}
            </Link>
          </header>
          <ul className="max-h-[70vh] divide-y overflow-y-auto">
            {kandidaten.map((s) => {
              const hinweis = altersHinweis(jugend, s.geburtsdatum.getUTCFullYear(), s.geschlecht, saison.startjahr);
              return (
                <li key={s.id} className="flex items-center justify-between gap-2 px-4 py-1.5 text-sm">
                  <span>
                    {s.nachname}, {s.vorname}
                    <span className="ml-1 text-xs text-slate-400">{s.geburtsdatum.getUTCFullYear()} · {s.verein.kuerzel}</span>
                    {hinweis && <span className="ml-1 text-xs text-orange-700">⚠ {hinweis}</span>}
                  </span>
                  {darfBearbeiten && (
                    <form action={zumKader}>
                      <input type="hidden" name="saisonId" value={saison.id} />
                      <input type="hidden" name="spielerId" value={s.id} />
                      <input type="hidden" name="jugend" value={jugend} />
                      <button className="rounded bg-green-700 px-2 py-0.5 text-xs text-white hover:bg-green-800">+ Kader</button>
                    </form>
                  )}
                </li>
              );
            })}
            {!kandidaten.length && <li className="px-4 py-6 text-center text-sm text-slate-400">Keine freien Spieler.</li>}
          </ul>
          <p className="border-t px-4 py-2 text-xs text-slate-500">Ein Spieler kann pro Saison nur in einer Jugend stehen. Bereits eingeplante Spieler erscheinen hier nicht.</p>
        </section>
      </div>
    </div>
  );
}
