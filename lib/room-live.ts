// The real room. Reads every paired band's own nights (read-only) and keeps only what the room
// board shows: a Heart Strain, a top lever and a short strain history per band. No user id is kept.
// Each band gets a salted hash so a viewer's own row can be found without storing who anyone is.

import { createHash } from "node:crypto";
import type { LiveEnv } from "./live";
import { resolveParticipantProfile, type Profile, type ProfileOptions } from "./profile";
import type { MetricId } from "./score";

export type RoomEntry = { id: string; heartStrain: number; topLever: MetricId; series: number[] };
export type RoomSnapshot = { at: string; asked: number; entries: RoomEntry[] };

export const ROOM_SERIES_NIGHTS = 7;
export const ROOM_MAX_AGE_MS = 45 * 60 * 1000;

export function bandId(key: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${key}`).digest("hex").slice(0, 16);
}

/** The last scored nights of one band, oldest first. */
export function strainSeries(profile: Profile): number[] {
  return profile.days.flatMap((d) => (d.score ? [d.score.heartStrain] : [])).slice(-ROOM_SERIES_NIGHTS);
}

export function entryFrom(profile: Profile, id: string): RoomEntry {
  const { score } = profile.morning;
  return { id, heartStrain: score.heartStrain, topLever: score.levers[0].metric, series: strainSeries(profile) };
}

export type RoomBuildOptions = ProfileOptions & { salt: string; batch?: number };

/** One snapshot of the room. Bands that cannot be read or have too few nights are left out, and counted in asked. */
export async function buildLiveRoom(env: LiveEnv, keys: string[], options: RoomBuildOptions): Promise<RoomSnapshot> {
  const unique = [...new Set(keys)];
  const size = options.batch ?? 6;
  const entries: RoomEntry[] = [];
  for (let i = 0; i < unique.length; i += size) {
    const profiles = await Promise.all(unique.slice(i, i + size).map((key) => resolveParticipantProfile(env, key, options)));
    profiles.forEach((profile, j) => {
      if (profile) entries.push(entryFrom(profile, bandId(unique[i + j], options.salt)));
    });
  }
  return { at: (options.now ?? new Date()).toISOString(), asked: unique.length, entries };
}
