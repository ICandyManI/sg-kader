"use client";
import { useRouter } from "next/navigation";

/** Tabellenzeile, die beim Klick zur Spielerseite führt – außer bei Klicks in Eingabefelder, Links oder Buttons. */
export function KlickZeile({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <tr
      className={`cursor-pointer ${className ?? ""}`}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("input, textarea, select, a, button")) return;
        if (window.getSelection()?.toString()) return;
        router.push(href);
      }}
    >
      {children}
    </tr>
  );
}
