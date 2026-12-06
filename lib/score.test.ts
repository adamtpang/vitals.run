import { describe, expect, it } from "vitest";
import { getFixtureProfile } from "./profile";
import { actionForLever, adherencePercent, protocolFor } from "./protocol";
import {
  METRIC_IDS,
  baselineFromHistory,
  heartScoreFromStrain,
  heartStrain,
  lnHR,
  percentWorseThan,
  rankLevers,
  scoreNight,
  scoreSeries,
  strainWord,
  streakStates,
  weights,
  zScore,
  type Baseline,
  type MetricId,
  type Night,
  type NightScore,
  type NightValues,
} from "./score";

// A baseline per metric with spread 1 in engine units, so a value of b + d * k gives z = k.
const B: Record<MetricId, Baseline> = {
  rhr: { b: 60, s: 4 },
  hrv: { b: Math.log(50), s: 0.2 },
  spo2: { b: 2, s: 1 },
  resp: { b: 14, s: 1 },
  sleepDuration: { b: 450, s: 40 },
  sleepRegularity: { b: 1380, s: 40 },
  steps: { b: 8000, s: 2000 },
  hrDip: { b: 0.2, s: 0.04 },
};

/** Values that sit exactly k spreads on the adverse side of B for every metric. */
function adverse(k: number): NightValues {
  return {
    rhr: 60 + 4 * k,
    hrv: Math.exp(Math.log(50) - 0.2 * k),
    spo2: 2 + k,
    resp: 14 + k,
    sleepDuration: 450 - 40 * k,
    sleepRegularity: 1380 + 40 * k,
    steps: 8000 - 2000 * k,
    hrDip: 0.2 - 0.04 * k,
  };
}

describe("weights", () => {
  const memo: Record<MetricId, number> = {
    rhr: 0.081,
    hrv: 0.175,
    spo2: 0.085,
    resp: 0.132,
    sleepDuration: 0.087,
    sleepRegularity: 0.101,
    steps: 0.168,
    hrDip: 0.171,
  };

  it("match the memo table within 0.002 and sum to 1", () => {
    const w = weights();
    let sum = 0;
    for (const id of METRIC_IDS) {
      expect(Math.abs((w[id] as number) - memo[id])).toBeLessThan(0.002);
      sum += w[id] as number;
    }
    expect(sum).toBeCloseTo(1, 10);
  });

  it("use 1 / 0.75 exactly for steps", () => {
    expect(lnHR("steps")).toBeCloseTo(Math.log(1 / 0.75), 12);
  });
});

describe("z score", () => {
  it("clips to 3 for a 10 SD adverse value", () => {
    expect(zScore("rhr", 60 + 4 * 10, B.rhr)).toBe(3);
  });

  it("is 0 for a favorable shift", () => {
    expect(zScore("rhr", 50, B.rhr)).toBe(0);
    expect(zScore("hrv", 80, B.hrv)).toBe(0);
  });

  it("applies the spread floor", () => {
    expect(zScore("rhr", 62, { b: 60, s: 0 })).toBe(1); // floor is 2 bpm
  });

  it("counts a sleep timing shift in either direction", () => {
    expect(zScore("sleepRegularity", 1380 - 40, B.sleepRegularity)).toBe(1);
    expect(zScore("sleepRegularity", 1380 + 40, B.sleepRegularity)).toBe(1);
  });
});

describe("baseline", () => {
  it("uses the log of HRV before the median", () => {
    const baseline = baselineFromHistory("hrv", [20, 40, 80]) as Baseline;
    expect(baseline.b).toBeCloseTo(Math.log(40), 12);
    expect(baseline.s).toBeCloseTo(1.4826 * Math.log(2), 12);
  });

  it("needs 3 prior nights", () => {
    expect(baselineFromHistory("rhr", [60, 61])).toBeNull();
    expect(baselineFromHistory("rhr", [60, 61, 62])).not.toBeNull();
  });

  it("uses only the last 14 nights", () => {
    const prior = [...Array(5).fill(200), ...Array(14).fill(60)];
    expect((baselineFromHistory("rhr", prior) as Baseline).b).toBe(60);
  });
});

