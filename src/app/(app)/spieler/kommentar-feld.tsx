"use client";
import { useState, useTransition } from "react";
import { speichereKommentar } from "./actions";

export function KommentarFeld({ spielerId, kommentar, breit }: { spielerId: number; kommentar: string | null; breit?: boolean }) {
  const [wert, setWert] = useState(kommentar ?? "");
  const [gespeichert, setGespeichert] = useState(kommentar ?? "");
  const [pending, start] = useTransition();
  const speichern = () => {
    if (wert === gespeichert) return;
    start(async () => {
      await speichereKommentar(spielerId, wert);
      setGespeichert(wert);
    });
  };
  return (
    <input
      value={wert}
      onChange={(e) => setWert(e.target.value)}
      onBlur={speichern}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setWert(gespeichert); }}
      placeholder="–"
      aria-label="Kommentar"
      title={wert}
      className={`${breit ? "w-full py-1.5" : "w-48"} rounded border border-transparent bg-transparent px-1.5 py-0.5 text-sm hover:border-slate-300 focus:border-green-700 focus:bg-white focus:outline-none ${pending ? "opacity-50" : ""} ${wert !== gespeichert ? "border-amber-400" : ""}`}
    />
  );
}
