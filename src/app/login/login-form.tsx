"use client";
import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm({ vereine }: { vereine: { login: string; name: string }[] }) {
  const [fehler, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-5">
      <label className="block space-y-2">
        <span className="text-sm font-medium">Verein</span>
        <select name="benutzername" required className="input">
          {vereine.map((v) => (
            <option key={v.login} value={v.login}>{v.name}</option>
          ))}
        </select>
      </label>
      <label className="block space-y-2">
        <span className="text-sm font-medium">Passwort</span>
        <input name="passwort" type="password" required autoComplete="current-password" className="input" />
      </label>
      {fehler && <p className="text-sm text-danger">{fehler.replace(/\.$/, "")}</p>}
      <button disabled={pending} className="btn-primary h-10 w-full">{pending ? "Anmelden …" : "Anmelden"}</button>
    </form>
  );
}
