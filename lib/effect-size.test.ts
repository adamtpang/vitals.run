import { describe, expect, it } from "vitest";
import { effectLabel, effectSize } from "./effect-size";

const baseline = { center: 60, spread: 5 };

describe("effectSize", () => {
  it("calls a zero change small with d of 0", () => {
    expect(effectSize([60, 60], baseline)).toEqual({ change: 0, d: 0, label: "small" });
  });

  it("labels by the spec cut points", () => {
    expect(effectSize([61, 61], baseline)?.label).toBe("small");
    expect(effectSize([62.5, 62.5], baseline)?.label).toBe("medium");
    expect(effectSize([64, 64], baseline)?.label).toBe("large");
  });

  it("keeps the sign of the change", () => {
    const effect = effectSize([56, 56], baseline);
    expect(effect?.change).toBe(-4);
    expect(effect?.d).toBeCloseTo(-0.8);
    expect(effect?.label).toBe("large");
  });

  it("returns nothing for fewer than two protocol days", () => {
    expect(effectSize([], baseline)).toBeNull();
    expect(effectSize([64], baseline)).toBeNull();
  });

  it("returns nothing without a spread", () => {
    expect(effectSize([64, 64], { center: 60, spread: 0 })).toBeNull();
  });
});

describe("effectLabel", () => {
  it("uses the absolute value", () => {
    expect(effectLabel(-0.49)).toBe("small");
    expect(effectLabel(-0.5)).toBe("medium");
    expect(effectLabel(0.79)).toBe("medium");
    expect(effectLabel(0.8)).toBe("large");
  });
});
