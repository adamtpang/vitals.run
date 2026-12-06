// A wearable source. Vitals scores nights, not devices: anything that can fill a DayRow per day can drive it.
// Sensor Bio is the first source. An Oura, Whoop or aggregator adapter implements the same two things.

import type { DayRow } from "../fixtures";

export type ReadOptions = { firstDay: string; now?: Date; timeoutMs?: number };

/** One wearer's connection. readDays returns one row per day, oldest first, and throws when it cannot. */
export type WearableReader = { readDays(options: ReadOptions): Promise<DayRow[]> };

export type SourceEnv = Record<string, string | undefined>;

export type WearableSource = {
  /** Stable id, the value of VITALS_WEARABLE. */
  id: string;
  /** What the screens call it, for example "Sensor Bio". */
  label: string;
  /**
   * A reader for one wearer, or null when this source is not configured.
   * userId is the wearer's id on that platform. Without one, the source's default wearer is read.
   * Every call a source makes must be read-only.
   */
  connect(env: SourceEnv, userId?: string): WearableReader | null;
};
