// Suite f. The push transport is mocked. No real push and no Sensor Bio call.

import { randomBytes } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { POST } from "../../app/api/alerts/demo/route";
import { ALERT_COPY, alertBaseline, evaluateAlert, type AlertBaseline } from "../../lib/alerts";
import { resetPushTransport, setPushTransport } from "../../lib/push";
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

  return percentRow("alerts", checks);
}