describe("night score", () => {
  it("is S = 0 and Heart Score 100 when nothing is adverse", () => {
    const score = scoreNight(adverse(0), B) as NightScore;
    expect(score.S).toBeCloseTo(0, 10);
    expect(score.heartScore).toBe(100);
  });

  it("is S = 1 and Heart Score 33 when every metric is 1 SD adverse", () => {
    const score = scoreNight(adverse(1), B) as NightScore;
    expect(score.S).toBeCloseTo(1, 10);
    expect(score.heartScore).toBe(33);
  });

  it("maps S = 0.75 to 50 and S = 3 to 0", () => {
    expect(heartScoreFromStrain(0.75)).toBe(50);
    expect(heartScoreFromStrain(3)).toBe(0);
    expect((scoreNight(adverse(3), B) as NightScore).heartScore).toBe(0);
  });

  it("drops a missing metric and renormalizes", () => {
    const values = adverse(1);
    delete values.spo2;
    delete values.hrDip;
    const score = scoreNight(values, B) as NightScore;
    expect(score.z.spo2).toBeUndefined();
    expect(Object.values(score.weights).reduce((a, b) => a + (b as number), 0)).toBeCloseTo(1, 10);
    expect(score.S).toBeCloseTo(1, 10);
  });

  it("gives no score with fewer than 4 metrics", () => {
    expect(scoreNight({ rhr: 70, hrv: 30, resp: 15 }, B)).toBeNull();
  });

  it("gives no score with fewer than 3 prior nights in strict mode", () => {
    const night = (date: string): Night => ({ date, values: adverse(0) });
    const scores = scoreSeries([night("d1"), night("d2"), night("d3"), night("d4")]);
    expect(scores.slice(0, 3)).toEqual([null, null, null]);
    expect(scores[3]).not.toBeNull();
  });

  it("is strained when S >= 0.75", () => {
    expect((scoreNight(adverse(0.75), B) as NightScore).strained).toBe(true);
    expect((scoreNight(adverse(0.7), B) as NightScore).strained).toBe(false);
  });

  it("is strained when two metrics have z >= 2 even if S < 0.75", () => {
    const values = { ...adverse(0), rhr: 60 + 4 * 2, sleepDuration: 450 - 40 * 2 };
    const score = scoreNight(values, B) as NightScore;
    expect(score.S).toBeLessThan(0.75);
    expect(score.strained).toBe(true);
  });

  it("always returns an integer Heart Score from 0 to 100", () => {
    for (let k = 0; k <= 3; k += 0.07) {
      const score = scoreNight(adverse(k), B) as NightScore;
      expect(Number.isInteger(score.heartScore)).toBe(true);
      expect(score.heartScore).toBeGreaterThanOrEqual(0);
      expect(score.heartScore).toBeLessThanOrEqual(100);
    }
  });

  it("defines Heart Strain as 100 minus Heart Score", () => {
    expect(heartStrain(28)).toBe(72);
    const score = scoreNight(adverse(1), B) as NightScore;
    expect(score.heartStrain).toBe(100 - score.heartScore);
  });
});

describe("levers", () => {
  it("rank by z * ln(HR), not the raw z", () => {
    // Resting HR has the larger z, but HRV has the larger ln(HR).
    const levers = rankLevers({ rhr: 2, hrv: 1.2, steps: 0, resp: 0 }, weights(["rhr", "hrv", "steps", "resp"]));
    expect(levers[0].metric).toBe("hrv");
    expect(levers[1].metric).toBe("rhr");
  });

  it("fill short lists with the highest-weight metric near baseline", () => {
    const levers = rankLevers({ rhr: 1, hrv: 0, steps: 0, resp: 0 }, weights(["rhr", "hrv", "steps", "resp"]));
    expect(levers.map((l) => l.metric)).toEqual(["rhr", "hrv", "steps"]);
    expect(levers.map((l) => l.nearBaseline)).toEqual([false, true, true]);
  });
});

