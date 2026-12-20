import { requireSession } from "@/lib/session";
import { PasswortForm } from "./passwort-form";

export default async function PasswortSeite() {
  const session = await requireSession();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Passwort ändern – {session.verein}</h1>
      <PasswortForm />
    </div>
  );
}
