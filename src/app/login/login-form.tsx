"use client";
import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm({ vereine }: { vereine: { login: string; name: string }[] }) {
  const [fehler, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Verein</span>
        <select name="benutzername" required className="input mt-1">
          {vereine.map((v) => (
            <option key={v.login} value={v.login}>{v.name}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Passwort</span>
        <input name="passwort" type="password" required autoComplete="current-password" className="input mt-1" />
      </label>
      {fehler && <p className="text-sm text-red-600">{fehler}</p>}
      <button disabled={pending} className="btn-primary w-full">{pending ? "Anmelden …" : "Anmelden"}</button>
    </form>
  );
}
