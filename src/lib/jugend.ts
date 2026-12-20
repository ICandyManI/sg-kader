export const JUGENDEN = ["A", "B", "C", "D", "E", "F", "G"] as const;
export type Jugend = (typeof JUGENDEN)[number];

/** Altersklasse (U-Zahl) eines Jahrgangs in einer Saison, Stichtag 1. Januar. */
export function altersklasse(geburtsjahr: number, saisonStartjahr: number) {
  return saisonStartjahr + 1 - geburtsjahr;
}

/** Vorgeschlagene Jugend nach Jahrgang; null wenn zu alt für die Jugend. */
export function jugendFuerJahrgang(geburtsjahr: number, saisonStartjahr: number): Jugend | null {
  const u = altersklasse(geburtsjahr, saisonStartjahr);
  if (u > 19) return null;
  if (u <= 7) return "G";
  return JUGENDEN[Math.floor((19 - u) / 2)];
}

/** Die zwei Jahrgänge einer Jugend in einer Saison (G: jüngster Pflichtjahrgang und jünger). */
export function jahrgaengeFuerJugend(jugend: Jugend, saisonStartjahr: number): [number, number] {
  const i = JUGENDEN.indexOf(jugend);
  const aeltester = saisonStartjahr + 1 - (19 - 2 * i);
  return [aeltester, aeltester + 1];
}

export function saisonBezeichnung(startjahr: number) {
  return `${startjahr}/${String(startjahr + 1).slice(2)}`;
}

export const STATUS = [
  { wert: "fest", label: "Fest", farbe: "bg-green-100 text-green-800" },
  { wert: "fraglich", label: "Fraglich", farbe: "bg-amber-100 text-amber-800" },
  { wert: "probetraining", label: "Probetraining", farbe: "bg-sky-100 text-sky-800" },
  { wert: "abgang", label: "Abgang", farbe: "bg-slate-200 text-slate-600 line-through" },
] as const;

/**
 * Hinweis, wenn ein Spieler nicht in der Jugend seines Jahrgangs geplant ist.
 * Mädchen dürfen eine Jugend jünger spielen – das gilt als ok.
 */
export function altersHinweis(jugend: string, geburtsjahr: number, geschlecht: string, saisonStartjahr: number) {
  const soll = jugendFuerJahrgang(geburtsjahr, saisonStartjahr);
  if (soll === jugend) return null;
  if (!soll) return "zu alt für die Jugend";
  const diff = JUGENDEN.indexOf(jugend as Jugend) - JUGENDEN.indexOf(soll);
  if (diff < 0) return `hochgemeldet (eigentlich ${soll})`;
  if (diff === 1 && geschlecht === "w") return null;
  return `zu alt (eigentlich ${soll})`;
}
