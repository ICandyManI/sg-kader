import Link from "next/link";

export function SaisonUmschalter({ saisons, aktiv, pfad }: {
  saisons: { startjahr: number; bezeichnung: string }[]; aktiv: number; pfad: string;
}) {
  const i = saisons.findIndex((s) => s.startjahr === aktiv);
  const vor = saisons[i - 1], nach = saisons[i + 1];
  const link = (j: number) => `${pfad}?saison=${j}`;
  return (
    <div className="flex items-center gap-1 rounded-lg bg-white p-1 shadow-sm">
      {vor ? <Link href={link(vor.startjahr)} className="rounded px-2 py-1 hover:bg-slate-100" aria-label="Vorherige Saison">◀</Link>
           : <span className="px-2 py-1 text-slate-300">◀</span>}
      {saisons.map((s) => (
        <Link key={s.startjahr} href={link(s.startjahr)}
          className={`rounded px-3 py-1 text-sm ${s.startjahr === aktiv ? "bg-green-700 font-semibold text-white" : "text-slate-600 hover:bg-slate-100"}`}>
          {s.bezeichnung}
        </Link>
      ))}
      {nach ? <Link href={link(nach.startjahr)} className="rounded px-2 py-1 hover:bg-slate-100" aria-label="Nächste Saison">▶</Link>
            : <span className="px-2 py-1 text-slate-300">▶</span>}
    </div>
  );
}
