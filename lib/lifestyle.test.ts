import { describe, expect, it } from "vitest";
import { ABOUT, ALL, QUESTIONS, SKIP, answeredAll, cleanAnswers, coachLines, habitsAlready, lifestyleRead, nextQuestion, personalPlan, previousQuestion } from "./lifestyle";
import { planFor } from "./plan";
import { getFixtureProfile } from "./profile";
import { ACTION_IDS } from "./protocol";

const profile = getFixtureProfile();
const plan = planFor(profile.morning.score, profile.protocol);
const ids = (p: typeof plan) => p.groups.flatMap((g) => g.items.map((i) => i.id));

describe("the five questions", () => {
  it("are five, each about a real habit and with its own already-doing answer", () => {
    expect(QUESTIONS).toHaveLength(5);
    for (const q of QUESTIONS) {
      expect(ACTION_IDS).toContain(q.habit);
      expect(q.options.map((o) => o.id)).toContain(q.already);
    }
    expect(new Set(QUESTIONS.map((q) => q.habit)).size).toBe(5);
  });

  it("walks them in order and knows when they are done", () => {
    expect(nextQuestion({})?.id).toBe("age");
    expect(nextQuestion({ age: "30-44" })?.id).toBe("gender");
    expect(nextQuestion({ age: "30-44", gender: SKIP })?.id).toBe("alcohol");
    expect(nextQuestion({ age: "30-44", gender: SKIP, alcohol: "never" })?.id).toBe("caffeine");
    const habits = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options[1].id]));
    expect(answeredAll(habits)).toBe(false);
    const all = Object.fromEntries(ALL.map((q) => [q.id, q.options[1].id]));
    expect(answeredAll(all)).toBe(true);
    expect(nextQuestion(all)).toBeNull();
  });

  it("asks age and gender first, each with a way not to say", () => {
    expect(ABOUT.map((q) => q.id)).toEqual(["age", "gender"]);
    expect(ALL.slice(0, 2)).toEqual(ABOUT);
    for (const q of ABOUT) expect(q.options.map((o) => o.id)).toContain(SKIP);
  });

  it("goes back to the last answered question before this one", () => {
    expect(previousQuestion({}, ALL[0])).toBeNull();
    expect(previousQuestion({ age: SKIP }, ALL[1])?.id).toBe("age");
    // Someone who answered the five habit questions before age and gender existed: nothing comes before age.
    const habits = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options[1].id]));
    expect(previousQuestion(habits, ALL[0])).toBeNull();
    expect(previousQuestion({ ...habits, age: "45-59" }, ALL[1])?.id).toBe("age");
  });

  it("drops anything in storage that is not a known answer", () => {
    expect(cleanAnswers({ alcohol: "never", caffeine: "gallons", extra: "x", training: 3 })).toEqual({ alcohol: "never" });
    expect(cleanAnswers("nonsense")).toEqual({});
    expect(cleanAnswers(null)).toEqual({});
  });
});

describe("fitting the plan to the answers", () => {
  it("leaves the plan alone with no answers, or when nothing is already done", () => {
    expect(personalPlan(plan, {}).plan).toBe(plan);
    expect(personalPlan(plan, { alcohol: "often", schedule: "varies" }).plan).toBe(plan);
  });

  it("takes out a habit the person already does, and lists it as already theirs", () => {
    expect(ids(plan)).toContain("no-late");
    const fitted = personalPlan(plan, { alcohol: "never" });
    expect(ids(fitted.plan)).not.toContain("no-late");
    expect(fitted.already.map((i) => i.id)).toEqual(["no-late"]);
    expect(ids(fitted.plan)).toHaveLength(ids(plan).length - 1);
  });

  it("never changes the number, and aims the first target at the biggest signal that still has a habit", () => {
    const fitted = personalPlan(plan, { alcohol: "never", schedule: "steady" }).plan;
    expect([fitted.real, fitted.full]).toEqual([plan.real, plan.full]);
    const top = fitted.groups[0].signal;
    expect(top?.metric).not.toBe(plan.groups[0].signal?.metric);
    expect(fitted.first).toBe(plan.real - (top?.points ?? 0));
    // One habit gone but its signal still covered: the first target does not move.
    expect(personalPlan(plan, { alcohol: "never" }).plan.first).toBe(plan.first);
    expect(fitted.groups.every((g) => g.items.length > 0)).toBe(true);
  });

  it("ignores an already-done habit that was not in this plan", () => {
    expect(ids(plan)).not.toContain("steps");
    expect(personalPlan(plan, { activity: "active" }).plan).toBe(plan);
    expect(habitsAlready({ activity: "active" })).toEqual(["steps"]);
  });
});

describe("reading the answers back", () => {
  it("separates what the person already does from the rest, in their own words", () => {
    const read = lifestyleRead({ alcohol: "never", caffeine: "often" });
    expect(read.strengths).toEqual(["No evening alcohol"]);
    expect(read.open).toEqual(["Do you have caffeine after 2 PM: most days"]);
    expect(read.about).toEqual([]);
  });

  it("reads age and gender back, and leaves out prefer not to say", () => {
    expect(lifestyleRead({ age: "30-44", gender: "woman" }).about).toEqual(["Age: 30 to 44", "Gender: woman"]);
    expect(lifestyleRead({ age: SKIP, gender: "man" }).about).toEqual(["Gender: man"]);
  });

  it("gives the coach plain lines, and none for prefer not to say or no answers", () => {
    expect(coachLines({})).toEqual([]);
    expect(coachLines({ age: SKIP, gender: SKIP })).toEqual([]);
    expect(coachLines({ age: "30-44", alcohol: "never", caffeine: "often" })).toEqual([
      "Age: 30 to 44",
      "Says they already have: no evening alcohol",
      "Do you have caffeine after 2 PM: most days",
    ]);
  });

  it("never lets age or gender touch the plan", () => {
    expect(personalPlan(plan, { age: "60-plus", gender: "woman" }).plan).toBe(plan);
    expect(habitsAlready({ age: "60-plus", gender: "man" })).toEqual([]);
  });
});
