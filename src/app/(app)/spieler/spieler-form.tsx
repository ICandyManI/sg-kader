"use client";
import Link from "next/link";
import { useActionState } from "react";
import { speichereSpieler } from "./actions";
import { POSITIONEN } from "@/lib/format";

type Spieler = {
  id: number; vorname: string; nachname: string; geburtsdatum: string; geschlecht: string; passnummer: string | null;
  handynr: string | null; position: string | null; bemerkung: string | null; kommentar: string | null; aktiv: boolean;
};

export function SpielerForm({ spieler, verein }: { spieler?: Spieler; verein: string }) {
  const [status, action, pending] = useActionState(speichereSpieler, undefined);
  const s = spieler;
  return (
    <form action={action} className="grid max-w-2xl grid-cols-1 gap-4 rounded-lg bg-white p-6 shadow-sm sm:grid-cols-2">
      {s && <input type="hidden" name="id" value={s.id} />}
      <Feld label="Vorname *"><input name="vorname" defaultValue={s?.vorname} required className="input" /></Feld>
      <Feld label="Nachname *"><input name="nachname" defaultValue={s?.nachname} required className="input" /></Feld>
      <Feld label="Geburtsdatum *"><input name="geburtsdatum" type="date" defaultValue={s?.geburtsdatum} required className="input" /></Feld>
      <Feld label="Geschlecht">
        <select name="geschlecht" defaultValue={s?.geschlecht ?? "m"} className="input">
          <option value="m">männlich</option><option value="w">weiblich</option><option value="d">divers</option>
        </select>
      </Feld>
      <Feld label="Spielerpassnummer"><input name="passnummer" defaultValue={s?.passnummer ?? ""} placeholder="0000-0000" className="input font-mono" /></Feld>
      <Feld label="Heimatverein"><input value={verein} disabled className="input bg-slate-100" /></Feld>
      <Feld label="Handynummer"><input name="handynr" type="tel" defaultValue={s?.handynr ?? ""} className="input" /></Feld>
      <Feld label="Position">
        <select name="position" defaultValue={s?.position ?? ""} className="input">
          <option value="">–</option>
          {POSITIONEN.map((p) => <option key={p}>{p}</option>)}
        </select>
      </Feld>
      <div className="sm:col-span-2">
        <Feld label="Bemerkung (nur eigener Verein)"><textarea name="bemerkung" defaultValue={s?.bemerkung ?? ""} rows={3} className="input" /></Feld>
      </div>
      <div className="sm:col-span-2">
        <Feld label="Kommentar (alle Vereine)"><textarea name="kommentar" defaultValue={s?.kommentar ?? ""} rows={2} className="input" /></Feld>
      </div>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="aktiv" defaultChecked={s?.aktiv ?? true} /> Aktiv (inaktive Spieler werden ausgeblendet)
      </label>
      {status?.fehler && <p className="text-sm text-red-600 sm:col-span-2">{status.fehler}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button disabled={pending} className="btn-primary">{pending ? "Speichern …" : "Speichern"}</button>
        <Link href="/spieler" className="btn">Abbrechen</Link>
      </div>
    </form>
  );
}

function Feld({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block space-y-1"><span className="text-sm font-medium text-slate-700">{label}</span>{children}</label>;
}
