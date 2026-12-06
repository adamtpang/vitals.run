// Live daily summaries for one band. Server only. Spec section 7.
// Reads scores, sleep and steps for each day in the window, then returns the same rows the fixture holds.
// Nothing with a name, an email or a user id leaves this file.

import type { DayRow } from "./fixtures";
import { readJson, SensorBioError, TIMED_OUT, type SensorBioConfig } from "./sensorbio";

export const LIVE_TIMEOUT_MS = 5000;
export const DEFAULT_BASE = "https://api.sensorbio.com";
const MAX_DAYS = 10;
const MIN_NIGHTS = 3;

export type LiveEnv = {
  VITALS_DATA_SOURCE?: string;
  /** Which wearable source to read. Sensor Bio when not set. See lib/sources. */
  VITALS_WEARABLE?: string;
  SENSORBIO_API_KEY?: string;
  SENSORBIO_USER_ID?: string;
  SENSORBIO_BASE_URL?: string;
};

export type LiveConfig = SensorBioConfig & { userId: string };

/** Null unless the switch is on and both the key and the one user id are set. */
export function liveConfig(env: LiveEnv): LiveConfig | null {
  if (env.VITALS_DATA_SOURCE !== "live") return null;
  const key = env.SENSORBIO_API_KEY?.trim();
  const userId = env.SENSORBIO_USER_ID?.trim();
  if (!key || !userId) return null;
  return { base: env.SENSORBIO_BASE_URL?.trim() || DEFAULT_BASE, key, userId };
}

/** The calendar day in America/Chicago, as YYYY-MM-DD. */
export function chicagoDay(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function addDays(date: string, n: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Every day from first to last, both included. At most the last ten. */
export function dayRange(first: string, last: string): string[] {
  const days: string[] = [];
  for (let d = first; d <= last && days.length < 400; d = addDays(d, 1)) days.push(d);
  return days.slice(-MAX_DAYS);
}

type Json = Record<string, unknown>;
const obj = (value: unknown): Json => (value !== null && typeof value === "object" && !Array.isArray(value) ? (value as Json) : {});
/** The API sends 0 when a metric was not measured. Zero is treated as missing. */
const positive = (value: unknown): number | undefined => (typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined);
const whole = (value: unknown): number | undefined => {
  const n = positive(value);
  return n === undefined ? undefined : Math.round(n);
};
const tenth = (value: unknown): number | undefined => {
  const n = positive(value);
  return n === undefined ? undefined : Math.round(n * 10) / 10;
};

/** `GET /v1/scores`: recovery, sleep and activity scores for one day. */
export function scoresFields(body: unknown): Pick<DayRow, "recovery" | "sleepScore" | "activity" | "sleepMinutes"> {
  const root = obj(body);
  const sleep = obj(root.sleep);
  const seconds = positive(sleep.duration_secs);
  return {
    recovery: whole(obj(root.recovery).value),
    sleepScore: seconds === undefined ? undefined : whole(sleep.value),
    activity: whole(obj(root.activity).value),
    sleepMinutes: seconds === undefined ? undefined : Math.round(seconds / 60),
  };
}

/** `GET /v1/sleep`: nightly resting heart rate, HRV and breathing from the longest sleep of the day. */
export function sleepFields(body: unknown): Pick<DayRow, "rhr" | "hrv" | "resp"> {
  const sessions = Array.isArray(obj(body).data) ? (obj(body).data as unknown[]).map(obj) : [];
  const length = (s: Json) => (positive(s.end_timestamp) ?? 0) - (positive(s.start_timestamp) ?? 0);
  const main = sessions.sort((a, b) => length(b) - length(a))[0];
  if (!main) return {};
  const bio = obj(main.biometrics);
  return { rhr: whole(bio.resting_bpm), hrv: whole(bio.resting_hrv), resp: tenth(bio.brpm) };
}

/** `GET /v1/step/details` with granularity=week: steps and calories by day. */
export function stepsByDate(body: unknown): Map<string, Pick<DayRow, "steps" | "calories">> {
  const out = new Map<string, Pick<DayRow, "steps" | "calories">>();
  const metrics = Array.isArray(obj(body).metrics) ? (obj(body).metrics as unknown[]).map(obj) : [];
  for (const metric of metrics) {
    const field = metric.type === "Steps" ? "steps" : metric.type === "Calories" ? "calories" : null;
    if (!field) continue;
    const series = Array.isArray(metric.timeseries) ? (metric.timeseries as unknown[]).map(obj) : [];
    for (const point of series) {
      if (typeof point.date !== "string") continue;
      const value = whole(point.value);
      if (value !== undefined) out.set(point.date, { ...out.get(point.date), [field]: value });
    }
  }
  return out;
}

export type LiveOptions = { firstDay: string; now?: Date; timeoutMs?: number };

/**
 * One band's days from firstDay to today. Throws on a timeout, on a refused protocol,
 * or when fewer than three nights came back, so the caller can fall back to the fixture.
 */
export async function loadLiveRows(config: LiveConfig, options: LiveOptions): Promise<DayRow[]> {
  const days = dayRange(options.firstDay, chicagoDay(options.now ?? new Date()));
  if (days.length === 0) throw new SensorBioError("No days to read.");
  const user = encodeURIComponent(config.userId);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? LIVE_TIMEOUT_MS);

  // One day with no answer should not sink the week. A timeout or a refused protocol should.
  const read = async (path: string): Promise<unknown> => {
    try {
      return await readJson(config, path, controller.signal);
    } catch (error) {
      if (error instanceof SensorBioError && (error.status === 464 || error.message === TIMED_OUT)) throw error;
      return null;
    }
  };

  // The transport is asked to stop at the deadline. This also ends the wait if it does not listen.
  const deadline = new Promise<never>((_, reject) => {
    controller.signal.addEventListener("abort", () => reject(new SensorBioError(TIMED_OUT)), { once: true });
  });

  try {
    const last = days[days.length - 1];
    const stepDates = days.length > 7 ? [days[0], last] : [last];
    const [scores, sleeps, steps] = await Promise.race([
      Promise.all([
        Promise.all(days.map((date) => read(`/v1/scores?user_id=${user}&date=${date}`))),
        Promise.all(days.map((date) => read(`/v1/sleep?user_id=${user}&date=${date}`))),
        Promise.all(stepDates.map((date) => read(`/v1/step/details?user_id=${user}&date=${date}&granularity=week`))),
      ]),
      deadline,
    ]);

    const stepMap = new Map<string, Pick<DayRow, "steps" | "calories">>();
    for (const body of steps) for (const [date, value] of stepsByDate(body)) stepMap.set(date, { ...stepMap.get(date), ...value });

    const rows: DayRow[] = days.map((date, i) => {
      const row: DayRow = { date, ...scoresFields(scores[i]), ...sleepFields(sleeps[i]), ...stepMap.get(date) };
      for (const key of Object.keys(row) as (keyof DayRow)[]) if (row[key] === undefined) delete row[key];
      return row;
    });
    const withData = rows.filter((row) => Object.keys(row).length > 1);
    if (withData.filter((row) => row.hrv !== undefined && row.rhr !== undefined).length < MIN_NIGHTS) {
      throw new SensorBioError("Fewer than three nights came back.");
    }
    return withData;
  } finally {
    clearTimeout(timer);
  }
}
