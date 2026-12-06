import { describe, expect, it } from "vitest";
import { whatIfKey, whatIfTable } from "./forecast";
import { planFor } from "./plan";
import { dayShare, effectRowsFor, lastDays, localDay, nightsSince, planStart } from "./plan-progress";
import { getFixtureProfile } from "./profile";

describe("the game plan", () => {
  const profile = getFixtureProfile();
  const plan = planFor(profile.morning.score, profile.protocol);

  const signals = plan.groups.flatMap((g) => (g.signal ? [g.signal] : []));

  it("takes every point figure from the what-if table", () => {
    const table = whatIfTable(profile.morning.score);
    expect(signals.length).toBeGreaterThan(0);
    for (const signal of signals) expect(signal.points).toBe(table.real - table.results[whatIfKey([signal.metric])]);
    expect(plan.real).toBe(table.real);
    expect(plan.first).toBe(table.results[whatIfKey([signals[0].metric])]);
    expect(plan.first).toBeLessThan(plan.real);
  });

  it("ranks groups by points, keeps all four habits once, and gives each an emoji", () => {
    const points = signals.map((s) => s.points);
    expect(points).toEqual([...points].sort((a, b) => b - a));
    const items = plan.groups.flatMap((g) => g.items);
    expect(items.map((i) => i.id).sort()).toEqual(profile.protocol.map((a) => a.id).sort());
    expect(items.every((i) => i.emoji.length > 0)).toBe(true);
  });

  it("spreads habits so more than one signal is covered", () => {
    expect(signals.length).toBeGreaterThan(1);
  });

  it("names no calendar date", () => {
    expect(JSON.stringify(plan)).not.toMatch(/2026|Friday|Saturday|Sunday|48/);
  });
});

describe("plan progress", () => {
  it("starts on the first day with a tick, and not before", () => {
    expect(planStart({})).toBeNull();
    expect(planStart({ "2027-03-02": { wake: false } })).toBeNull();
    expect(planStart({ "2027-03-04": { wake: true }, "2027-03-02": { wake: false }, "2027-03-03": { steps: true } })).toBe("2027-03-03");
  });

  it("shows the seven days ending today, across a month end", () => {
    expect(lastDays("2027-03-02")).toEqual(["2027-02-24", "2027-02-25", "2027-02-26", "2027-02-27", "2027-02-28", "2027-03-01", "2027-03-02"]);
    expect(localDay(new Date(2027, 0, 5, 23, 30))).toBe("2027-01-05");
  });

  it("counts the share of a day's items", () => {
    expect(dayShare(["a", "b", "c", "d"], { a: true, c: true, x: true })).toBe(0.5);
    expect(dayShare(["a"], undefined)).toBe(0);
  });

  it("needs two nights after the start before it reports an effect", () => {
    const normal = { rhr: { center: 60, spread: 4 }, hrv: { center: Math.log(40), spread: 0.2 }, hrvDisplay: 40 };
    const nights = [
      { date: "2027-03-01", rhr: 70, hrv: 25 },
      { date: "2027-03-02", rhr: 62, hrv: 38 },
      { date: "2027-03-03", rhr: 58, hrv: 44 },
    ];
    expect(effectRowsFor(nightsSince(nights, "2027-03-02"), normal)).toEqual([]);
    const rows = effectRowsFor(nightsSince(nights, "2027-03-01"), normal);
    expect(rows.map((r) => r.change)).toEqual(["0.0 bpm", "+1 ms"]);
  });
});
