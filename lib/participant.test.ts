import { describe, expect, it } from "vitest";
import { PRESENTER_SERIES, type DayRow } from "./fixtures";
import { PRESENTER_BEATS } from "./beats-data";
import { crashRows, effectRows } from "./experiment-effects";
import { buildParticipantProfile, buildProfile, getFixtureProfile, resolveParticipantProfile, withPresenterBeats } from "./profile";

// Two made-up bands. Neither is a recording of anyone.
const calm: DayRow[] = [
  { date: "2026-11-29", rhr: 52, hrv: 80, resp: 12.0, steps: 9000 },
  { date: "2026-11-30", rhr: 53, hrv: 78, resp: 12.2, steps: 8000 },
  { date: "2026-12-01", rhr: 51, hrv: 82, resp: 12.1, steps: 9500 },
  { date: "2026-12-02", rhr: 52, hrv: 79, resp: 12.0, steps: 8800 },
  { date: "2026-12-03", rhr: 52, hrv: 81, resp: 12.1, steps: 9100 },
];
const hardLastNight: DayRow[] = [...calm.slice(0, 4), { date: "2026-12-03", rhr: 66, hrv: 40, resp: 15.5, steps: 1200 }];

describe("a paired participant's profile", () => {
  it("scores the latest night against that band's own earlier nights", () => {
    const profile = buildParticipantProfile(hardLastNight, { syncedAt: "2026-12-03T14:00:00.000Z" });
    expect(profile.source).toBe("live");
    expect(profile.morning.date).toBe("2026-12-03");
    expect(profile.morning.title).toBe("Latest night, Dec 3");
    expect(profile.morning.score.heartStrain).toBeGreaterThan(50);
    expect(profile.baselineDisplay.rhr).toBe(52);
    expect(profile.baselineDisplay.hrv).toBeGreaterThanOrEqual(79);
  });

  it("gives two bands two different scores", () => {
    const a = buildParticipantProfile(calm, { syncedAt: "2026-12-03T14:00:00.000Z" });
    const b = buildParticipantProfile(hardLastNight, { syncedAt: "2026-12-03T14:00:00.000Z" });
    expect(a.morning.score.heartStrain).toBeLessThan(b.morning.score.heartStrain);
  });

  it("carries nothing from the presenter series", () => {
    const profile = buildParticipantProfile(hardLastNight, { syncedAt: "2026-12-03T14:00:00.000Z" });
    const presenter = getFixtureProfile();
    expect(profile.crashNights).toEqual([]);
    expect(profile.crashDays).toEqual([]);
    expect(crashRows(profile.days, profile)).toEqual([]);
    expect(profile.baselineDisplay).not.toEqual(presenter.baselineDisplay);
    expect(profile.days.some((d) => d.rhr === 64 && d.hrv === 45)).toBe(false);
  });

  it("shows experiment days with no sync as pending, and no effect until they sync", () => {
    const profile = buildParticipantProfile(hardLastNight, { syncedAt: "2026-12-03T14:00:00.000Z" });
    expect(profile.pendingDays.length).toBeGreaterThan(0);
    expect(effectRows(profile.days.filter((d) => d.score), profile)).toEqual([]);
  });

  it("refuses to score a band with too few nights", () => {
    expect(() => buildParticipantProfile(calm.slice(0, 3), { syncedAt: "2026-12-03T14:00:00.000Z" })).toThrow();
  });

  it("is null, never the presenter's numbers, when live mode is off", async () => {
    expect(await resolveParticipantProfile({}, "some-user")).toBeNull();
    expect(await resolveParticipantProfile({ VITALS_DATA_SOURCE: "fixture", SENSORBIO_API_KEY: "k" }, "some-user")).toBeNull();
  });
});

describe("the night with the pulse recording", () => {
  // Made-up nights after the recorded one, to stand in for newer syncs. The second is worse than the recorded night.
  const later: DayRow[] = [
    { date: "2026-12-04", rhr: 50, hrv: 85, resp: 12.0, steps: 9000 },
    { date: "2026-12-05", rhr: 84, hrv: 18, resp: 17.5, steps: 400 },
  ];

  it("stays the opening night after a worse night syncs, and keeps its beats", () => {
    const rows = [...PRESENTER_SERIES, ...later];
    const pinned = withPresenterBeats(buildProfile(rows, { source: "live", morning: PRESENTER_BEATS.hard.night }));
    expect(pinned.morning.date).toBe(PRESENTER_BEATS.hard.night);
    expect(pinned.beats).toBe(PRESENTER_BEATS);
  });

  it("opens on the worst night, with no beats, when nothing is pinned", () => {
    const rows = [...PRESENTER_SERIES, ...later];
    const latest = withPresenterBeats(buildProfile(rows, { source: "live" }));
    expect(latest.morning.date).toBe("2026-12-05");
    expect(latest.beats).toBeUndefined();
  });
});
