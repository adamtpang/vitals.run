import { describe, expect, it } from "vitest";
import { OFF_NORMAL_Z, areasOf, nightRead, standingOf } from "./areas";
import { getFixtureProfile } from "./profile";
import type { NightScore } from "./score";

// A made-up night. Only the z values matter here.
const night = (z: NightScore["z"]): NightScore => ({ z, weights: {}, S: 0, heartScore: 50, heartStrain: 50, strained: false, levers: [] });

describe("how a signal stands against the band's own normal", () => {
  it("needs half a usual swing before it counts as off, or as better", () => {
    expect(standingOf(OFF_NORMAL_Z)).toBe("off");
    expect(standingOf(0.49)).toBe("normal");
    expect(standingOf(-0.49)).toBe("normal");
    expect(standingOf(-OFF_NORMAL_Z)).toBe("better");
  });
});

describe("a night read by area", () => {
  it("leaves out an area the band reported nothing for", () => {
    expect(areasOf(night({ hrv: 1.2, steps: -0.2 })).map((a) => a.id)).toEqual(["recovery", "movement"]);
  });

  it("calls an area a strength only when none of its signals is off", () => {
    const read = nightRead(night({ hrv: 1.4, rhr: 0.1, steps: -1, sleepDuration: 0.2 }));
    expect(read.strengths.map((a) => a.id)).toEqual(["sleep", "movement"]);
    expect(read.weak.map((a) => a.id)).toEqual(["recovery"]);
    expect(read.weak[0].signals.map((s) => s.metric)).toEqual(["hrv"]);
  });

  it("can have nothing weak, and can have nothing strong", () => {
    expect(nightRead(night({ hrv: 0, steps: 0 })).weak).toEqual([]);
    expect(nightRead(night({ hrv: 2, steps: 2 })).strengths).toEqual([]);
  });

  it("puts every area of the demo night on exactly one side", () => {
    const { score } = getFixtureProfile().morning;
    const read = nightRead(score);
    const ids = [...read.strengths, ...read.weak].map((a) => a.id);
    expect(ids.sort()).toEqual(areasOf(score).map((a) => a.id).sort());
    expect(new Set(ids).size).toBe(ids.length);
  });
});
