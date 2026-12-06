import { describe, expect, it } from "vitest";
import { isMedicalQuestion } from "./coach";
import { cleanHistory, coachFacts, coachSystemPrompt, violatesRules } from "./coach-model";
import { coachContext } from "./forecast";
import { getFixtureProfile } from "./profile";

const profile = getFixtureProfile();
const levers = profile.morning.score.levers.filter((l) => !l.nearBaseline).map((l) => l.metric);
const facts = coachFacts(coachContext(profile), levers, profile.protocol);

describe("what the model coach is told", () => {
  it("carries the number, the what-if and the plan", () => {
    expect(facts).toContain(`Heart Recovery for this night: ${100 - profile.morning.score.heartStrain}`);
    expect(facts).toMatch(/becomes \d+/);
    expect(facts).toContain(profile.protocol[0].line);
  });

  it("names nobody: no email, no id, no token", () => {
    const prompt = coachSystemPrompt(facts);
    expect(prompt).not.toMatch(/@[a-z0-9-]+\.[a-z]{2,}/i);
    expect(prompt).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/i);
    expect(prompt).not.toMatch(/[a-f0-9]{64}/);
  });

  it("states the hard limits", () => {
    const prompt = coachSystemPrompt(facts);
    expect(prompt).toMatch(/not a diagnosis/);
    expect(prompt).toMatch(/contact a clinician/);
  });
});

describe("checks on what the model says", () => {
  it("rejects diagnostic and medicine lines", () => {
    for (const line of [
      "It sounds like you might have atrial fibrillation.",
      "You are going to have a heart attack if this continues.",
      "You could stop taking your statin for a week.",
      "Your risk is about 30 percent.",
    ]) {
      expect(violatesRules(line), line).toBe(true);
    }
  });

  it("sends more medical questions to a clinician before any model call", () => {
    for (const q of ["Do I have sleep apnea?", "Is this a heart condition?", "Should I take a magnesium supplement?"]) {
      expect(isMedicalQuestion(q), q).toBe(true);
    }
    for (const q of ["Why did I get this number?", "What if I fix my top lever?", "What should I do tonight?"]) {
      expect(isMedicalQuestion(q), q).toBe(false);
    }
  });

  it("allows a plain wellness answer", () => {
    expect(violatesRules("Your overnight HRV was 25 against your normal of 45. If it returns to your normal, the number becomes 32. That is arithmetic, not a promise.")).toBe(false);
  });
});

describe("history from the browser", () => {
  it("keeps the last four turns and clamps them", () => {
    const raw = Array.from({ length: 9 }, (_, i) => ({ question: `q${i}`.padEnd(500, "x"), answer: "a".repeat(5000) }));
    const cleaned = cleanHistory(raw);
    expect(cleaned).toHaveLength(4);
    expect(cleaned[0].question.length).toBe(240);
    expect(cleaned[0].answer.length).toBe(900);
  });

  it("drops anything that is not a turn", () => {
    expect(cleanHistory("nope")).toEqual([]);
    expect(cleanHistory([{ question: 1 }, null])).toEqual([]);
  });
});

describe("interview answers in the coach's facts", () => {
  const context = coachContext(profile);

  it("leaves the facts exactly as they were when there are no answers", () => {
    expect(coachFacts(context, levers, profile.protocol, undefined, [])).toBe(facts);
    expect(facts).not.toContain("told Vitals");
  });

  it("adds the answers as the person's own words, with the limits on age and gender", () => {
    const withAnswers = coachFacts(context, levers, profile.protocol, undefined, ["Age: 30 to 44", "Says they already have: no evening alcohol"]);
    expect(withAnswers.startsWith(facts)).toBe(true);
    expect(withAnswers).toContain("- Age: 30 to 44");
    expect(withAnswers).toContain("- Says they already have: no evening alcohol");
    expect(withAnswers).toContain("not measured by the band");
    expect(withAnswers).toContain("never compare them to people of their age or gender");
    expect(withAnswers).toContain("do not change the number");
    expect(withAnswers).toContain("Mention at most one of their answers");
    expect(withAnswers).toContain("Never turn an answer into a target");
    expect(withAnswers).toContain("The only recommendations are the game plan lines above");
  });
});
