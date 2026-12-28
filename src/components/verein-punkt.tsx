/** Erkennungszeichen eines Vereins: kleiner Farbpunkt, optional mit Kürzel. */
export function VereinPunkt({ farbe, kuerzel, name, mitText = true }: { farbe: string; kuerzel: string; name?: string; mitText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 text-ink-2" title={name}>
      <span className="size-2 shrink-0 rounded-full" style={{ background: farbe }} aria-hidden />
      {mitText && <span className="font-mono text-xs">{kuerzel}</span>}
    </span>
  );
}
