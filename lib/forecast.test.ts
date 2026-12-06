import { describe, expect, it } from "vitest";
import { localCoachReply } from "./coach";
import { coachContext, forecastRows, strainIfNormal, whatIfKey, whatIfTable } from "./forecast";
import { getFixtureProfile } from "./profile";
import type { MetricId } from "./score";

const profile = getFixtureProfile();
const { score } = profile.morning;

describe("what-if forecast", () => {
  it("changes nothing when no signal moves", () => {
    expect(strainIfNormal(score, [])).toBe(score.heartStrain);
  });

  it("is zero when every signal is back at normal", () => {
    expect(strainIfNormal(score, Object.keys(score.z) as MetricId[])).toBe(0);
  });

  it("only lists signals on the wrong side of normal, and each one lowers the number", () => {
    const rows = forecastRows(score);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(score.z[row.metric] as number).toBeGreaterThan(0);
      expect(row.from).toBe(score.heartStrain);
      expect(row.to).toBeLessThanOrEqual(row.from);
    }
    expect(rows.map((r) => r.to)).toEqual([...rows.map((r) => r.to)].sort((a, b) => a - b));
  });
});

describe("coach with context", () => {
  const context = coachContext(profile);
  const levers = score.levers.filter((l) => !l.nearBaseline).map((l) => l.metric);

  it("explains the number from the signals", () => {
    const reply = localCoachReply("Why did I get this number?", levers, context);
    expect(reply.clinician).toBe(false);
    expect(reply.text).toContain(`Heart Recovery ${100 - score.heartStrain}`);
    expect(reply.text).toContain(context.signals[0].label);
  });

  it("answers a what-if with the forecast and says it is not a promise", () => {
    const reply = localCoachReply("What if I fix my top lever?", levers, context);
    // The coach speaks in Recovery, which is 100 minus the strain the forecast holds.
    expect(reply.text).toContain(String(100 - context.forecast[0].to));
    expect(reply.text).toMatch(/not a promise/);
  });

  it("still hands medical questions to a clinician", () => {
    expect(localCoachReply("What is my risk of heart disease?", levers, context).clinician).toBe(true);
  });

  it("answers the same as before when no context is given", () => {
    const before = localCoachReply("Why is this my top lever?", levers);
    expect(localCoachReply("Why is this my top lever?", levers, context).text).toBe(before.text);
  });
});

describe("the what-if table", () => {
  const score = getFixtureProfile().morning.score;
  const table = whatIfTable(score);

  it("starts at the real number", () => {
    expect(table.real).toBe(score.heartStrain);
    expect(table.results[""]).toBe(score.heartStrain);
  });

  it("matches the text forecast for each single lever", () => {
    for (const signal of table.signals) {
      expect(table.results[signal.metric]).toBe(strainIfNormal(score, [signal.metric]));
    }
  });

  it("has every combination and never goes above the real number", () => {
    expect(Object.keys(table.results)).toHaveLength(2 ** table.signals.length);
    for (const value of Object.values(table.results)) {
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(table.real);
    }
  });

  it("gives the demo week numbers", () => {
    expect(table.real).toBe(72);
    expect(table.results["hrv"]).toBe(32);
    expect(table.results["resp"]).toBe(53);
    expect(table.results["rhr"]).toBe(58);
    expect(table.results[whatIfKey(["resp", "hrv"])]).toBeLessThan(32);
  });

  it("keeps HRV in capitals in the sentence form", () => {
    expect(table.signals.find((s) => s.metric === "hrv")?.phrase).toBe("overnight HRV");
  });
});
