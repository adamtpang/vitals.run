import { describe, expect, it } from "vitest";
import { chicagoDay, dayRange, liveConfig, scoresFields, sleepFields, stepsByDate } from "./live";

describe("liveConfig", () => {
  it("is off unless the switch, the key and the user id are all set", () => {
    expect(liveConfig({})).toBeNull();
    expect(liveConfig({ VITALS_DATA_SOURCE: "live", SENSORBIO_API_KEY: "k" })).toBeNull();
    expect(liveConfig({ VITALS_DATA_SOURCE: "fixture", SENSORBIO_API_KEY: "k", SENSORBIO_USER_ID: "u" })).toBeNull();
    expect(liveConfig({ VITALS_DATA_SOURCE: "live", SENSORBIO_API_KEY: "k", SENSORBIO_USER_ID: "u" })).toEqual({
      base: "https://api.sensorbio.com",
      key: "k",
      userId: "u",
    });
  });
});

describe("days", () => {
  it("reads the calendar day in Chicago", () => {
    expect(chicagoDay(new Date("2026-12-06T03:00:00Z"))).toBe("2026-12-05");
    expect(chicagoDay(new Date("2026-12-06T07:00:00Z"))).toBe("2026-12-06");
  });

  it("lists days in order and keeps the last ten", () => {
    expect(dayRange("2026-11-29", "2026-12-01")).toEqual(["2026-11-29", "2026-11-30", "2026-12-01"]);
    const long = dayRange("2026-11-01", "2026-12-05");
    expect(long).toHaveLength(10);
    expect(long[9]).toBe("2026-12-05");
    expect(dayRange("2026-12-05", "2026-12-01")).toEqual([]);
  });
});

describe("mappers", () => {
  it("reads scores and drops a sleep score with no sleep", () => {
    expect(scoresFields({ activity: { value: 20 }, recovery: { value: 28 }, sleep: { value: 74, duration_secs: 20640 } })).toEqual({
      recovery: 28,
      sleepScore: 74,
      activity: 20,
      sleepMinutes: 344,
    });
    expect(scoresFields({ activity: { value: 7 }, recovery: { value: 0 }, sleep: { value: 0, duration_secs: 0 } })).toEqual({
      recovery: undefined,
      sleepScore: undefined,
      activity: 7,
      sleepMinutes: undefined,
    });
    expect(scoresFields(null)).toEqual({ recovery: undefined, sleepScore: undefined, activity: undefined, sleepMinutes: undefined });
  });

  it("reads the longest sleep and treats zero as not measured", () => {
    const body = {
      data: [
        { start_timestamp: 100, end_timestamp: 200, biometrics: { resting_bpm: 90, resting_hrv: 10, brpm: 20 } },
        { start_timestamp: 1000, end_timestamp: 9000, biometrics: { resting_bpm: 71.275, resting_hrv: 24.779743, brpm: 15.2734375 } },
      ],
    };
    expect(sleepFields(body)).toEqual({ rhr: 71, hrv: 25, resp: 15.3 });
    expect(sleepFields({ data: [{ start_timestamp: 1, end_timestamp: 2, biometrics: { resting_bpm: 0, resting_hrv: 0, brpm: 0 } }] })).toEqual({
      rhr: undefined,
      hrv: undefined,
      resp: undefined,
    });
    expect(sleepFields({ data: [] })).toEqual({});
  });

  it("reads steps and calories by day", () => {
    const body = {
      metrics: [
        { type: "Calories", timeseries: [{ date: "2026-12-03", value: 111.58 }] },
        { type: "Steps", timeseries: [{ date: "2026-12-03", value: 4055 }, { date: "2026-12-04", value: 0 }] },
        { type: "Duration", timeseries: [{ date: "2026-12-03", value: 2611 }] },
      ],
    };
    const map = stepsByDate(body);
    expect(map.get("2026-12-03")).toEqual({ calories: 112, steps: 4055 });
    expect(map.has("2026-12-04")).toBe(false);
  });
});
