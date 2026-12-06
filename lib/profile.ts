// Builds what the screens need from the data source. The fixture is the builder's real band series.
// Live mode reads the same band's daily summaries from the active wearable source (lib/sources) and falls
// back to the fixture on any failure.

import {
  CRASH_DAYS,
  CRASH_NIGHTS,
  EXPERIMENT_DAYS,
  FIXTURE_BASELINE,
  FIXTURE_BASELINE_DISPLAY,
  PRESENTER_SERIES,
  ROOM_BANDS,
  SCRIPTED_MORNING,
  type DayRow,
  type RoomBand,
} from "./fixtures";
import { dayLabel } from "./format";
import { chicagoDay, type LiveEnv } from "./live";
import { protocolFor, type Action } from "./protocol";
import {
  baselineFromHistory,
  METRIC_IDS,
  METRICS,
  percentWorseThan,
  scoreNight,
  scoreSeries,
  type Baseline,
  type MetricId,
  type Night,
  type NightScore,
  type NightValues,
} from "./score";
import { activeSource, DEFAULT_SOURCE } from "./sources";

import type { NightPair } from "./beats";
import { PRESENTER_BEATS } from "./beats-data";

export type ScoredDay = DayRow & { score: NightScore | null };

export type Profile = {
  source: "fixture" | "live";
  /** The wearable the nights came from, as the screens name it. */
  device: string;
  /** When the live read finished, as an ISO time. Only set for a live profile. */
  syncedAt?: string;
  days: ScoredDay[];
  /** title is what the score header says above the verdict, for example "Worst night, Dec 3". */
  /** baseline is the normal this night was scored against, for the "how this was made" sheet. */
  morning: { date: string; score: NightScore; title: string; baseline: Partial<Record<MetricId, Baseline>> };
  /** Experiment days with no sync yet, oldest first. */
  pendingDays: string[];
  protocol: Action[];
  room: { bands: RoomBand[]; percentWorse: number | null; leverTally: { metric: MetricId; count: number }[] };
  /** Spec section 7: shown when strict scoring has fewer than 3 nights and the three-day move is large. */
  shortBaselineFlag: boolean;
  /** This band's own normal. The experiment and the charts compare against it. */
  baseline: Partial<Record<MetricId, Baseline>>;
  /** The same normal in display units, for chart marks and the handoff table. */
  baselineDisplay: { rhr?: number; hrv?: number };
  /** Hard nights called out on the experiment screen, and the chart band around them. Empty for most bands. */
  crashNights: readonly string[];
  crashDays: readonly string[];
  /** A few seconds of this band's real pulse recording. Only set when one exists. Scoring never reads it. */
  beats?: NightPair;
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
  return { ...buildProfile(PRESENTER_SERIES, { source: "fixture", morning: SCRIPTED_MORNING }), beats: PRESENTER_BEATS };
}

/**
 * The presenter's saved pulse recording goes with the presenter's profile whenever the night on screen is the
 * night it was recorded, whether the week was read live or from the saved copy. No other band ever gets it.
 */
export function withPresenterBeats(profile: Profile): Profile {
  return profile.morning.date === PRESENTER_BEATS.hard.night ? { ...profile, beats: PRESENTER_BEATS } : profile;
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
export function buildProfile(realRows: DayRow[], meta: { source: Profile["source"]; morning?: string; syncedAt?: string; device?: string }): Profile {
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
    device: meta.device ?? DEFAULT_SOURCE.label,
    ...(meta.syncedAt ? { syncedAt: meta.syncedAt } : {}),
    days,
    morning: {
      date: morningDate,
      score,
      // A pinned night is only called the worst while it still is.
      title: morningDate === worstNight(days) ? `Worst night, ${dayLabel(morningDate)}` : `${dayLabel(morningDate)}, the night with the pulse recording`,
      baseline: FIXTURE_BASELINE,
    },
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
    baseline: FIXTURE_BASELINE,
    baselineDisplay: FIXTURE_BASELINE_DISPLAY,
    crashNights: CRASH_NIGHTS,
    crashDays: CRASH_DAYS,
  };
}

function baselinesBefore(rows: DayRow[], date: string): Partial<Record<MetricId, Baseline>> {
  const out: Partial<Record<MetricId, Baseline>> = {};
  for (const id of METRIC_IDS) {
    const prior = rows
      .filter((r) => r.date < date)
      .map((r) => valuesOf(r)[id])
      .filter((v): v is number => v !== undefined);
    const baseline = baselineFromHistory(id, prior);
    if (baseline) out[id] = baseline;
  }
  return out;
}

/**
 * A paired participant's profile, from that band's own nights and nothing else.
 * Each night is scored only against the nights before it. The header shows the latest night that scored.
 * Throws when no night scores yet, so the caller can say the band needs more nights.
 */
