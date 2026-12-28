"use client";
import { useActionState } from "react";
import { aenderePasswort } from "./actions";

export function PasswortForm() {
  const [status, action, pending] = useActionState(aenderePasswort, undefined);
  if (status?.ok) return <p className="card max-w-sm p-6 text-sm">Das Passwort ist geändert</p>;
  return (
    <form action={action} className="card max-w-sm space-y-5 p-6">
      <label className="block space-y-2"><span className="text-sm font-medium">Aktuelles Passwort</span>
        <input name="alt" type="password" required autoComplete="current-password" className="input" /></label>
      <label className="block space-y-2"><span className="text-sm font-medium">Neues Passwort, mindestens 10 Zeichen</span>
        <input name="neu" type="password" required minLength={10} autoComplete="new-password" className="input" /></label>
      <label className="block space-y-2"><span className="text-sm font-medium">Neues Passwort wiederholen</span>
        <input name="wdh" type="password" required minLength={10} autoComplete="new-password" className="input" /></label>
      {status?.fehler && <p className="text-sm text-danger">{status.fehler.replace(/\.$/, "")}</p>}
      <button disabled={pending} className="btn-primary">{pending ? "Speichern …" : "Passwort ändern"}</button>
    </form>
  );
}
