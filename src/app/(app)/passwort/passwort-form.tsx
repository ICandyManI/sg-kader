"use client";
import { useActionState } from "react";
import { aenderePasswort } from "./actions";

export function PasswortForm() {
  const [status, action, pending] = useActionState(aenderePasswort, undefined);
  if (status?.ok) return <p className="rounded-md bg-green-50 p-4 text-sm text-green-800">Das Passwort wurde geändert.</p>;
  return (
    <form action={action} className="max-w-sm space-y-4 rounded-lg bg-white p-6 shadow-sm">
      <label className="block space-y-1"><span className="text-sm font-medium text-slate-700">Aktuelles Passwort</span>
        <input name="alt" type="password" required autoComplete="current-password" className="input" /></label>
      <label className="block space-y-1"><span className="text-sm font-medium text-slate-700">Neues Passwort (mind. 10 Zeichen)</span>
        <input name="neu" type="password" required minLength={10} autoComplete="new-password" className="input" /></label>
      <label className="block space-y-1"><span className="text-sm font-medium text-slate-700">Neues Passwort wiederholen</span>
        <input name="wdh" type="password" required minLength={10} autoComplete="new-password" className="input" /></label>
      {status?.fehler && <p className="text-sm text-red-600">{status.fehler}</p>}
      <button disabled={pending} className="btn-primary">{pending ? "Speichern …" : "Passwort ändern"}</button>
    </form>
  );
}
