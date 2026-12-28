import Link from "next/link";
import { ChevronDown, ChevronUp, ChevronsUpDown, Plus, TriangleAlert, X } from "lucide-react";
import { VereinPunkt } from "@/components/verein-punkt";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { JUGENDEN, jugendFuerJahrgang } from "@/lib/jugend";
import { aktuellesSaisonStartjahr, alter, datum } from "@/lib/format";
import { KommentarFeld } from "./kommentar-feld";
import { KlickZeile } from "./klick-zeile";

type Params = { q?: string; verein?: string; jahrgang?: string; jugend?: string; saison?: string; inaktiv?: string; sort?: string; dir?: string };

const SPALTEN = [
  { key: "name", label: "Name" },
  { key: "geb", label: "Geb." },
  { key: "alter", label: "Alter" },
  { key: "jg", label: "Jg." },
  { key: "pass", label: "Passnr." },
  { key: "verein", label: "Verein" },
  { key: "position", label: "Position" },
  { key: "handy", label: "Handy" },
  { key: "jugend", label: "Jugend" },
  { key: "kommentar", label: "Kommentar" },
] as const;

export default async function SpielerPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireSession();
  const p = await searchParams;
  const [vereine, saisons] = await Promise.all([
    prisma.verein.findMany({ orderBy: { name: "asc" } }),
    prisma.saison.findMany({ orderBy: { startjahr: "asc" } }),
  ]);
  const saison = saisons.find((s) => String(s.startjahr) === p.saison) ??
    saisons.find((s) => s.startjahr === aktuellesSaisonStartjahr()) ?? saisons.at(-1)!;

  const alle = await prisma.spieler.findMany({
    where: {
      ...(p.inaktiv ? {} : { aktiv: true }),
      ...(p.verein ? { vereinId: Number(p.verein) } : {}),
      ...(p.q ? { OR: [{ nachname: { contains: p.q, mode: "insensitive" } }, { vorname: { contains: p.q, mode: "insensitive" } }, { passnummer: { contains: p.q } }] } : {}),
    },
    include: { verein: true, kaderplaetze: { where: { saisonId: saison.id } } },
  });

  const zeilen = alle
    .map((s) => {
      const jahrgang = s.geburtsdatum.getUTCFullYear();
      return { s, jahrgang, kader: s.kaderplaetze[0], vorschlag: jugendFuerJahrgang(jahrgang, saison.startjahr) };
    })
    .filter((z) => !p.jahrgang || String(z.jahrgang) === p.jahrgang)
    .filter((z) => !p.jugend || (p.jugend === "-" ? !z.kader : z.kader?.jugend === p.jugend));

  const sortSpalte = (SPALTEN.find((sp) => sp.key === p.sort) ?? SPALTEN[0]).key;
  const richtung = p.dir === "desc" ? -1 : 1;
  const wert = (z: (typeof zeilen)[number]): string | number => {
    const s = z.s;
    switch (sortSpalte) {
      case "geb": case "alter": return s.geburtsdatum.getTime() * (sortSpalte === "alter" ? -1 : 1);
      case "jg": return z.jahrgang;
      case "pass": return s.passnummer ?? "\uffff";
      case "verein": return s.verein.name;
      case "position": return s.position ?? "\uffff";
      case "handy": return s.handynr ?? "\uffff";
      case "kommentar": return s.kommentar ?? "\uffff";
      case "jugend": return z.kader ? `0${z.kader.jugend}` : `1${z.vorschlag ?? "Z"}`;
      default: return `${s.nachname} ${s.vorname}`.toLocaleLowerCase("de");
    }
  };
  zeilen.sort((a, b) => {
    const x = wert(a), y = wert(b);
    const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "de");
    return c * richtung || a.s.nachname.localeCompare(b.s.nachname, "de");
  });
  const sortLink = (key: string) => {
    const q = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]);
    q.set("sort", key);
    q.set("dir", key === sortSpalte && richtung === 1 ? "desc" : "asc");
    return `/spieler?${q}`;
  };

  const jahrgaenge = [...new Set(alle.map((s) => s.geburtsdatum.getUTCFullYear()))].sort();

  const iconProps = { className: "size-3.5", strokeWidth: 1.5 } as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Spieler</h1>
          <p className="mt-1 text-sm text-ink-2"><span className="figure">{zeilen.length}</span> Spieler · Saison {saison.bezeichnung}</p>
        </div>
        <Link href="/spieler/neu" className="btn-primary"><Plus className="size-4" strokeWidth={1.5} />Spieler anlegen</Link>
      </div>

      <form className="flex flex-wrap items-center gap-2">
        <input name="q" defaultValue={p.q} placeholder="Suchen" aria-label="Name oder Passnummer" className="input w-56" />
        <select name="verein" aria-label="Verein" defaultValue={p.verein ?? ""} className="input w-auto">
          <option value="">Alle Vereine</option>
          {vereine.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
        <select name="jahrgang" aria-label="Jahrgang" defaultValue={p.jahrgang ?? ""} className="input w-auto">
          <option value="">Alle Jahrgänge</option>
          {jahrgaenge.map((j) => <option key={j} value={j}>{j}</option>)}
        </select>
        <select name="saison" aria-label="Saison" defaultValue={String(saison.startjahr)} className="input w-auto">
          {saisons.map((s) => <option key={s.id} value={s.startjahr}>Saison {s.bezeichnung}</option>)}
        </select>
        <select name="jugend" aria-label="Jugend" defaultValue={p.jugend ?? ""} className="input w-auto">
          <option value="">Alle Jugenden</option>
          {JUGENDEN.map((j) => <option key={j} value={j}>{j}-Jugend</option>)}
          <option value="-">Nicht eingeplant</option>
        </select>
        <label className="flex h-9 items-center gap-2 px-2 text-sm text-ink-2">
          <input type="checkbox" name="inaktiv" value="1" defaultChecked={!!p.inaktiv} className="accent-accent" />Inaktive
        </label>
        {p.sort && <input type="hidden" name="sort" value={p.sort} />}
        {p.dir && <input type="hidden" name="dir" value={p.dir} />}
        <button className="btn">Filtern</button>
        <Link href="/spieler" className="btn-ghost" title="Filter zurücksetzen" aria-label="Filter zurücksetzen"><X className="size-4" strokeWidth={1.5} /></Link>
      </form>

      <div className="card overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b border-line">
            <tr>
              {SPALTEN.map((sp) => {
                const aktiv = sp.key === sortSpalte;
                return (
                  <th key={sp.key} className="th" aria-sort={aktiv ? (richtung === 1 ? "ascending" : "descending") : undefined}>
                    <Link href={sortLink(sp.key)} className={`group inline-flex items-center gap-1 transition-colors duration-150 hover:text-ink ${aktiv ? "text-ink" : ""}`}>
                      {sp.label}{sp.key === "jugend" ? ` ${saison.bezeichnung}` : ""}
                      {aktiv
                        ? (richtung === 1 ? <ChevronUp {...iconProps} /> : <ChevronDown {...iconProps} />)
                        : <ChevronsUpDown {...iconProps} className="size-3.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100" />}
                    </Link>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {zeilen.map(({ s, jahrgang, kader, vorschlag }) => (
              <KlickZeile key={s.id} href={`/spieler/${s.id}`} className={`transition-colors duration-150 hover:bg-canvas ${s.aktiv ? "" : "text-ink-3"}`}>
                <td className="td">
                  <Link href={`/spieler/${s.id}`} className="font-medium hover:underline">{s.nachname}, {s.vorname}</Link>
                  {s.geschlecht === "w" && <span className="ml-2 text-xs text-ink-3">w</span>}
                  {!s.aktiv && <span className="ml-2 text-xs text-ink-3">inaktiv</span>}
                </td>
                <td className="td figure">{datum(s.geburtsdatum)}</td>
                <td className="td figure text-ink-2">{alter(s.geburtsdatum)}</td>
                <td className="td figure text-ink-2">{jahrgang}</td>
                <td className="td figure text-ink-2">{s.passnummer ?? "–"}</td>
                <td className="td"><VereinPunkt farbe={s.verein.farbe} kuerzel={s.verein.kuerzel} name={s.verein.name} /></td>
                <td className="td text-ink-2">{s.position ?? "–"}</td>
                <td className="td figure text-ink-2">{s.handynr ? <a href={`tel:${s.handynr}`} className="hover:underline">{s.handynr}</a> : "–"}</td>
                <td className="td">
                  {kader ? (
                    <span className="inline-flex items-center gap-1 font-medium">
                      {kader.jugend}-Jugend
                      {kader.jugend !== vorschlag && <span title="Außerhalb der Altersklasse"><TriangleAlert className="size-3.5 text-warn" strokeWidth={1.5} /><span className="sr-only">außerhalb der Altersklasse</span></span>}
                    </span>
                  ) : (
                    <span className="text-ink-3" title="Vorschlag nach Jahrgang">{vorschlag ? `${vorschlag}-Jugend?` : "zu alt"}</span>
                  )}
                </td>
                <td className="td py-1"><KommentarFeld key={`${s.id}-${s.kommentar ?? ""}`} spielerId={s.id} kommentar={s.kommentar} name={`${s.vorname} ${s.nachname}`} /></td>
              </KlickZeile>
            ))}
            {!zeilen.length && <tr><td colSpan={10} className="td h-24 text-center text-ink-3">Keine Spieler gefunden</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-ink-3">Jugend mit Fragezeichen: Vorschlag nach Jahrgang, noch nicht eingeplant</p>
    </div>
  );
}
