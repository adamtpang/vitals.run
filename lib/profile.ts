// Builds what the screens need from the data source. The fixture is the builder's real band series.
// Live mode reads the same band's daily summaries from Sensor Bio and falls back to the fixture on any failure.

import {
  CRASH_DAYS,
  EXPERIMENT_DAYS,
  FIXTURE_BASELINE,
  PRESENTER_SERIES,
  ROOM_BANDS,
  SCRIPTED_MORNING,
  type DayRow,
  type RoomBand,
} from "./fixtures";
import { dayLabel } from "./format";
import { liveConfig, loadLiveRows, type LiveEnv } from "./live";
import { protocolFor, type Action } from "./protocol";
import {
  METRICS,
  percentWorseThan,
  scoreNight,
  scoreSeries,
  type MetricId,
  type Night,
  type NightScore,
  type NightValues,
} from "./score";

export type ScoredDay = DayRow & { score: NightScore | null };

export type Profile = {
  source: "fixture" | "live";
  /** When the live read finished, as an ISO time. Only set for a live profile. */
  syncedAt?: string;
  days: ScoredDay[];
  /** title is what the score header says above the verdict, for example "Worst night, Dec 3". */
  morning: { date: string; score: NightScore; title: string };
  /** Experiment days with no sync yet, oldest first. */
  pendingDays: string[];
  protocol: Action[];
  room: { bands: RoomBand[]; percentWorse: number | null; leverTally: { metric: MetricId; count: number }[] };
  /** Spec section 7: shown when strict scoring has fewer than 3 nights and the three-day move is large. */
  shortBaselineFlag: boolean;
};

function valuesOf(row: DayRow): NightValues {
  const v: NightValues = {};
  if (row.rhr !== undefined) v.rhr = row.rhr;
  if (row.hrv !== undefined) v.hrv = row.hrv;
  if (row.resp !== undefined) v.resp = row.resp;
  if (row.steps !== undefined) v.steps = row.steps;
  return v;
}

/** HRV down at least 10 ms and resting HR up at least 5 bpm across three calendar days. */
export function threeDayMove(rows: DayRow[]): boolean {
  for (let i = 2; i < rows.length; i++) {
    const a = rows[i - 2];
    const b = rows[i];
    if (a.hrv === undefined || b.hrv === undefined || a.rhr === undefined || b.rhr === undefined) continue;
    if (a.hrv - b.hrv >= 10 && b.rhr - a.rhr >= 5) return true;
  }
  return false;
}

export function leverTally(topLevers: MetricId[]): { metric: MetricId; count: number }[] {
  const counts = new Map<MetricId, number>();
  for (const m of topLevers) counts.set(m, (counts.get(m) ?? 0) + 1);
  return [...counts.entries()]
    .map(([metric, count]) => ({ metric, count }))
    .sort((a, b) => b.count - a.count || METRICS[a.metric].label.localeCompare(METRICS[b.metric].label));
}

export function getFixtureProfile(): Profile {
  return buildProfile(PRESENTER_SERIES, { source: "fixture", morning: SCRIPTED_MORNING });
}

/** The date of the scored day with the highest strain. The earliest one wins a tie. */
function worstNight(days: ScoredDay[]): string | null {
  let worst: ScoredDay | null = null;
  for (const day of days) if (day.score && (!worst?.score || day.score.heartStrain > worst.score.heartStrain)) worst = day;
  return worst?.date ?? null;
}

/**
 * One profile from real rows, fixture or live. Experiment days with no night yet become pending days.
 * Throws when the morning cannot be scored, so a thin live answer falls back to the fixture.
 */
export function buildProfile(realRows: DayRow[], meta: { source: Profile["source"]; morning?: string; syncedAt?: string }): Profile {
  const hasNight = (date: string) => realRows.some((r) => r.date === date && (r.hrv !== undefined || r.rhr !== undefined));
  const pending: DayRow[] = EXPERIMENT_DAYS.filter((date) => !hasNight(date)).map((date) => ({ date, pending: true }));
  const pendingDates = pending.map((d) => d.date);
  const rows = [...realRows.filter((r) => !pendingDates.includes(r.date)), ...pending].sort((a, b) => a.date.localeCompare(b.date));
  const days: ScoredDay[] = rows.map((row) => ({ ...row, score: scoreNight(valuesOf(row), FIXTURE_BASELINE) }));

  const morningDate = meta.morning ?? worstNight(days);
  const morningDay = days.find((d) => d.date === morningDate);
  if (!morningDate || !morningDay?.score) throw new Error("The morning did not score");
  const score = morningDay.score;

  const strictNights: Night[] = realRows.map((r) => ({ date: r.date, values: valuesOf(r) }));
  const strictScored = scoreSeries(strictNights).filter(Boolean).length;

  const topMetric = score.levers[0].metric;
  return {
    source: meta.source,
    ...(meta.syncedAt ? { syncedAt: meta.syncedAt } : {}),
    days,
    morning: { date: morningDate, score, title: `Worst night, ${dayLabel(morningDate)}` },
    pendingDays: pendingDates,
    protocol: protocolFor(score.levers.filter((l) => !l.nearBaseline).map((l) => l.metric)),
    room: {
      bands: ROOM_BANDS,
      percentWorse: percentWorseThan(
        score.heartStrain,
        ROOM_BANDS.map((b) => b.heartStrain),
      ),
      leverTally: leverTally([topMetric, ...ROOM_BANDS.map((b) => b.topLever)]),
    },
    shortBaselineFlag: strictScored < 3 && threeDayMove(realRows),
  };
}

export type ProfileOptions = { now?: Date; timeoutMs?: number };

/**
 * The profile for the configured source. Fixture unless the switch is on and the key and user id are set.
 * A timeout, a refused call or a thin answer returns the fixture profile. It never throws.
 */
export async function resolveProfile(env: LiveEnv, options: ProfileOptions = {}): Promise<Profile> {
  const config = liveConfig(env);
  if (!config) return getFixtureProfile();
  try {
    const rows = await loadLiveRows(config, { firstDay: PRESENTER_SERIES[0].date, ...options });
    return buildProfile(rows, { source: "live", syncedAt: (options.now ?? new Date()).toISOString() });
  } catch {
    return getFixtureProfile();
  }
}

export { CRASH_DAYS, EXPERIMENT_DAYS };
