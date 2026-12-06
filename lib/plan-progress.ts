// Progress on the game plan. Pure and small, so the browser can run it on check-ins it holds itself.
// Nothing here knows a calendar date in advance: the plan starts the day the first item is ticked.

import { effectSize, type Effect } from "./effect-size";

/** date -> item id -> done. */
export type DoneMap = Record<string, Record<string, boolean>>;

export type NightPoint = { date: string; rhr?: number; hrv?: number };

/** A person's own normal. HRV is centred in log units, and hrvDisplay is the same centre in ms. */
export type Normal = {
  rhr?: { center: number; spread: number };
  hrv?: { center: number; spread: number };
  hrvDisplay?: number;
};

export type EffectRow = { title: string; effect: Effect; change: string };

export const signed = (value: number, digits: number) => `${value > 0 ? "+" : ""}${value.toFixed(digits)}`;
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

/** The calendar day where the person is, as YYYY-MM-DD. */
export function localDay(now: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** The `count` days ending on `today`, oldest first. */
export function lastDays(today: string, count = 7): string[] {
  const end = Date.parse(`${today}T12:00:00Z`);
  return Array.from({ length: count }, (_, i) => new Date(end - (count - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}

/** The first day with any item ticked. Null until something is ticked. */
export function planStart(done: DoneMap): string | null {
  const days = Object.keys(done)
    .filter((date) => Object.values(done[date] ?? {}).some(Boolean))
    .sort();
  return days[0] ?? null;
}

/** Share of the day's items done, 0 to 1. */
export function dayShare(itemIds: readonly string[], day: Record<string, boolean> | undefined): number {
  if (itemIds.length === 0) return 0;
  return itemIds.filter((id) => day?.[id]).length / itemIds.length;
}

/** Nights that came after the start day. A day's habits show up in the night that follows it. */
export function nightsSince<T extends { date: string }>(nights: readonly T[], start: string): T[] {
  return nights.filter((night) => night.date > start);
}

/** The given nights against a normal. Empty until two of them have a value. HRV is compared in log units, shown in ms. */
export function effectRowsFor(nights: readonly NightPoint[], normal: Normal): EffectRow[] {
  const rows: EffectRow[] = [];
  const rhr = nights.map((d) => d.rhr).filter((v): v is number => v !== undefined);
  const hrv = nights.map((d) => d.hrv).filter((v): v is number => v !== undefined);
  const rhrEffect = normal.rhr ? effectSize(rhr, normal.rhr) : null;
  const hrvEffect = normal.hrv ? effectSize(hrv.map(Math.log), normal.hrv) : null;
  if (rhrEffect) rows.push({ title: "Resting heart rate", effect: rhrEffect, change: `${signed(rhrEffect.change, 1)} bpm` });
  if (hrvEffect && normal.hrv) rows.push({ title: "HRV (RMSSD)", effect: hrvEffect, change: `${signed(mean(hrv) - (normal.hrvDisplay ?? Math.exp(normal.hrv.center)), 0)} ms` });
  return rows;
}
