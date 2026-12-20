import { prisma } from "@/lib/db";
import { aktuellesSaisonStartjahr } from "@/lib/format";

/** Saison aus ?saison=2026, sonst die aktuelle, sonst die letzte. */
export async function waehleSaison(param?: string) {
  const saisons = await prisma.saison.findMany({ orderBy: { startjahr: "asc" } });
  const saison =
    saisons.find((s) => String(s.startjahr) === param) ??
    saisons.find((s) => s.startjahr === aktuellesSaisonStartjahr()) ??
    saisons.at(-1)!;
  return { saisons, saison, vergangen: saison.startjahr < aktuellesSaisonStartjahr() };
}
