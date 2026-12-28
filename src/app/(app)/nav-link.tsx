"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const aktiv = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={aktiv ? "page" : undefined}
      className={`inline-flex h-8 items-center rounded-md px-3 text-sm transition-colors duration-150 ${
        aktiv ? "bg-raised font-medium text-ink" : "text-ink-2 hover:bg-raised hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}
