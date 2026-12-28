import { requireSession } from "@/lib/session";
import { PasswortForm } from "./passwort-form";

export default async function PasswortSeite() {
  const session = await requireSession();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Passwort ändern</h1>
        <p className="mt-1 text-sm text-ink-2">Zugang {session.verein}</p>
      </div>
      <PasswortForm />
    </div>
  );
}
