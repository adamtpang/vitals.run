import { describe, expect, it } from "vitest";
import { beatX, isUnbroken, MAX_SECONDS, MIN_BEATS, MIN_SECONDS, sliceBeats, unitScale, variation } from "./beats";
import { PRESENTER_BEATS } from "./beats-data";
import { PRESENTER_SERIES } from "./fixtures";
import { buildProfile, getFixtureProfile, withPresenterBeats } from "./profile";

describe("variation between beats", () => {
  it("is zero when every gap is the same", () => {
    expect(variation([800, 800, 800, 800])).toBe(0);
  });

  it("is the root mean squared change from one gap to the next", () => {
    // changes: +20, -20, +40. squares: 400, 400, 1600. mean 800. root 28.28
    expect(variation([800, 820, 800, 840])).toBe(28.3);
  });

  it("needs at least two gaps", () => {
    expect(variation([800])).toBe(0);
  });
});

describe("picking a slice of a run", () => {
  const run = Array.from({ length: 40 }, (_, i) => ({ t: 1_000_000 + i * 800, gap: 800 }));

  it("re-times the beats from the start of the slice", () => {
    const beats = sliceBeats(run, 1_000_000 + 4000, 10);
    expect(beats).not.toBeNull();
    expect(beats?.[0].at).toBe(0);
    expect(beats?.every((b) => b.at >= 0 && b.at <= 10_000)).toBe(true);
  });

  it("refuses a slice that is too short or too long", () => {
    expect(sliceBeats(run, 1_000_000, MIN_SECONDS - 1)).toBeNull();
    expect(sliceBeats(run, 1_000_000, MAX_SECONDS + 1)).toBeNull();
  });

  it("refuses a slice with too few beats", () => {
    expect(sliceBeats(run.slice(0, MIN_BEATS - 1), 1_000_000, 10)).toBeNull();
  });

  it("refuses a run with a missed beat inside it", () => {
    const broken = run.filter((_, i) => i !== 8);
    expect(sliceBeats(broken, 1_000_000, 10)).toBeNull();
    expect(isUnbroken(broken.slice(0, 12).map((b) => ({ at: b.t - 1_000_000, gap: b.gap })))).toBe(false);
  });
});

describe("layout helpers", () => {
  it("places a moment across the box", () => {
    expect(beatX(0, 15, 300)).toBe(0);
    expect(beatX(7500, 15, 300)).toBe(150);
    expect(beatX(15_000, 15, 300)).toBe(300);
  });

  it("scales samples to 0..1", () => {
    expect(unitScale([10, 20, 30])).toEqual([0, 0.5, 1]);
    expect(unitScale([5, 5])).toEqual([0.5, 0.5]);
  });
});

describe("the saved stretches from the real recording", () => {
  const stretches = [PRESENTER_BEATS.hard, PRESENTER_BEATS.normal].filter((s) => s !== undefined);

  it("has both nights", () => {
    expect(stretches).toHaveLength(2);
  });

  it("obeys the data model", () => {
    for (const s of stretches) {
      expect(s.seconds).toBeGreaterThanOrEqual(MIN_SECONDS);
      expect(s.seconds).toBeLessThanOrEqual(MAX_SECONDS);
      expect(s.beats.length).toBeGreaterThanOrEqual(MIN_BEATS);
      expect(isUnbroken(s.beats)).toBe(true);
      expect(s.samples.length).toBeGreaterThan(s.seconds * s.hz * 0.95);
      expect(s.samples.every((v) => v >= 0 && v <= 1)).toBe(true);
      expect(s.stretchVariation).toBe(variation(s.beats.map((b) => b.gap)));
      expect(s.beats.every((b) => b.at >= 0 && b.at <= s.seconds * 1000)).toBe(true);
    }
  });

  it("shows less variation on the hard night than the normal night", () => {
    expect(PRESENTER_BEATS.hard.stretchVariation).toBeLessThan(PRESENTER_BEATS.normal?.stretchVariation ?? 0);
  });

  it("names nobody and points at no file", () => {
    const text = JSON.stringify(PRESENTER_BEATS);
    expect(text).not.toMatch(/@[a-z0-9-]+\.[a-z]{2,}/i);
    expect(text).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/i);
    expect(text).not.toMatch(/[A-Za-z0-9_-]{22}/);
    expect(text).not.toMatch(/[\\/]|\.zip|\.csv|user_id/i);
    expect(text).not.toMatch(/\d{13,}/);
  });
});

describe("who gets a beat view", () => {
  it("a profile built from a live read carries none", () => {
    const live = buildProfile(PRESENTER_SERIES, { source: "live", syncedAt: "2026-12-05T12:00:00.000Z" });
    expect(live.beats).toBeUndefined();
  });

  it("the presenter's live week carries them only when the night on screen is the recorded night", () => {
    const live = buildProfile(PRESENTER_SERIES, { source: "live", syncedAt: "2026-12-05T12:00:00.000Z" });
    const dressed = withPresenterBeats(live);
    expect(dressed.beats !== undefined).toBe(live.morning.date === PRESENTER_BEATS.hard.night);
    const otherNight = { ...live, morning: { ...live.morning, date: "2026-12-06" } };
    expect(withPresenterBeats(otherNight).beats).toBeUndefined();
  });

  it("the demo profile carries the stretches for its scored night", () => {
    const profile = getFixtureProfile();
    expect(profile.beats).toBe(PRESENTER_BEATS);
    expect(profile.beats?.hard.night).toBe(profile.morning.date);
  });
});