describe("streaks", () => {
  // A 20-night synthetic wearer, used only here. Calm nights sit on the baseline.
  const calm = (): NightScore => scoreNight(adverse(0), B) as NightScore;
  const hard = (): NightScore => scoreNight(adverse(1.2), B) as NightScore;
  const middling = (): NightScore => scoreNight(adverse(0.6), B) as NightScore;

  it("set a watch after 2 strained nights and a nudge after 3", () => {
    const nights = [calm(), calm(), calm(), hard(), hard(), hard(), ...Array(14).fill(calm())];
    expect(nights).toHaveLength(20);
    const states = streakStates(nights);
    expect(states[3]).toBe("none");
    expect(states[4]).toBe("watch");
    expect(states[5]).toBe("nudge");
  });

  it("reset on a gap night", () => {
    const states = streakStates([calm(), calm(), calm(), hard(), hard(), null, hard(), hard()]);
    expect(states[4]).toBe("watch");
    expect(states[5]).toBe("none");
    expect(states[6]).toBe("none");
    expect(states[7]).toBe("watch");
  });

  it("clear after 2 nights with S < 0.5, not after one", () => {
    const states = streakStates([calm(), calm(), calm(), hard(), hard(), hard(), middling(), calm(), calm()]);
    expect(states[5]).toBe("nudge");
    expect(states[6]).toBe("nudge");
    expect(states[7]).toBe("nudge");
    expect(states[8]).toBe("none");
  });

  it("hold the nudge until 5 nights are scored", () => {
    const states = streakStates([hard(), hard(), hard(), hard(), hard()]);
    expect(states[2]).toBe("watch");
    expect(states[4]).toBe("nudge");
  });
});

describe("room percent", () => {
  it("counts bands with a strictly lower strain", () => {
    expect(percentWorseThan(72, [10, 72, 80, 50])).toBe(50);
    expect(percentWorseThan(72, [])).toBeNull();
  });
});

describe("protocol", () => {
  it("is exactly four actions", () => {
    expect(protocolFor(["hrv", "resp", "rhr"]).map((a) => a.id)).toEqual(["no-late", "wake", "no-hard", "wear"]);
    expect(protocolFor(["steps"]).map((a) => a.id)).toEqual(["wake", "lights-out", "steps", "wear"]);
    expect(protocolFor(["sleepDuration"]).map((a) => a.id)).toEqual(["wake", "lights-out", "no-caffeine", "wear"]);
  });

  it("falls back when no lever matches", () => {
    expect(protocolFor(["spo2", "hrDip"]).map((a) => a.id)).toEqual(["lights-out", "wake", "steps", "wear"]);
  });

  it("gives each lever one action and computes adherence", () => {
    // No trial was found for breathing rate, so it gets no habit of its own.
    expect(actionForLever("resp").id).toBe("wear");
    expect(actionForLever("hrv").id).toBe("no-late");
    expect(adherencePercent(protocolFor(["hrv", "rhr"]), { "no-late": true, wake: true })).toBe(50);
  });
});

describe("fixture", () => {
  const profile = getFixtureProfile();

  it("opens on Heart Strain 72, higher than 80% of other bands", () => {
    expect(profile.morning.score.heartScore).toBe(28);
    expect(profile.morning.score.heartStrain).toBe(72);
    expect(profile.room.percentWorse).toBe(80);
  });

  it("ranks the levers from the numbers and prescribes four actions", () => {
    expect(profile.morning.score.levers.map((l) => l.metric)).toEqual(["hrv", "resp", "rhr"]);
    expect(profile.protocol).toHaveLength(4);
  });

  it("flags the short baseline from the three-day move", () => {
    expect(profile.shortBaselineFlag).toBe(true);
  });
});

describe("the one-word state", () => {
  it("calls the demo night strained", () => {
    expect(strainWord(getFixtureProfile().morning.score.heartStrain)).toBe("Strained");
  });

  it("uses the same bands as the ring colour", () => {
    expect(strainWord(0)).toBe("Steady");
    expect(strainWord(33)).toBe("Steady");
    expect(strainWord(34)).toBe("Raised");
    expect(strainWord(66)).toBe("Raised");
    expect(strainWord(67)).toBe("Strained");
    expect(strainWord(100)).toBe("Strained");
  });
});
