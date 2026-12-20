import { requireSession } from "@/lib/session";
import { SpielerForm } from "../spieler-form";

export default async function NeuerSpieler() {
  const session = await requireSession();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Spieler anlegen</h1>
      <SpielerForm verein={session.verein} />
    </div>
  );
}
