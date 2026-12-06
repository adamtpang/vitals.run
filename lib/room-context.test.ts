import { describe, expect, it } from "vitest";
import { getFixtureProfile } from "./profile";
import { roomContext } from "./room-context";
import { bandId, type RoomSnapshot } from "./room-live";

const profile = getFixtureProfile();
const entry = (id: string, heartStrain: number) => ({ id, heartStrain, topLever: "hrv" as const, series: [heartStrain - 5, heartStrain] });
const snapshot = (n: number): RoomSnapshot => ({ at: "2026-12-05T15:00:00.000Z", asked: 50, entries: Array.from({ length: n }, (_, i) => entry(`b${i}`, 10 + i * 10)) });

describe("roomContext", () => {
  it("uses the sample room when there is no snapshot", () => {
    const room = roomContext(profile, null, null);
    expect(room.live).toBe(false);
    expect(room.at).toBeUndefined();
    expect(room.view.total).toBe(21);
  });

  it("uses the sample room when fewer than five bands would show", () => {
    expect(roomContext(profile, snapshot(3), null).live).toBe(false);
  });

  it("shows real bands as Band N, calmest first, with the viewer added once", () => {
    const room = roomContext(profile, snapshot(6), null);
    expect(room.live).toBe(true);
    expect(room.asked).toBe(50);
    expect(room.view.total).toBe(7);
    expect(room.view.rows.every((row) => /^Band \d+$/.test(row.label))).toBe(true);
    expect(room.view.rows.filter((row) => row.own)).toHaveLength(1);
  });

  it("does not count the viewer's own band twice", () => {
    const own = bandId("someone", "salt");
    const withOwn: RoomSnapshot = { ...snapshot(6), entries: [...snapshot(6).entries, entry(own, 5)] };
    const room = roomContext(profile, withOwn, own);
    expect(room.view.total).toBe(7);
    expect(room.view.rows.some((row) => !row.own && row.heartStrain === 5)).toBe(false);
  });

  it("never puts a band hash in what the screen gets", () => {
    const room = roomContext(profile, snapshot(6), null);
    expect(JSON.stringify(room)).not.toMatch(/"id"|b\d"/);
  });

  it("gives the share of the room that is calmer than the viewer", () => {
    const room = roomContext(profile, snapshot(6), null);
    const own = profile.morning.score.heartStrain;
    const calmer = snapshot(6).entries.filter((e) => e.heartStrain < own).length;
    expect(room.percentWorse).toBe(Math.round((100 * calmer) / 6));
  });
});
