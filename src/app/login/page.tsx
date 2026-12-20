export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const benutzer = await prisma.benutzer.findMany({ include: { verein: true }, orderBy: { verein: { name: "asc" } } });
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow">
        <img src="/sg-logo.svg" alt="SG Logo" className="mx-auto mb-4 h-28 w-auto" />
        <h1 className="mb-6 text-center text-xl font-semibold">SG Kaderplanung</h1>
        <LoginForm vereine={benutzer.map((b) => ({ login: b.benutzername, name: b.verein.name }))} />
      </div>
    </main>
  );
}
