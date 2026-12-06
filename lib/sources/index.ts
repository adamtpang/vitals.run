// The wearable Vitals reads from. One at a time, picked by VITALS_WEARABLE. Sensor Bio when it is not set.
// To add a device, write a WearableSource in this folder and list it here. docs/wearables.md has the steps.

import { sensorbio } from "./sensorbio";
import type { SourceEnv, WearableSource } from "./types";

export const SOURCES: Record<string, WearableSource> = { [sensorbio.id]: sensorbio };
export const DEFAULT_SOURCE = sensorbio;

export function activeSource(env: SourceEnv): WearableSource {
  return SOURCES[env.VITALS_WEARABLE?.trim() || DEFAULT_SOURCE.id] ?? DEFAULT_SOURCE;
}

export type { ReadOptions, SourceEnv, WearableReader, WearableSource } from "./types";
