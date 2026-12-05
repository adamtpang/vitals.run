// Suite f. The push transport, or its last hop, is mocked. No real push and no Sensor Bio call.

import { randomBytes } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { POST } from "../../app/api/alerts/demo/route";
import { GET as CRON } from "../../app/api/cron/alerts/route";
import { POST as SUBSCRIBE } from "../../app/api/push/route";
import { ALERT_COPY, alertBaseline, evaluateAlert, type AlertBaseline } from "../../lib/alerts";
import { chicagoDay } from "../../lib/live";
import { resetPushDeliver, resetPushTransport, setPushDeliver, setPushTransport, type PushPayload } from "../../lib/push";
import { memoryPushStore, resetPushStore, setPushStore } from "../../lib/push-store";
import { resetSensorBioTransport, setSensorBioTransport, type SensorBioTransport } from "../../lib/sensorbio";
import { DEMO_TOKEN } from "../../lib/tokens";
import { STREAK_COPY, scoreNight, streakStates, type Baseline, type MetricId, type NightScore } from "../../lib/score";
import { check, percentRow, type Check, type Row } from "../types";

const base: AlertBaseline = { rhr: 60, hrv: 50, shortBaseline: false };
const quiet = { rhr: 60, hrv: 50, sleepMinutes: 450 };

const B: Partial<Record<MetricId, Baseline>> = {
  rhr: { b: 60, s: 4 },
  hrv: { b: Math.log(50), s: 0.2 },
  resp: { b: 14, s: 1 },
  steps: { b: 8000, s: 2000 },
};
const night = (k: number): NightScore =>
  scoreNight({ rhr: 60 + 4 * k, hrv: Math.exp(Math.log(50) - 0.2 * k), resp: 14 + k, steps: 8000 - 2000 * k }, B) as NightScore;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

export async function alertsSuite(): Promise<Row> {
  const checks: Check[] = [];

  checks.push(check("calm night does not fire", () => !evaluateAlert(quiet, base).fire));
  checks.push(check("resting HR exactly 15% above does not fire", () => !evaluateAlert({ ...quiet, rhr: 69 }, base).fire));
  checks.push(check("resting HR 16% above fires", () => evaluateAlert({ ...quiet, rhr: 69.6 }, base).clauses.includes("rhr")));
  checks.push(check("HRV exactly 30% below does not fire", () => !evaluateAlert({ ...quiet, hrv: 35 }, base).fire));
  checks.push(check("HRV 31% below fires", () => evaluateAlert({ ...quiet, hrv: 34.5 }, base).clauses.includes("hrv")));
  checks.push(check("sleep of exactly 6.5 hours does not fire", () => !evaluateAlert({ ...quiet, sleepMinutes: 390 }, base).fire));
  checks.push(check("sleep under 6.5 hours fires", () => evaluateAlert({ ...quiet, sleepMinutes: 389 }, base).clauses.includes("sleep")));
  checks.push(check("a sleep score with no minutes does not fire", () => !evaluateAlert({ rhr: 60, hrv: 50, sleepScore: 40 }, base).fire));
  checks.push(check("percent copy is the wellness sentence", () => evaluateAlert({ ...quiet, rhr: 75 }, base).copy === ALERT_COPY));

  checks.push(
    check("3-night strained streak fires the nudge copy", () => {
      const states = streakStates([night(0), night(0), night(1.2), night(1.2), night(1.2)]);
      const result = evaluateAlert(quiet, base, states[4]);
      return (result.fire && result.clauses.join() === "streak" && result.copy === STREAK_COPY.nudge.line) || `state ${states[4]}`;
    }),
  );
  checks.push(
    check("2-night streak does not fire", () => {
      const states = streakStates([night(0), night(0), night(0), night(1.2), night(1.2)]);
      return states[4] === "watch" && !evaluateAlert(quiet, base, states[4]).fire;
    }),
  );
  checks.push(
    check("short baseline is marked", () => alertBaseline([{ rhr: 60, hrv: 50 }, { rhr: 62, hrv: 48 }]).shortBaseline && !alertBaseline([quiet, quiet, quiet]).shortBaseline),
  );

  const secret = randomBytes(24).toString("hex");
  const previous = process.env.VITALS_ADMIN_TOKEN;
  process.env.VITALS_ADMIN_TOKEN = secret;
  let pushes = 0;
  setPushTransport(async () => {
    pushes += 1;
    return { sent: true };
  });
  const call = async (url: string, headers: Record<string, string> = {}) => {
    const before = pushes;
    const res = await POST(new Request(url, { method: "POST", headers }));
    return { status: res.status, pushed: pushes - before };
  };
  const url = "http://localhost/api/alerts/demo";
  const none = await call(url);
  const wrong = await call(url, { Authorization: `Bearer ${randomBytes(24).toString("hex")}` });
  const query = await call(`${url}?token=${secret}&secret=${secret}`);
  const good = await call(url, { Authorization: `Bearer ${secret}` });
  resetPushTransport();
  if (previous === undefined) delete process.env.VITALS_ADMIN_TOKEN;
  else process.env.VITALS_ADMIN_TOKEN = previous;

  checks.push(check("no secret is a 404 with no push", () => none.status === 404 && none.pushed === 0));
  checks.push(check("wrong secret is a 404 with no push", () => wrong.status === 404 && wrong.pushed === 0));
  checks.push(check("secret in the query string is a 404 with no push", () => query.status === 404 && query.pushed === 0));
  checks.push(check("bearer admin token pushes exactly once", () => good.status === 200 && good.pushed === 1));

  checks.push(
    check("public pages do not link to /admin/cue", () => {
      const files = [...walk("app"), ...walk("components"), ...walk("public")].filter(
        (f) => /\.(tsx?|js|json|html)$/.test(f) && !f.split(path.sep).join("/").startsWith("app/admin/"),
      );
      const hits = files.filter((f) => readFileSync(f, "utf8").includes("admin/cue"));
      return hits.length === 0 || hits.join(", ");
    }),
  );

  // Web Push: subscribe, send, and the scheduled check. Added Dec 5 at Adam's request.
  // The store is in memory, the last hop to the push service is mocked, and so is Sensor Bio.
  for (const extra of await pushChecks()) checks.push(extra);

  return percentRow("alerts", checks);
}