export function buildParticipantProfile(realRows: DayRow[], meta: { syncedAt: string; device?: string }): Profile {
  const sorted = [...realRows].sort((a, b) => a.date.localeCompare(b.date));
  const strict = scoreSeries(sorted.map((r) => ({ date: r.date, values: valuesOf(r) })));
  const scoreOf = new Map(sorted.map((r, i) => [r.date, strict[i]]));

  const hasNight = (date: string) => sorted.some((r) => r.date === date && (r.hrv !== undefined || r.rhr !== undefined));
  const pending: DayRow[] = EXPERIMENT_DAYS.filter((date) => !hasNight(date)).map((date) => ({ date, pending: true }));
  const pendingDates = pending.map((d) => d.date);
  const rows = [...sorted.filter((r) => !pendingDates.includes(r.date)), ...pending].sort((a, b) => a.date.localeCompare(b.date));
  const days: ScoredDay[] = rows.map((row) => ({ ...row, score: row.pending ? null : (scoreOf.get(row.date) ?? null) }));

  const morningDay = [...days].reverse().find((d) => d.score);
  if (!morningDay?.score) throw new Error("No night has scored yet");
  const score = morningDay.score;

  // The experiment compares the protocol days with the nights before them, when there are enough.
  const beforeProtocol = baselinesBefore(sorted, EXPERIMENT_DAYS[1]);
  const baseline = beforeProtocol.rhr && beforeProtocol.hrv ? beforeProtocol : baselinesBefore(sorted, morningDay.date);

  return {
    source: "live",
    device: meta.device ?? DEFAULT_SOURCE.label,
    syncedAt: meta.syncedAt,
    days,
    morning: { date: morningDay.date, score, title: `Latest night, ${dayLabel(morningDay.date)}`, baseline: baselinesBefore(sorted, morningDay.date) },
    pendingDays: pendingDates,
    protocol: protocolFor(score.levers.filter((l) => !l.nearBaseline).map((l) => l.metric)),
    room: {
      bands: ROOM_BANDS,
      percentWorse: percentWorseThan(
        score.heartStrain,
        ROOM_BANDS.map((b) => b.heartStrain),
      ),
      leverTally: leverTally([score.levers[0].metric, ...ROOM_BANDS.map((b) => b.topLever)]),
    },
    shortBaselineFlag: false,
    baseline,
    baselineDisplay: {
      ...(baseline.rhr ? { rhr: Math.round(baseline.rhr.b) } : {}),
      ...(baseline.hrv ? { hrv: Math.round(Math.exp(baseline.hrv.b)) } : {}),
    },
    crashNights: [],
    crashDays: [],
  };
}

export type ProfileOptions = { now?: Date; timeoutMs?: number };

/**
 * The profile for the configured source. Fixture unless the switch is on and the key and user id are set.
 * A timeout, a refused call or a thin answer returns the fixture profile. It never throws.
 */
export async function resolveProfile(env: LiveEnv, options: ProfileOptions = {}): Promise<Profile> {
  const source = activeSource(env);
  const reader = source.connect(env);
  if (!reader) return getFixtureProfile();
  try {
    const rows = await reader.readDays({ firstDay: PRESENTER_SERIES[0].date, ...options });
    // The demo opens on the night the pulse was recorded, so the beats stay on screen after newer nights sync.
    const recorded = PRESENTER_BEATS.hard.night;
    const morning = rows.some((r) => r.date === recorded && (r.hrv !== undefined || r.rhr !== undefined)) ? recorded : undefined;
    return withPresenterBeats(buildProfile(rows, { source: "live", morning, syncedAt: (options.now ?? new Date()).toISOString(), device: source.label }));
  } catch {
    return getFixtureProfile();
  }
}

const PARTICIPANT_DAYS = 10;

/**
 * One paired band's profile, read live by its id on the active wearable source. Null when live mode is off,
 * the read fails, or the band has too few nights. It never returns another band's numbers.
 */
export async function resolveParticipantProfile(env: LiveEnv, userId: string, options: ProfileOptions = {}): Promise<Profile | null> {
  const source = activeSource(env);
  const reader = source.connect(env, userId);
  if (!reader) return null;
  const now = options.now ?? new Date();
  const first = new Date(`${chicagoDay(now)}T12:00:00Z`);
  first.setUTCDate(first.getUTCDate() - (PARTICIPANT_DAYS - 1));
  try {
    const rows = await reader.readDays({ firstDay: first.toISOString().slice(0, 10), ...options });
    return buildParticipantProfile(rows, { syncedAt: now.toISOString(), device: source.label });
  } catch {
    return null;
  }
}

export { CRASH_DAYS, EXPERIMENT_DAYS };
