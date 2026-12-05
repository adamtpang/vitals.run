// Suite k, row data-source. Fixture mode needs no key and makes no call. Live mode is read-only,
// stops at its time limit, and falls back to the fixture. The transport is mocked. No real Sensor Bio call.

import { readFileSync } from "node:fs";
import { resolveProfile } from "../../lib/profile";
import { HTTP1_REFUSED, NOT_ALLOWED, READ_PATHS, readJson, resetSensorBioTransport, setSensorBioTransport, type SensorBioTransport } from "../../lib/sensorbio";
import { BASE } from "../server";
import { percentRow, type Check, type Row } from "../types";

const NOW = new Date("2026-12-05T18:00:00Z");
const KEY = "eval-key-not-real";
const LIVE = { VITALS_DATA_SOURCE: "live", SENSORBIO_API_KEY: KEY, SENSORBIO_USER_ID: "eval-user" };

// Hand-written nights in the shape the API returns. Dec 5 is a night the fixture does not hold.
const NIGHTS: Record<string, { rhr: number; hrv: number; brpm: number; recovery: number; sleep: number; steps: number }> = {
  "2026-11-30": { rhr: 66.2, hrv: 45.1, brpm: 13.62, recovery: 60, sleep: 100, steps: 2441 },
  "2026-12-01": { rhr: 61.3, hrv: 49.8, brpm: 13.71, recovery: 70, sleep: 92, steps: 1215 },
  "2026-12-02": { rhr: 64.1, hrv: 29.2, brpm: 14.68, recovery: 50, sleep: 99, steps: 10798 },
  "2026-12-03": { rhr: 71.275, hrv: 24.78, brpm: 15.27, recovery: 28, sleep: 74, steps: 4055 },
  "2026-12-04": { rhr: 62.4, hrv: 30.3, brpm: 13.41, recovery: 70, sleep: 95, steps: 1474 },
  "2026-12-05": { rhr: 63.49, hrv: 33.77, brpm: 14.8, recovery: 62, sleep: 42, steps: 9958 },
};

type Seen = { method: string; path: string; search: string; key: string };

function mock(seen: Seen[]): SensorBioTransport {
  return async ({ method, url, key }) => {
    seen.push({ method, path: url.pathname, search: url.search, key });
    const date = url.searchParams.get("date") ?? "";
    const night = NIGHTS[date];
    if (url.pathname === "/v1/scores") {
      const body = night
        ? { activity: { value: 20 }, recovery: { value: night.recovery }, sleep: { value: night.sleep, duration_secs: 20000 } }
        : { activity: { value: 7 }, recovery: { value: 0 }, sleep: { value: 0, duration_secs: 0 } };
      return { status: 200, body: JSON.stringify(body) };
    }
    if (url.pathname === "/v1/sleep") {
      const data = night ? [{ start_timestamp: 1000, end_timestamp: 9000, biometrics: { resting_bpm: night.rhr, resting_hrv: night.hrv, brpm: night.brpm } }] : [];
      return { status: 200, body: JSON.stringify({ data }) };
    }
    const timeseries = Object.entries(NIGHTS).map(([d, n]) => ({ date: d, value: n.steps }));
    return { status: 200, body: JSON.stringify({ metrics: [{ type: "Steps", timeseries }] }) };
  };
}

async function attempt(name: string, fn: () => Promise<boolean | string>): Promise<Check> {
  try {
    const result = await fn();
    return typeof result === "string" ? { name, ok: false, note: result } : { name, ok: result };
  } catch (error) {
    return { name, ok: false, note: String(error) };
  } finally {
    resetSensorBioTransport();
  }
}

