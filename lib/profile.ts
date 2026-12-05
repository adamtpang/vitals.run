// Builds what the screens need from the data source. The fixture is the builder's real band series.

import {
  CRASH_DAYS,
  EXPERIMENT_DAYS,
  FIXTURE_BASELINE,
  PENDING_DAYS,
  PRESENTER_SERIES,
  ROOM_BANDS,
  SCRIPTED_MORNING,
  type DayRow,
  type RoomBand,
} from "./fixtures";
import { dayLabel } from "./format";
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
  source: "fixture";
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
  const rows = [...PRESENTER_SERIES, ...PENDING_DAYS];
  const days: ScoredDay[] = rows.map((row) => ({ ...row, score: scoreNight(valuesOf(row), FIXTURE_BASELINE) }));

  const morningDay = days.find((d) => d.date === SCRIPTED_MORNING);
  if (!morningDay?.score) throw new Error("Fixture morning did not score");
  const score = morningDay.score;

  const strictNights: Night[] = PRESENTER_SERIES.map((r) => ({ date: r.date, values: valuesOf(r) }));
  const strictScored = scoreSeries(strictNights).filter(Boolean).length;

  const topMetric = score.levers[0].metric;
  return {
    source: "fixture",
    days,
    morning: { date: SCRIPTED_MORNING, score, title: `Worst night, ${dayLabel(SCRIPTED_MORNING)}` },
    pendingDays: PENDING_DAYS.map((d) => d.date),
    protocol: protocolFor(score.levers.filter((l) => !l.nearBaseline).map((l) => l.metric)),
    room: {
      bands: ROOM_BANDS,
      percentWorse: percentWorseThan(
        score.heartStrain,
        ROOM_BANDS.map((b) => b.heartStrain),
      ),
      leverTally: leverTally([topMetric, ...ROOM_BANDS.map((b) => b.topLever)]),
    },
    shortBaselineFlag: strictScored < 3 && threeDayMove(PRESENTER_SERIES),
  };
}

export { CRASH_DAYS, EXPERIMENT_DAYS };
