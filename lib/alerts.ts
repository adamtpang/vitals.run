// The strain rule that decides when a check-in alert goes out. Spec section 10.1.
// Separate from the Heart Score. Wellness only: it flags a hard night, it does not diagnose.

import { STREAK_COPY, type StreakState } from "./score";

export const ALERT_COPY = "Hard night on the band. Your top lever is ready.";
export const RHR_ABOVE = 0.15;
export const HRV_BELOW = 0.3;
export const SLEEP_MINUTES_FLOOR = 390; // 6.5 hours
const EPS = 1e-9;

export type AlertNight = { rhr?: number; hrv?: number; sleepMinutes?: number; sleepScore?: number };
export type AlertBaseline = { rhr?: number; hrv?: number; shortBaseline: boolean };
export type AlertClause = "rhr" | "hrv" | "sleep" | "streak";
export type AlertResult = { fire: boolean; clauses: AlertClause[]; copy: string | null; shortBaseline: boolean };

function median(xs: number[]): number | undefined {
  if (xs.length === 0) return undefined;
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Median of up to 14 prior nights. Fewer than 3 nights is marked as a short baseline. */
export function alertBaseline(prior: AlertNight[]): AlertBaseline {
  const recent = prior.slice(-14);
  const pick = (key: "rhr" | "hrv") => median(recent.map((n) => n[key]).filter((v): v is number => v !== undefined));
  return { rhr: pick("rhr"), hrv: pick("hrv"), shortBaseline: recent.length < 3 };
}

/** Any one true clause fires. Exactly 15%, exactly 30% and exactly 6.5 hours do not. */
export function evaluateAlert(night: AlertNight, baseline: AlertBaseline, streak: StreakState = "none"): AlertResult {
  const clauses: AlertClause[] = [];
  if (night.rhr !== undefined && baseline.rhr && (night.rhr - baseline.rhr) / baseline.rhr > RHR_ABOVE + EPS) {
    clauses.push("rhr");
  }
  if (night.hrv !== undefined && baseline.hrv && (baseline.hrv - night.hrv) / baseline.hrv > HRV_BELOW + EPS) {
    clauses.push("hrv");
  }
  // A sleep score is not hours. Only real minutes can trip this clause.
  if (night.sleepMinutes !== undefined && night.sleepMinutes < SLEEP_MINUTES_FLOOR) clauses.push("sleep");
  if (streak === "nudge") clauses.push("streak");

  const fire = clauses.length > 0;
  const copy = !fire ? null : clauses.includes("streak") ? STREAK_COPY.nudge.line : ALERT_COPY;
  return { fire, clauses, copy, shortBaseline: baseline.shortBaseline };
}
