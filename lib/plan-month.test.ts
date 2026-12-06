import { describe, expect, it } from "vitest";
import { getFixtureProfile } from "./profile";
import { planFor } from "./plan";
import { MONTH_DAYS, checkpoints, monthDays, planDay } from "./plan-month";

const ids = ["a", "b", "c", "d"];

describe("the 30 days of the plan", () => {
  it("counts the start day as day 1", () => {
    expect(planDay("2026-12-06", "2026-12-06")).toBe(1);
    expect(planDay("2026-12-06", "2026-12-08")).toBe(3);
    expect(planDay("2026-12-06", "2027-01-05")).toBe(31);
  });

  it("lays out thirty days from the start, across a month end", () => {
    const days = monthDays("2026-12-06", "2026-12-07", ids, {});
    expect(days).toHaveLength(MONTH_DAYS);
    expect(days[0]).toMatchObject({ date: "2026-12-06", day: 1, state: "past" });
    expect(days[1]).toMatchObject({ date: "2026-12-07", day: 2, state: "today" });
    expect(days[29]).toMatchObject({ date: "2027-01-04", day: 30, state: "ahead" });
  });

  it("fills a day by the share of habits ticked, and never fills a day that has not come", () => {
    const done = {
      "2026-12-06": { a: true, b: true, c: true, d: true },
      "2026-12-07": { a: true },
      "2026-12-09": { a: true, b: true },
    };
    const days = monthDays("2026-12-06", "2026-12-07", ids, done);
    expect(days[0].share).toBe(1);
    expect(days[1].share).toBe(0.25);
    expect(days[3]).toMatchObject({ state: "ahead", share: 0 });
  });
});

describe("when to look", () => {
  const profile = getFixtureProfile();
  const plan = planFor(profile.morning.score, profile.protocol);

  it("groups the plan's habits by how long their trial took, soonest first", () => {
    const marks = checkpoints(plan);
    expect(marks.length).toBeGreaterThan(0);
    expect(marks.map((m) => m.nights)).toEqual([...marks.map((m) => m.nights)].sort((a, b) => a - b));
    const listed = marks.flatMap((m) => m.habits.map((h) => h.id));
    const withTrial = plan.groups.flatMap((g) => g.items).filter((item) => item.when);
    expect(listed.sort()).toEqual(withTrial.map((item) => item.id).sort());
  });

  it("leaves out a habit with no trial behind it", () => {
    expect(checkpoints(plan).flatMap((m) => m.habits.map((h) => h.id))).not.toContain("wear");
  });

  it("puts the whole-plan number between zero and the first target, by arithmetic alone", () => {
    expect(plan.full).toBeLessThanOrEqual(plan.first);
    expect(plan.full).toBeGreaterThanOrEqual(0);
    expect(plan.first).toBeLessThanOrEqual(plan.real);
  });
});
