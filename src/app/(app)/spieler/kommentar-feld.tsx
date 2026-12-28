"use client";
import { useState, useTransition } from "react";
import { speichereKommentar } from "./actions";

export function KommentarFeld({ spielerId, kommentar, breit, name }: { spielerId: number; kommentar: string | null; breit?: boolean; name?: string }) {
  const [wert, setWert] = useState(kommentar ?? "");
  const [gespeichert, setGespeichert] = useState(kommentar ?? "");
  const [fehler, setFehler] = useState(false);
  const [pending, start] = useTransition();
  const speichern = () => {
    if (wert === gespeichert) return;
    start(async () => {
      try {
        await speichereKommentar(spielerId, wert);
        setGespeichert(wert);
        setFehler(false);
      } catch {
        setFehler(true);
      }
    });
  };
  const offen = wert !== gespeichert;
  const hinweis = fehler ? "Nicht gespeichert, bitte erneut versuchen" : offen ? "Noch nicht gespeichert" : wert;
  return (
    <span className="relative block">
      <input
        value={wert}
        onChange={(e) => { setWert(e.target.value); setFehler(false); }}
        onBlur={speichern}
        onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { setWert(gespeichert); setFehler(false); } }}
        placeholder="–"
        aria-label={name ? `Kommentar zu ${name}` : "Kommentar"}
        aria-invalid={fehler || undefined}
        aria-busy={pending || undefined}
        title={hinweis}
        className={`${breit ? "h-9 w-full" : "h-8 w-56"} rounded-md border bg-transparent px-2 text-sm text-ink transition-colors duration-150 placeholder:text-ink-3 hover:border-line-strong focus:border-accent focus:bg-surface focus:outline-none ${pending ? "opacity-50" : ""} ${fehler ? "border-danger" : offen ? "border-warn" : "border-transparent"}`}
      />
      <span role="status" className="sr-only">{fehler ? "Kommentar nicht gespeichert" : ""}</span>
    </span>
  );
}