const ENV_KEYS = ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT", "VITALS_ADMIN_TOKEN", "CRON_SECRET", "VITALS_DATA_SOURCE", "SENSORBIO_API_KEY", "SENSORBIO_USER_ID"] as const;
const APPLE = (id: string) => ({ endpoint: `https://web.push.apple.com/${id}`, keys: { p256dh: "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFg", auth: "tBHItJI5svbpez7KI4CCXg" } });

/** A calm week, then last night as given. Dates follow whatever the check asks for. */
function bandTransport(seen: { count: number }, lastNight: "hard" | "calm"): SensorBioTransport {
  const today = chicagoDay(new Date());
  return async ({ url }) => {
    seen.count += 1;
    const hard = lastNight === "hard" && url.searchParams.get("date") === today;
    if (url.pathname === "/v1/scores") {
      return { status: 200, body: JSON.stringify({ activity: { value: 20 }, recovery: { value: hard ? 30 : 70 }, sleep: { value: hard ? 45 : 92, duration_secs: hard ? 10800 : 27000 } }) };
    }
    if (url.pathname === "/v1/sleep") {
      const biometrics = hard ? { resting_bpm: 76, resting_hrv: 28, brpm: 15.5 } : { resting_bpm: 60, resting_hrv: 50, brpm: 14 };
      return { status: 200, body: JSON.stringify({ data: [{ start_timestamp: 1000, end_timestamp: 9000, biometrics }] }) };
    }
    // Steps for the last two weeks, so every night has the four signals the score needs.
    const timeseries = Array.from({ length: 14 }, (_, i) => ({ date: new Date(Date.parse(`${today}T12:00:00Z`) - i * 86400000).toISOString().slice(0, 10), value: 6000 }));
    return { status: 200, body: JSON.stringify({ metrics: [{ type: "Steps", timeseries }] }) };
  };
}

