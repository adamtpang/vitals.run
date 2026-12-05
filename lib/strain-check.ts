// The scheduled strain check. Spec section 10.1.
// Reads live profiles (read-only), runs the alert rule on last night, and sends at most one push
// per link token per local day. It never pushes from fixture data, and never about an old night.
// A link joined to a Sensor Bio user id is checked against that band's own nights.

import { evaluateAlert, alertBaseline, type AlertClause, type AlertNight } from "./alerts";
import type { DayRow } from "./fixtures";
import { chicagoDay, type LiveEnv } from "./live";
import { resolveParticipantProfile, resolveProfile, type Profile } from "./profile";
import { sendPush } from "./push";
import { pushStore } from "./push-store";
import { streakStates } from "./score";
import { DEMO_TOKEN, participantKeyFor, PRESENTER_KEY } from "./tokens";

export type StrainCheck = {
  checked: boolean;
  /** Why the presenter band was not checked: not-live, or no-night-today. */
  reason?: string;
  fired?: boolean;
  clauses?: AlertClause[];
  pushed: number;
  /** Tokens that already had their push today. */
  skipped: number;
};

const toAlertNight = (row: DayRow): AlertNight => ({ rhr: row.rhr, hrv: row.hrv, sleepMinutes: row.sleepMinutes, sleepScore: row.sleepScore });

type Verdict = { state: "no-night-today" } | { state: "calm" } | { state: "fire"; copy: string; clauses: AlertClause[] };

/** The alert rule on one band's latest night. Only a night dated today counts. */
function verdictFor(profile: Profile, today: string): Verdict {
  const nights = profile.days.filter((d) => d.rhr !== undefined || d.hrv !== undefined);
  const latest = nights[nights.length - 1];
  if (!latest || latest.date !== today) return { state: "no-night-today" };
  const baseline = alertBaseline(nights.slice(0, -1).map(toAlertNight));
  const streak = streakStates(profile.days.map((d) => d.score))[profile.days.indexOf(latest)];
  const result = evaluateAlert(toAlertNight(latest), baseline, streak);
  return result.fire && result.copy ? { state: "fire", copy: result.copy, clauses: result.clauses } : { state: "calm" };
}

export async function runStrainCheck(env: LiveEnv, now: Date = new Date()): Promise<StrainCheck> {
  const presenter = await resolveProfile(env, { now });
  if (presenter.source !== "live") return { checked: false, reason: "not-live", pushed: 0, skipped: 0 };

  const today = chicagoDay(now);
  const presenterVerdict = verdictFor(presenter, today);
  const store = pushStore();
  let pushed = 0;
  let skipped = 0;

  for (const token of await store.tokens()) {
    const key = token === DEMO_TOKEN ? PRESENTER_KEY : participantKeyFor(token);
    if (!key) continue;
    let verdict = presenterVerdict;
    if (key !== PRESENTER_KEY) {
      const own = await resolveParticipantProfile(env, key, { now });
      if (!own) continue;
      verdict = verdictFor(own, today);
    }
    if (verdict.state !== "fire") continue;
    if (!(await store.claimDay(token, today))) {
      skipped += 1;
      continue;
    }
    const sent = await sendPush(token, { title: "Vitals", body: verdict.copy, url: token === DEMO_TOKEN ? "/demo" : `/p/${token}` });
    if (sent.sent) pushed += 1;
  }

  if (presenterVerdict.state === "no-night-today") return { checked: false, reason: "no-night-today", pushed, skipped };
  if (presenterVerdict.state === "calm") return { checked: true, fired: false, clauses: [], pushed, skipped };
  return { checked: true, fired: true, clauses: presenterVerdict.clauses, pushed, skipped };
}
