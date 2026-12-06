// Fixture data. No network. The band series is real, so screens built on it say "Real data, one band".
// The room is sample bands and is labeled as a sample wherever it is drawn.
//
// 1. The presenter series is real: the builder's own daily aggregates as printed in
//    docs/context/platform-data.md. It carries no name and no email.
// 2. Dec 5 and Dec 6 have no row yet. They are listed as pending days and drawn as faint markers
//    with no value. A real morning replaces a pending day. Nothing here is projected or made up.
// 3. The fixture baseline uses the real medians of the nights before Dec 3 as its centers.
//    Three prior nights are too few for a stable spread, so the spreads below are sample
//    values. With them, the real engine in lib/score.ts scores the Dec 3 morning as
//    Heart Score 28, which is Heart Strain 72. Live mode computes its own spread.
// 4. The room is 20 anonymous sample bands. 16 of them have a lower strain than 72.

import type { Baseline, MetricId } from "./score";

export type DayRow = {
  date: string; // YYYY-MM-DD, America/Chicago calendar day
  recovery?: number;
  sleepScore?: number;
  activity?: number;
  steps?: number;
  calories?: number;
  hrv?: number; // RMSSD, ms
  rhr?: number; // bpm
  resp?: number; // breaths per minute
  sleepMinutes?: number; // live rows only
  /** A calendar day with no sync yet. It carries no values. */
  pending?: boolean;
};

export const PRESENTER_SERIES: DayRow[] = [
  { date: "2026-11-29", activity: 7, steps: 1238, calories: 36 },
  { date: "2026-11-30", recovery: 60, sleepScore: 100, activity: 16, steps: 2441, calories: 70, hrv: 45, rhr: 66, resp: 13.6 },
  { date: "2026-12-01", recovery: 70, sleepScore: 92, activity: 8, steps: 1215, calories: 39, hrv: 50, rhr: 61, resp: 13.7 },
  { date: "2026-12-02", recovery: 50, sleepScore: 99, activity: 57, steps: 10798, calories: 295, hrv: 29, rhr: 64, resp: 14.7 },
  { date: "2026-12-03", recovery: 28, sleepScore: 74, activity: 20, steps: 4055, calories: 112, hrv: 25, rhr: 71, resp: 15.3 },
  { date: "2026-12-04", recovery: 70, sleepScore: 95, activity: 12, steps: 1474, calories: 45, hrv: 30, rhr: 62, resp: 13.4 },
];

// The experiment days that have not synced. Move a day into PRESENTER_SERIES when its real morning arrives.
export const PENDING_DAYS: DayRow[] = [
  { date: "2026-12-05", pending: true },
  { date: "2026-12-06", pending: true },
];

/** Shown on every screen built from the real band series. */
export const REAL_DATA_CHIP = "Real data, one band";

/** Official beat-to-beat intervals in the builder's own raw export, Nov 29 to Dec 4. docs/context/platform-data.md. */
export const REAL_BEAT_INTERVALS = 110284;

/** The morning the fixture score home opens on: the Dec 3 crash, the worst night in the series. */
export const SCRIPTED_MORNING = "2026-12-03";

/** The three days of the experiment. Friday is the baseline. */
export const EXPERIMENT_DAYS = ["2026-12-04", "2026-12-05", "2026-12-06"] as const;
export const CRASH_DAYS = ["2026-12-01", "2026-12-02", "2026-12-03"] as const;
/** The two hard nights, used for the measured crash on the experiment screen. */
export const CRASH_NIGHTS = ["2026-12-02", "2026-12-03"] as const;

// Centers: medians of the real nights before Dec 3 (HRV is in log units). Spreads: sample values.
export const FIXTURE_BASELINE: Partial<Record<MetricId, Baseline>> = {
  rhr: { b: 64, s: 5 },
  hrv: { b: Math.log(45), s: 0.31 },
  resp: { b: 13.7, s: 1.35 },
  steps: { b: 1839.5, s: 1500 },
};

/** Baseline values in display units, for the chart's baseline marks. */
export const FIXTURE_BASELINE_DISPLAY = { rhr: 64, hrv: 45 };

/** series is the band's last scored nights of Heart Strain, oldest first. The sample room has none. */
export type RoomBand = { label: string; heartStrain: number; topLever: MetricId; series?: number[] };

// Stable order. Labels are band numbers, never names.
export const ROOM_BANDS: RoomBand[] = [
  { label: "Band 1", heartStrain: 12, topLever: "steps" },
  { label: "Band 2", heartStrain: 18, topLever: "sleepDuration" },
  { label: "Band 3", heartStrain: 21, topLever: "hrv" },
  { label: "Band 4", heartStrain: 24, topLever: "steps" },
  { label: "Band 5", heartStrain: 27, topLever: "sleepRegularity" },
  { label: "Band 6", heartStrain: 31, topLever: "hrv" },
  { label: "Band 7", heartStrain: 33, topLever: "sleepDuration" },
  { label: "Band 8", heartStrain: 36, topLever: "hrv" },
  { label: "Band 9", heartStrain: 40, topLever: "steps" },
  { label: "Band 10", heartStrain: 43, topLever: "sleepDuration" },
  { label: "Band 11", heartStrain: 47, topLever: "hrv" },
  { label: "Band 12", heartStrain: 52, topLever: "rhr" },
  { label: "Band 13", heartStrain: 55, topLever: "sleepDuration" },
  { label: "Band 14", heartStrain: 59, topLever: "hrv" },
  { label: "Band 15", heartStrain: 64, topLever: "sleepRegularity" },
  { label: "Band 16", heartStrain: 68, topLever: "hrv" },
  { label: "Band 17", heartStrain: 74, topLever: "sleepDuration" },
  { label: "Band 18", heartStrain: 79, topLever: "hrv" },
  { label: "Band 19", heartStrain: 85, topLever: "rhr" },
  { label: "Band 20", heartStrain: 91, topLever: "hrv" },
];
