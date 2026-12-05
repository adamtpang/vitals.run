// The scheduled strain check. Spec section 10.1.
// Reads the live profile (read-only), runs the alert rule on last night, and sends at most one push
// per link token per local day. It never pushes from fixture data, and never about an old night.

import { evaluateAlert, alertBaseline, type AlertClause, type AlertNight } from "./alerts";
import type { DayRow } from "./fixtures";
import { chicagoDay, type LiveEnv } from "./live";
import { resolveProfile } from "./profile";
import { sendPush } from "./push";
import { pushStore } from "./push-store";
import { streakStates } from "./score";
import { DEMO_TOKEN } from "./tokens";

export type StrainCheck = {
  checked: boolean;
  /** Why nothing was checked: not-live, or no-night-today. */
  reason?: string;
  fired?: boolean;
  clauses?: AlertClause[];
  pushed: number;
  /** Tokens that already had their push today. */
  skipped: number;
};

const toAlertNight = (row: DayRow): AlertNight => ({ rhr: row.rhr, hrv: row.hrv, sleepMinutes: row.sleepMinutes, sleepScore: row.sleepScore });

export async function runStrainCheck(env: LiveEnv, now: Date = new Date()): Promise<StrainCheck> {
  const profile = await resolveProfile(env, { now });
  if (profile.source !== "live") return { checked: false, reason: "not-live", pushed: 0, skipped: 0 };

  const today = chicagoDay(now);
  const nights = profile.days.filter((d) => d.rhr !== undefined || d.hrv !== undefined);
  const latest = nights[nights.length - 1];
  if (!latest || latest.date !== today) return { checked: false, reason: "no-night-today", pushed: 0, skipped: 0 };

  const baseline = alertBaseline(nights.slice(0, -1).map(toAlertNight));
  const streak = streakStates(profile.days.map((d) => d.score))[profile.days.indexOf(latest)];
  const result = evaluateAlert(toAlertNight(latest), baseline, streak);
  if (!result.fire || !result.copy) return { checked: true, fired: false, clauses: [], pushed: 0, skipped: 0 };

  let pushed = 0;
  let skipped = 0;
  const store = pushStore();
  for (const token of await store.tokens()) {
    if (!(await store.claimDay(token, today))) {
      skipped += 1;
      continue;
    }
    const sent = await sendPush(token, { title: "Vitals", body: result.copy, url: token === DEMO_TOKEN ? "/demo" : `/p/${token}` });
    if (sent.sent) pushed += 1;
  }
  return { checked: true, fired: true, clauses: result.clauses, pushed, skipped };
}
