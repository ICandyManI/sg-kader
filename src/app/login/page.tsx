export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const benutzer = await prisma.benutzer.findMany({ include: { verein: true }, orderBy: { verein: { name: "asc" } } });
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="flex flex-col justify-between border-r border-line bg-surface px-8 py-10 lg:px-16">
        <span className="text-base font-semibold">SG Kaderplanung</span>
        <div className="mx-auto w-full max-w-sm py-16">
          <h1 className="page-title">Anmelden</h1>
          <p className="mt-2 text-sm text-ink-2">Mit dem Zugang deines Vereins</p>
          <div className="mt-8">
            <LoginForm vereine={benutzer.map((b) => ({ login: b.benutzername, name: b.verein.name }))} />
          </div>
        </div>
        <p className="text-xs text-ink-3">Jugend der Spielgemeinschaft {benutzer.map((b) => b.verein.name.replace(/^(TSV|SV)( 68)? /, "")).join(", ")}</p>
      </section>
      <section className="hidden items-center justify-center bg-canvas lg:flex">
        <img src="/sg-logo.svg" alt="Logo der SG" className="w-[min(420px,60%)]" />
      </section>
    </main>
  );
}
