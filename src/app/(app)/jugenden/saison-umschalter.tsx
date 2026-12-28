import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function SaisonUmschalter({ saisons, aktiv, pfad }: {
  saisons: { startjahr: number; bezeichnung: string }[]; aktiv: number; pfad: string;
}) {
  const i = saisons.findIndex((s) => s.startjahr === aktiv);
  const vor = saisons[i - 1], nach = saisons[i + 1];
  const link = (j: number) => `${pfad}?saison=${j}`;
  const pfeil = "inline-flex size-8 items-center justify-center rounded-md text-ink-2 transition-colors duration-150 hover:bg-raised hover:text-ink";
  const icon = { className: "size-4", strokeWidth: 1.5 } as const;
  return (
    <div className="flex items-center gap-1 rounded-lg border border-line bg-surface p-1">
      {vor ? <Link href={link(vor.startjahr)} className={pfeil} aria-label="Vorherige Saison"><ChevronLeft {...icon} /></Link>
           : <span aria-hidden="true" className={`${pfeil} opacity-30`}><ChevronLeft {...icon} /></span>}
      {saisons.map((s) => (
        <Link key={s.startjahr} href={link(s.startjahr)} aria-current={s.startjahr === aktiv ? "page" : undefined}
          className={`inline-flex h-8 items-center rounded-md px-3 font-mono text-sm tabular-nums transition-colors duration-150 ${
            s.startjahr === aktiv ? "bg-accent text-white" : "text-ink-2 hover:bg-raised hover:text-ink"}`}>
          {s.bezeichnung}
        </Link>
      ))}
      {nach ? <Link href={link(nach.startjahr)} className={pfeil} aria-label="Nächste Saison"><ChevronRight {...icon} /></Link>
            : <span aria-hidden="true" className={`${pfeil} opacity-30`}><ChevronRight {...icon} /></span>}
    </div>
  );
}