export async function dataSourceSuite(): Promise<Row> {
  const checks: Check[] = [];

  checks.push(
    await attempt("fixture mode with no key builds the profile and makes no call", async () => {
      const seen: Seen[] = [];
      setSensorBioTransport(mock(seen));
      const blank = await resolveProfile({});
      const fixture = await resolveProfile({ VITALS_DATA_SOURCE: "fixture" });
      if (seen.length) return `made ${seen.length} calls`;
      if (blank.source !== "fixture" || fixture.source !== "fixture") return "source is not fixture";
      return blank.morning.score.heartStrain === 72 || `Heart Strain is ${blank.morning.score.heartStrain}`;
    }),
  );

  checks.push(
    await attempt("the live switch with no key, or no user id, stays on the fixture and makes no call", async () => {
      const seen: Seen[] = [];
      setSensorBioTransport(mock(seen));
      const noKey = await resolveProfile({ VITALS_DATA_SOURCE: "live", SENSORBIO_USER_ID: "eval-user" });
      const noUser = await resolveProfile({ VITALS_DATA_SOURCE: "live", SENSORBIO_API_KEY: KEY });
      if (seen.length) return `made ${seen.length} calls`;
      return (noKey.source === "fixture" && noUser.source === "fixture") || "did not fall back";
    }),
  );

  checks.push(
    await attempt("live mode sends GET requests to daily-summary paths only", async () => {
      const seen: Seen[] = [];
      setSensorBioTransport(mock(seen));
      const profile = await resolveProfile(LIVE, { now: NOW });
      if (profile.source !== "live" || !profile.syncedAt) return `source is ${profile.source}`;
      if (seen.length === 0) return "no call was made";
      const bad = seen.find((s) => s.method !== "GET" || !READ_PATHS.includes(s.path));
      if (bad) return `unexpected request ${bad.method} ${bad.path}`;
      if (seen.some((s) => s.search.includes(KEY))) return "the key is in a query string";
      return seen.every((s) => s.key === KEY) || "the key was not passed to the transport";
    }),
  );

  checks.push(
    await attempt("a live night replaces a pending day, and the worst night is found from the data", async () => {
      setSensorBioTransport(mock([]));
      const profile = await resolveProfile(LIVE, { now: NOW });
      const saturday = profile.days.find((d) => d.date === "2026-12-05");
      if (saturday?.rhr !== 63 || saturday.hrv !== 34 || saturday.pending) return `Dec 5 is ${JSON.stringify(saturday)}`;
      if (profile.pendingDays.join() !== "2026-12-06") return `pending days are ${profile.pendingDays.join()}`;
      if (profile.morning.date !== "2026-12-03") return `the morning is ${profile.morning.date}`;
      return profile.morning.score.heartStrain === 72 || `Heart Strain is ${profile.morning.score.heartStrain}`;
    }),
  );

  checks.push(
    await attempt("a call that does not answer falls back to the fixture at the time limit", async () => {
      setSensorBioTransport(() => new Promise(() => {}));
      const started = Date.now();
      const profile = await resolveProfile(LIVE, { now: NOW, timeoutMs: 120 });
      const took = Date.now() - started;
      if (profile.source !== "fixture") return `source is ${profile.source}`;
      return took < 2000 || `took ${took} ms`;
    }),
  );

  checks.push(
    await attempt("a 464 gives the exact message, no retry, and the fixture", async () => {
      let calls = 0;
      setSensorBioTransport(async () => {
        calls += 1;
        return { status: 464, body: "" };
      });
      let message = "";
      try {
        await readJson({ base: "https://api.sensorbio.com", key: KEY }, "/v1/scores?user_id=eval-user&date=2026-12-03", new AbortController().signal);
      } catch (error) {
        message = (error as Error).message;
      }
      if (message !== HTTP1_REFUSED) return `message was "${message}"`;
      if (calls !== 1) return `the transport was called ${calls} times`;
      const profile = await resolveProfile(LIVE, { now: NOW });
      return profile.source === "fixture" || `source is ${profile.source}`;
    }),
  );

  checks.push(
    await attempt("the client refuses any path that is not a daily summary", async () => {
      let calls = 0;
      setSensorBioTransport(async () => {
        calls += 1;
        return { status: 200, body: "{}" };
      });
      for (const path of ["/v1/organizations/users", "/v1/notifications", "/v1/signals", "/v1/biometrics", "/sdk/v1/token"]) {
        let message = "";
        try {
          await readJson({ base: "https://api.sensorbio.com", key: KEY }, path, new AbortController().signal);
        } catch (error) {
          message = (error as Error).message;
        }
        if (message !== NOT_ALLOWED) return `${path} was not refused`;
      }
      return calls === 0 || `the transport was called ${calls} times`;
    }),
  );

  checks.push(
    await attempt("the client source has no write method", async () => {
      const source = readFileSync("lib/sensorbio.ts", "utf8") + readFileSync("lib/live.ts", "utf8");
      const found = source.match(/["'`](POST|PUT|PATCH|DELETE)["'`]/);
      return found === null || `found ${found[0]}`;
    }),
  );

  checks.push(
    await attempt("the running fixture build shows the real-data chip, not the live chip", async () => {
      const html = await (await fetch(`${BASE}/demo`)).text();
      if (!html.includes("Real data, one band")) return "the real-data chip is missing";
      return !html.includes("Live from Sensor Bio") || "the live chip is shown in fixture mode";
    }),
  );

  return percentRow("data-source", checks);
}
