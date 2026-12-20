export function datum(d: Date) {
  return d.toLocaleDateString("de-DE", { timeZone: "UTC", day: "2-digit", month: "2-digit", year: "numeric" });
}
export function alter(geb: Date, heute = new Date()) {
  let a = heute.getFullYear() - geb.getUTCFullYear();
  const m = heute.getMonth() - geb.getUTCMonth();
  if (m < 0 || (m === 0 && heute.getDate() < geb.getUTCDate())) a--;
  return a;
}
/** Aktuelle Saison: ab 1. Juli zählt die neue Saison. */
export function aktuellesSaisonStartjahr(heute = new Date()) {
  return heute.getMonth() >= 6 ? heute.getFullYear() : heute.getFullYear() - 1;
}
export const POSITIONEN = ["Tor", "Abwehr", "Mittelfeld", "Sturm"] as const;
