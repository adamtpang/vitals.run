// Sensor Bio: daily summaries (scores, sleep, steps) over the read-only client in lib/sensorbio.ts.

import { liveConfig, loadLiveRows } from "../live";
import type { WearableSource } from "./types";

export const sensorbio: WearableSource = {
  id: "sensorbio",
  label: "Sensor Bio",
  connect(env, userId) {
    const config = liveConfig(userId ? { ...env, SENSORBIO_USER_ID: userId } : env);
    return config ? { readDays: (options) => loadLiveRows(config, options) } : null;
  },
};
