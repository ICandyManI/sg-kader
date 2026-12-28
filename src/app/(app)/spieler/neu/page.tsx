import { requireSession } from "@/lib/session";
import { SpielerForm } from "../spieler-form";

export default async function NeuerSpieler() {
  const session = await requireSession();
  return (
    <div className="space-y-6">
      <h1 className="page-title">Spieler anlegen</h1>
      <SpielerForm verein={session.verein} />
    </div>
  );
}
