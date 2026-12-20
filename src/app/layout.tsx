import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SG Kaderplanung",
  description: "Kaderplanung der Jugend in der Spielgemeinschaft",
  icons: { icon: "/sg-logo.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
