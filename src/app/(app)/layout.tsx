import Link from "next/link";
import { KeyRound, LogOut } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { VereinPunkt } from "@/components/verein-punkt";
import { logout } from "../login/actions";
import { NavLink } from "./nav-link";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const verein = await prisma.verein.findUnique({ where: { id: session.vereinId } });
  return (
    <div className="min-h-screen">
      <a href="#inhalt" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow">Zum Inhalt springen</a>
      <header className="sticky top-0 z-10 border-b border-line bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-6 px-6">
          <Link href="/spieler" className="flex items-center gap-3">
            <img src="/sg-logo.svg" alt="" className="h-8 w-auto" />
            <span className="hidden text-base font-semibold sm:inline">SG Kaderplanung</span>
          </Link>
          <nav className="flex gap-1">
            <NavLink href="/spieler">Spieler</NavLink>
            <NavLink href="/jugenden">Jugenden</NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <span className="mr-2 hidden items-center gap-2 text-ink-2 sm:flex">
              {verein && <VereinPunkt farbe={verein.farbe} kuerzel={verein.kuerzel} mitText={false} />}
              {verein?.name ?? session.verein}
            </span>
            <Link href="/passwort" className="btn-ghost" title="Passwort ändern" aria-label="Passwort ändern">
              <KeyRound className="size-4" strokeWidth={1.5} /><span className="hidden md:inline">Passwort</span>
            </Link>
            <form action={logout}>
              <button className="btn-ghost" title="Abmelden" aria-label="Abmelden">
                <LogOut className="size-4" strokeWidth={1.5} /><span className="hidden md:inline">Abmelden</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="inhalt" className="mx-auto max-w-[1600px] px-6 py-8">{children}</main>
    </div>
  );
}
