// The experiment change, as rows the screens can print. Shared by the experiment and doctor handoff screens.

import { effectSize, type Effect } from "./effect-size";
import { EXPERIMENT_DAYS, FIXTURE_BASELINE, FIXTURE_BASELINE_DISPLAY } from "./fixtures";
import type { ScoredDay } from "./profile";

export const PROTOCOL_DAYS: readonly string[] = EXPERIMENT_DAYS.slice(1);

export const signed = (value: number, digits: number) => `${value > 0 ? "+" : ""}${value.toFixed(digits)}`;
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

export type EffectRow = { title: string; effect: Effect; change: string };

/** Protocol days (Saturday and Sunday) against the baseline window. HRV is compared in log units, shown in ms. */
export function effectRows(days: ScoredDay[]): EffectRow[] {
  const protocolDays = days.filter((d) => PROTOCOL_DAYS.includes(d.date));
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

/** True when any protocol day in the list is illustrative, not a sync from a band. */
export function effectIsIllustrative(days: ScoredDay[]): boolean {
  return days.some((d) => d.illustrative && PROTOCOL_DAYS.includes(d.date));
}
