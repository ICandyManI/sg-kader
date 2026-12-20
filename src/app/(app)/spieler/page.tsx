import Link from "next/link";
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
  const session = await requireSession();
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Spieler <span className="text-base font-normal text-slate-500">({zeilen.length})</span></h1>
        <Link href="/spieler/neu" className="btn-primary">+ Spieler anlegen ({session.kuerzel})</Link>
      </div>

      <form className="grid grid-cols-2 gap-2 rounded-lg bg-white p-3 shadow-sm md:grid-cols-7">
        <input name="q" defaultValue={p.q} placeholder="Name oder Passnr. …" className="input col-span-2" />
        <select name="verein" defaultValue={p.verein ?? ""} className="input">
          <option value="">Alle Vereine</option>
          {vereine.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
        <select name="jahrgang" defaultValue={p.jahrgang ?? ""} className="input">
          <option value="">Alle Jahrgänge</option>
          {jahrgaenge.map((j) => <option key={j} value={j}>{j}</option>)}
        </select>
        <select name="saison" defaultValue={String(saison.startjahr)} className="input">
          {saisons.map((s) => <option key={s.id} value={s.startjahr}>Saison {s.bezeichnung}</option>)}
        </select>
        <select name="jugend" defaultValue={p.jugend ?? ""} className="input">
          <option value="">Alle Jugenden</option>
          {JUGENDEN.map((j) => <option key={j} value={j}>{j}-Jugend</option>)}
          <option value="-">Nicht eingeplant</option>
        </select>
        <div className="flex items-center gap-2">
          <button className="btn-primary flex-1">Filtern</button>
          <Link href="/spieler" className="btn">×</Link>
        </div>
        <label className="col-span-2 flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" name="inaktiv" value="1" defaultChecked={!!p.inaktiv} /> Inaktive anzeigen
        </label>
        {p.sort && <input type="hidden" name="sort" value={p.sort} />}
        {p.dir && <input type="hidden" name="dir" value={p.dir} />}
      </form>

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {SPALTEN.map((sp) => (
                <th key={sp.key} className="th" aria-sort={sp.key === sortSpalte ? (richtung === 1 ? "ascending" : "descending") : undefined}>
                  <Link href={sortLink(sp.key)} className="inline-flex items-center gap-1 hover:text-slate-900">
                    {sp.label}{sp.key === "jugend" ? ` ${saison.bezeichnung}` : ""}
                    <span className={sp.key === sortSpalte ? "text-green-700" : "text-slate-300"}>
                      {sp.key === sortSpalte ? (richtung === 1 ? "▲" : "▼") : "↕"}
                    </span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {zeilen.map(({ s, jahrgang, kader, vorschlag }) => (
              <KlickZeile key={s.id} href={`/spieler/${s.id}`} className={`hover:bg-slate-50 ${s.aktiv ? "" : "opacity-50"}`}>
                <td className="td">
                  <Link href={`/spieler/${s.id}`} className="font-medium text-green-800 hover:underline">{s.nachname}, {s.vorname}</Link>
                  {s.geschlecht === "w" && <span className="ml-1 rounded bg-pink-100 px-1 text-xs text-pink-700">w</span>}
                </td>
                <td className="td">{datum(s.geburtsdatum)}</td>
                <td className="td">{alter(s.geburtsdatum)}</td>
                <td className="td">{jahrgang}</td>
                <td className="td font-mono text-xs">{s.passnummer ?? "–"}</td>
                <td className="td">
                  <span className="inline-block rounded px-2 py-0.5 text-xs font-medium text-white" style={{ background: s.verein.farbe }}>{s.verein.kuerzel}</span>
                </td>
                <td className="td">{s.position ?? "–"}</td>
                <td className="td">{s.handynr ? <a href={`tel:${s.handynr}`} className="hover:underline">{s.handynr}</a> : "–"}</td>
                <td className="td">
                  {kader ? (
                    <span className="font-semibold">{kader.jugend}-Jugend{kader.jugend !== vorschlag && <span title="Außerhalb der Altersklasse" className="ml-1 text-amber-600">⚠</span>}</span>
                  ) : (
                    <span className="text-slate-400">{vorschlag ? `(${vorschlag})` : "zu alt"}</span>
                  )}
                </td>
                <td className="td py-1"><KommentarFeld key={`${s.id}-${s.kommentar ?? ""}`} spielerId={s.id} kommentar={s.kommentar} /></td>
              </KlickZeile>
            ))}
            {!zeilen.length && <tr><td colSpan={10} className="td py-8 text-center text-slate-500">Keine Spieler gefunden.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">Jugend in Klammern = Vorschlag nach Jahrgang, noch nicht eingeplant.</p>
    </div>
  );
}