async function pushChecks(): Promise<Check[]> {
  const out: Check[] = [];
  const saved = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  const setEnv = (values: Partial<Record<(typeof ENV_KEYS)[number], string>>) => {
    for (const k of ENV_KEYS) delete process.env[k];
    Object.assign(process.env, values);
  };
  const keys = { VAPID_PUBLIC_KEY: "eval-public-key", VAPID_PRIVATE_KEY: "eval-private-key" };
  const admin = randomBytes(24).toString("hex");
  const cron = randomBytes(24).toString("hex");
  const add = async (name: string, fn: () => Promise<boolean | string>) => {
    try {
      const result = await fn();
      out.push(typeof result === "string" ? { name, ok: false, note: result } : { name, ok: result });
    } catch (error) {
      out.push({ name, ok: false, note: String(error) });
    }
  };
  const subscribe = (body: unknown) => SUBSCRIBE(new Request("http://localhost/api/push", { method: "POST", body: JSON.stringify(body) }));

  let store = memoryPushStore();
  const fresh = () => {
    store = memoryPushStore();
    setPushStore(store);
  };
  const delivered: { endpoint: string; payload: PushPayload }[] = [];
  setPushDeliver(async (subscription, payload) => {
    delivered.push({ endpoint: subscription.endpoint, payload });
    return subscription.endpoint.endsWith("/gone") ? { ok: false, gone: true } : { ok: true };
  });

  try {
    await add("subscribe: a link that is not active is a 404 and nothing is stored", async () => {
      fresh();
      setEnv(keys);
      const res = await subscribe({ token: randomBytes(32).toString("hex"), subscription: APPLE("a") });
      const noToken = await subscribe({ subscription: APPLE("a") });
      return (res.status === 404 && noToken.status === 404 && (await store.tokens()).length === 0) || `status ${res.status} and ${noToken.status}`;
    });

    await add("subscribe: with no VAPID keys the answer is alerts-off and nothing is stored", async () => {
      fresh();
      setEnv({});
      const res = await subscribe({ token: DEMO_TOKEN, subscription: APPLE("a") });
      const body = (await res.json()) as { error?: string };
      return (res.status === 503 && body.error === "alerts-off" && (await store.list(DEMO_TOKEN)).length === 0) || `status ${res.status}, ${body.error}`;
    });

    await add("subscribe: a real push endpoint is stored once, with only its endpoint and keys", async () => {
      fresh();
      setEnv(keys);
      const first = await subscribe({ token: DEMO_TOKEN, subscription: { ...APPLE("a"), name: "x", email: "x", expirationTime: null } });
      const again = await subscribe({ token: DEMO_TOKEN, subscription: APPLE("a") });
      const list = await store.list(DEMO_TOKEN);
      if (first.status !== 200 || again.status !== 200) return `status ${first.status} and ${again.status}`;
      if (list.length !== 1) return `stored ${list.length}`;
      return (Object.keys(list[0]).sort().join() === "endpoint,keys" && Object.keys(list[0].keys).sort().join() === "auth,p256dh") || "extra fields were stored";
    });

    await add("subscribe: an address that is not a browser push service is refused", async () => {
      fresh();
      setEnv(keys);
      const statuses: number[] = [];
      for (const endpoint of ["https://example.com/push", "http://web.push.apple.com/a", "https://web.push.apple.com.evil.test/a", "not a url"]) {
        statuses.push((await subscribe({ token: DEMO_TOKEN, subscription: { ...APPLE("a"), endpoint } })).status);
      }
      return (statuses.every((s) => s === 400) && (await store.list(DEMO_TOKEN)).length === 0) || `statuses ${statuses.join()}`;
    });

    await add("send: the cue reaches every subscribed phone once, with the wellness sentence", async () => {
      fresh();
      setEnv({ ...keys, VITALS_ADMIN_TOKEN: admin });
      await subscribe({ token: DEMO_TOKEN, subscription: APPLE("a") });
      await subscribe({ token: DEMO_TOKEN, subscription: APPLE("b") });
      delivered.length = 0;
      const res = await POST(new Request("http://localhost/api/alerts/demo", { method: "POST", headers: { Authorization: `Bearer ${admin}` } }));
      const body = (await res.json()) as { sent?: boolean; delivered?: number };
      if (res.status !== 200 || !body.sent || body.delivered !== 2) return `status ${res.status}, ${JSON.stringify(body)}`;
      if (delivered.length !== 2 || new Set(delivered.map((d) => d.endpoint)).size !== 2) return `delivered ${delivered.length}`;
      return delivered.every((d) => d.payload.body === ALERT_COPY && d.payload.title === "Vitals" && d.payload.url === "/demo") || "wrong payload";
    });

    await add("send: with no keys, or no phone, nothing is sent and the reason is honest", async () => {
      fresh();
      setEnv({ ...keys, VITALS_ADMIN_TOKEN: admin });
      delivered.length = 0;
      const cue = () => POST(new Request("http://localhost/api/alerts/demo", { method: "POST", headers: { Authorization: `Bearer ${admin}` } }));
      const nobody = (await (await cue()).json()) as { sent?: boolean; reason?: string };
      await subscribe({ token: DEMO_TOKEN, subscription: APPLE("a") });
      setEnv({ VITALS_ADMIN_TOKEN: admin });
      const off = (await (await cue()).json()) as { sent?: boolean; reason?: string };
      if (delivered.length !== 0) return `delivered ${delivered.length}`;
      return (nobody.sent === false && nobody.reason === "no-subscription" && off.sent === false && off.reason === "alerts-off") || `${nobody.reason} and ${off.reason}`;
    });

    await add("send: a phone the push service no longer knows is dropped", async () => {
      fresh();
      setEnv({ ...keys, VITALS_ADMIN_TOKEN: admin });
      await subscribe({ token: DEMO_TOKEN, subscription: APPLE("a") });
      await subscribe({ token: DEMO_TOKEN, subscription: APPLE("gone") });
      await POST(new Request("http://localhost/api/alerts/demo", { method: "POST", headers: { Authorization: `Bearer ${admin}` } }));
      const left = (await store.list(DEMO_TOKEN)).map((s) => s.endpoint);
      return (left.length === 1 && left[0].endsWith("/a")) || `left ${left.join()}`;
    });

    await add("strain check: no secret, a wrong secret, or the secret in the query string is a 404 with no read and no push", async () => {
      fresh();
      setEnv({ ...keys, CRON_SECRET: cron, VITALS_DATA_SOURCE: "live", SENSORBIO_API_KEY: "eval-key", SENSORBIO_USER_ID: "eval-user" });
      await subscribe({ token: DEMO_TOKEN, subscription: APPLE("a") });
      const seen = { count: 0 };
      setSensorBioTransport(bandTransport(seen, "hard"));
      delivered.length = 0;
      const url = "http://localhost/api/cron/alerts";
      const statuses = [
        (await CRON(new Request(url))).status,
        (await CRON(new Request(url, { headers: { Authorization: `Bearer ${randomBytes(24).toString("hex")}` } }))).status,
        (await CRON(new Request(`${url}?secret=${cron}&token=${cron}`))).status,
      ];
      return (statuses.every((s) => s === 404) && seen.count === 0 && delivered.length === 0) || `statuses ${statuses.join()}, reads ${seen.count}, pushes ${delivered.length}`;
    });

    await add("strain check: fixture mode never pushes", async () => {
      fresh();
      setEnv({ ...keys, CRON_SECRET: cron });
      await subscribe({ token: DEMO_TOKEN, subscription: APPLE("a") });
      const seen = { count: 0 };
      setSensorBioTransport(bandTransport(seen, "hard"));
      delivered.length = 0;
      const res = await CRON(new Request("http://localhost/api/cron/alerts", { headers: { Authorization: `Bearer ${cron}` } }));
      const body = (await res.json()) as { checked?: boolean; reason?: string };
      return (res.status === 200 && body.checked === false && body.reason === "not-live" && seen.count === 0 && delivered.length === 0) || JSON.stringify(body);
    });

    await add("strain check: a hard night pushes once per link, and not again the same day", async () => {
      fresh();
      setEnv({ ...keys, CRON_SECRET: cron, VITALS_DATA_SOURCE: "live", SENSORBIO_API_KEY: "eval-key", SENSORBIO_USER_ID: "eval-user" });
      await subscribe({ token: DEMO_TOKEN, subscription: APPLE("a") });
      setSensorBioTransport(bandTransport({ count: 0 }, "hard"));
      delivered.length = 0;
      const run = async () => (await (await CRON(new Request("http://localhost/api/cron/alerts", { headers: { Authorization: `Bearer ${cron}` } }))).json()) as { fired?: boolean; pushed?: number; skipped?: number };
      const first = await run();
      const second = await run();
      if (!first.fired || first.pushed !== 1) return `first run ${JSON.stringify(first)}`;
      if (second.pushed !== 0 || second.skipped !== 1) return `second run ${JSON.stringify(second)}`;
      return (delivered.length === 1 && delivered[0].payload.body === ALERT_COPY) || `delivered ${delivered.length}`;
    });

    await add("strain check: a calm night does not push", async () => {
      fresh();
      setEnv({ ...keys, CRON_SECRET: cron, VITALS_DATA_SOURCE: "live", SENSORBIO_API_KEY: "eval-key", SENSORBIO_USER_ID: "eval-user" });
      await subscribe({ token: DEMO_TOKEN, subscription: APPLE("a") });
      setSensorBioTransport(bandTransport({ count: 0 }, "calm"));
      delivered.length = 0;
      const res = await CRON(new Request("http://localhost/api/cron/alerts", { headers: { Authorization: `Bearer ${cron}` } }));
      const body = (await res.json()) as { checked?: boolean; fired?: boolean; pushed?: number };
      return (body.checked === true && body.fired === false && body.pushed === 0 && delivered.length === 0) || JSON.stringify(body);
    });

    await add("the cron schedule is every 15 minutes on the guarded route", async () => {
      const config = JSON.parse(readFileSync("vercel.json", "utf8")) as { crons?: { path: string; schedule: string }[] };
      return (config.crons?.length === 1 && config.crons[0].path === "/api/cron/alerts" && config.crons[0].schedule === "*/15 * * * *") || JSON.stringify(config.crons);
    });
  } finally {
    resetPushDeliver();
    resetPushStore();
    resetSensorBioTransport();
    for (const k of ENV_KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
  return out;
}
