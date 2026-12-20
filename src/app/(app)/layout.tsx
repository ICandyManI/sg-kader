import Link from "next/link";
import { requireSession } from "@/lib/session";
import { logout } from "../login/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-2">
          <Link href="/spieler" className="flex items-center gap-2">
            <img src="/sg-logo.svg" alt="SG Logo" className="h-10 w-auto" />
            <span className="font-semibold">SG Kaderplanung</span>
          </Link>
          <nav className="flex gap-1 text-sm">
            <Link href="/spieler" className="rounded px-3 py-1.5 hover:bg-slate-100">Spieler</Link>
            <Link href="/jugenden" className="rounded px-3 py-1.5 hover:bg-slate-100">Jugenden</Link>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-slate-500">Angemeldet: <b className="text-slate-800">{session.verein}</b></span>
            <Link href="/passwort" className="text-slate-500 hover:text-slate-800 hover:underline">Passwort ändern</Link>
            <form action={logout}><button className="btn py-1">Abmelden</button></form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4">{children}</main>
    </div>
  );
}
