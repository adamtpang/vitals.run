// The experiment change, as rows the screens can print. Shared by the experiment and doctor handoff screens.

import { effectSize, type Effect } from "./effect-size";
import { CRASH_NIGHTS, EXPERIMENT_DAYS, FIXTURE_BASELINE, FIXTURE_BASELINE_DISPLAY } from "./fixtures";
import type { ScoredDay } from "./profile";

export const PROTOCOL_DAYS: readonly string[] = EXPERIMENT_DAYS.slice(1);

export const signed = (value: number, digits: number) => `${value > 0 ? "+" : ""}${value.toFixed(digits)}`;
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

export type EffectRow = { title: string; effect: Effect; change: string };

/** Protocol days (Saturday and Sunday) against the baseline window. HRV is compared in log units, shown in ms. */
export function effectRows(days: ScoredDay[]): EffectRow[] {
  return rowsFor(days, PROTOCOL_DAYS);
}

/** The two hard nights against the same baseline. Real nights, so this reads before the experiment has synced. */
export function crashRows(days: ScoredDay[]): EffectRow[] {
  return rowsFor(days, CRASH_NIGHTS);
}

function rowsFor(days: ScoredDay[], dates: readonly string[]): EffectRow[] {
  const protocolDays = days.filter((d) => dates.includes(d.date));
  const rows: EffectRow[] = [];
  const rhr = protocolDays.map((d) => d.rhr).filter((v): v is number => v !== undefined);
  const hrv = protocolDays.map((d) => d.hrv).filter((v): v is number => v !== undefined);
  const rhrBase = FIXTURE_BASELINE.rhr;
  const hrvBase = FIXTURE_BASELINE.hrv;
  const rhrEffect = rhrBase ? effectSize(rhr, { center: rhrBase.b, spread: rhrBase.s }) : null;
  const hrvEffect = hrvBase ? effectSize(hrv.map(Math.log), { center: hrvBase.b, spread: hrvBase.s }) : null;
  if (rhrEffect) rows.push({ title: "Resting heart rate", effect: rhrEffect, change: `${signed(rhrEffect.change, 1)} bpm` });
  if (hrvEffect) rows.push({ title: "HRV (RMSSD)", effect: hrvEffect, change: `${signed(mean(hrv) - FIXTURE_BASELINE_DISPLAY.hrv, 0)} ms` });
  return rows;
}
