"use client";
import { setzeStatus } from "../actions";
import { STATUS } from "@/lib/jugend";

export function StatusSelect({ kaderplatzId, status, disabled, name }: { kaderplatzId: number; status: string; disabled?: boolean; name?: string }) {
  return (
    <form action={setzeStatus}>
      <input type="hidden" name="kaderplatzId" value={kaderplatzId} />
      <select name="status" defaultValue={status} disabled={disabled} aria-label={name ? `Status von ${name}` : "Status"}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className={`h-8 rounded-md border border-transparent bg-transparent px-2 text-sm transition-colors duration-150 hover:border-line-strong focus:border-accent focus:outline-none disabled:hover:border-transparent ${STATUS.find((s) => s.wert === status)?.farbe ?? ""}`}>
        {STATUS.map((s) => <option key={s.wert} value={s.wert}>{s.label}</option>)}
      </select>
    </form>
  );
}
