// The room a screen shows. The real anonymous room when the snapshot has at least five bands,
// otherwise the labeled sample room. A viewer's own row is found by a salted hash, never by a stored id.

import { cacheLife } from "next/cache";
import type { LiveEnv } from "./live";
import type { Profile } from "./profile";
import { roomContext, type RoomContext } from "./room-context";
import { bandId, buildLiveRoom, ROOM_MAX_AGE_MS, type RoomSnapshot } from "./room-live";
import { readRoom, writeRoom } from "./room-store";
import { participantKeys, PRESENTER_KEY } from "./tokens";

export type { RoomContext };

const salt = () => process.env.CRON_SECRET ?? "";

export async function getRoomSnapshot(): Promise<RoomSnapshot | null> {
  "use cache";
  cacheLife("minutes");
  if (process.env.VITALS_DATA_SOURCE !== "live") return null;
  return readRoom();
}

/** The room for a screen. ownKey is "presenter" for the demo, or the viewer's Sensor Bio user id. */
export async function roomFor(profile: Profile, ownKey: string): Promise<RoomContext> {
  const snapshot = await getRoomSnapshot();
  const key = ownKey === PRESENTER_KEY ? process.env.SENSORBIO_USER_ID : ownKey;
  return roomContext(profile, snapshot, key ? bandId(key, salt()) : null);
}

/** Rebuilds the snapshot when it is missing or old. Called by the scheduled check. Read-only against Sensor Bio. */
export async function refreshRoom(env: LiveEnv, now: Date = new Date()): Promise<{ refreshed: boolean; bands?: number }> {
  if (env.VITALS_DATA_SOURCE !== "live") return { refreshed: false };
  const last = await readRoom();
  if (last && now.getTime() - new Date(last.at).getTime() < ROOM_MAX_AGE_MS) return { refreshed: false, bands: last.entries.length };
  const snapshot = await buildLiveRoom(env, participantKeys(), { now, salt: salt() });
  await writeRoom(snapshot);
  return { refreshed: true, bands: snapshot.entries.length };
}
