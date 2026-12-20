"use client";
import { setzeStatus } from "../actions";
import { STATUS } from "@/lib/jugend";

export function StatusSelect({ kaderplatzId, status, disabled }: { kaderplatzId: number; status: string; disabled?: boolean }) {
  return (
    <form action={setzeStatus}>
      <input type="hidden" name="kaderplatzId" value={kaderplatzId} />
      <select name="status" defaultValue={status} disabled={disabled}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className={`rounded border-0 px-1.5 py-0.5 text-xs ${STATUS.find((s) => s.wert === status)?.farbe ?? ""}`}>
        {STATUS.map((s) => <option key={s.wert} value={s.wert}>{s.label}</option>)}
      </select>
    </form>
  );
}
