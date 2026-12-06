// The experiment change, as rows the screens can print. Shared by the experiment and doctor handoff screens.

import { effectRowsFor, type EffectRow } from "./plan-progress";
import { normalOf } from "./plan";
import { CRASH_NIGHTS, EXPERIMENT_DAYS, FIXTURE_BASELINE, FIXTURE_BASELINE_DISPLAY } from "./fixtures";
import type { ScoredDay } from "./profile";
import type { Baseline, MetricId } from "./score";

/** Whose normal the nights are compared with. The default is the presenter series. */
export type EffectBase = {
  baseline: Partial<Record<MetricId, Baseline>>;
  baselineDisplay: { rhr?: number; hrv?: number };
  crashNights: readonly string[];
};
const PRESENTER_BASE: EffectBase = { baseline: FIXTURE_BASELINE, baselineDisplay: FIXTURE_BASELINE_DISPLAY, crashNights: CRASH_NIGHTS };

export const PROTOCOL_DAYS: readonly string[] = EXPERIMENT_DAYS.slice(1);

export { signed, type EffectRow } from "./plan-progress";

/** Protocol days (Saturday and Sunday) against the baseline window. HRV is compared in log units, shown in ms. */
export function effectRows(days: ScoredDay[], base: EffectBase = PRESENTER_BASE): EffectRow[] {
  return rowsFor(days, PROTOCOL_DAYS, base);
}

/** The two hard nights against the same baseline. Real nights, so this reads before the experiment has synced. */
export function crashRows(days: ScoredDay[], base: EffectBase = PRESENTER_BASE): EffectRow[] {
  return base.crashNights.length ? rowsFor(days, base.crashNights, base) : [];
}

function rowsFor(days: ScoredDay[], dates: readonly string[], base: EffectBase): EffectRow[] {
  return effectRowsFor(
    days.filter((d) => dates.includes(d.date)),
    normalOf(base.baseline, base.baselineDisplay),
  );
}
