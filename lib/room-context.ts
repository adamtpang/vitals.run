// Pure: the room one viewer sees, from a snapshot. No network, no cache, so tests and evals can call it.

import { ROOM_BANDS, type RoomBand } from "./fixtures";
import type { Profile } from "./profile";
import { K_ANON, roomView, type RoomView } from "./room";
import { strainSeries, type RoomSnapshot } from "./room-live";
import { percentWorseThan } from "./score";

export type RoomContext = {
  /** True when the rows are real bands from the Sensor Bio organization. False for the sample room. */
  live: boolean;
  /** When the real room was last read, and how many bands were asked. */
  at?: string;
  asked?: number;
  view: RoomView;
  percentWorse: number | null;
};

/**
 * ownId is the viewer's salted band hash, when they have one. Their own row is taken out of the snapshot
 * and put back from their own profile, so the room and the number screen always agree.
 * With fewer than five bands in all, nothing real is shown and the labeled sample room is used.
 */
export function roomContext(profile: Profile, snapshot: RoomSnapshot | null, ownId: string | null): RoomContext {
  const { score } = profile.morning;
  const own = { heartStrain: score.heartStrain, topLever: score.levers[0].metric, series: strainSeries(profile) };
  const others = snapshot?.entries.filter((entry) => entry.id !== ownId) ?? [];
  const live = others.length + 1 >= K_ANON;
  const bands: RoomBand[] = live
    ? [...others]
        .sort((a, b) => a.heartStrain - b.heartStrain)
        .map((entry, i) => ({ label: `Band ${i + 1}`, heartStrain: entry.heartStrain, topLever: entry.topLever, series: entry.series }))
    : ROOM_BANDS;
  return {
    live,
    ...(live && snapshot ? { at: snapshot.at, asked: snapshot.asked } : {}),
    view: roomView(bands, own),
    percentWorse: percentWorseThan(
      own.heartStrain,
      bands.map((b) => b.heartStrain),
    ),
  };
}
