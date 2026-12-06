// What one night says about three parts of daily life: recovery, sleep and movement.
// Each signal is read against this band's own normal, never against other people.
// It describes a night. It is not a verdict on a person or a condition.

import { METRICS, type MetricId, type NightScore } from "./score";

export type AreaId = "recovery" | "sleep" | "movement";

export const AREAS: Record<AreaId, { label: string; metrics: MetricId[] }> = {
  recovery: { label: "Recovery", metrics: ["hrv", "rhr", "resp", "spo2", "hrDip"] },
  sleep: { label: "Sleep", metrics: ["sleepDuration", "sleepRegularity"] },
  movement: { label: "Movement", metrics: ["steps"] },
};

/** Half of this band's usual swing. Closer than that to normal counts as normal. */
export const OFF_NORMAL_Z = 0.5;

export type Standing = "better" | "normal" | "off";

/** z is already signed so that above zero is the wrong side of normal. */
export function standingOf(z: number): Standing {
  if (z >= OFF_NORMAL_Z) return "off";
  return z <= -OFF_NORMAL_Z ? "better" : "normal";
}

export type AreaRead = { id: AreaId; label: string; signals: { metric: MetricId; label: string; standing: Standing }[] };

/** The signals this night has, grouped by area. An area with no signal is left out. */
export function areasOf(score: NightScore): AreaRead[] {
  return (Object.keys(AREAS) as AreaId[])
    .map((id) => ({
      id,
      label: AREAS[id].label,
      signals: AREAS[id].metrics
        .filter((metric) => score.z[metric] !== undefined)
        .map((metric) => ({ metric, label: METRICS[metric].label, standing: standingOf(score.z[metric] as number) })),
    }))
    .filter((area) => area.signals.length > 0);
}

export type NightRead = {
  /** Areas where no signal was off this band's normal. */
  strengths: AreaRead[];
  /** Areas with at least one signal off normal, listing only those signals. */
  weak: AreaRead[];
};

/** Splits the night's areas into what held up and what did not. */
export function nightRead(score: NightScore): NightRead {
  const areas = areasOf(score);
  return {
    strengths: areas.filter((area) => area.signals.every((s) => s.standing !== "off")),
    weak: areas
      .filter((area) => area.signals.some((s) => s.standing === "off"))
      .map((area) => ({ ...area, signals: area.signals.filter((s) => s.standing === "off") })),
  };
}
