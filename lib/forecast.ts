// The what-if forecast and the plain-words breakdown of one night's number. Pure, no network.
// A forecast is arithmetic on the score, not a promise: it says what the number would be if a signal
// sat at this band's own normal. It never says an action will get it there.

import type { Profile } from "./profile";
import { heartScoreFromStrain, heartStrain, METRICS, type MetricId, type NightScore } from "./score";

/** Heart Strain for the same night with the named signals back at this band's normal (z of 0). */
export function strainIfNormal(score: NightScore, back: MetricId[]): number {
  let S = 0;
  for (const id of Object.keys(score.z) as MetricId[]) {
    if (back.includes(id)) continue;
    S += (score.weights[id] as number) * (score.z[id] as number);
  }
  return heartStrain(heartScoreFromStrain(S));
}

export type ForecastRow = { metric: MetricId; label: string; from: number; to: number };

/** One row per signal that sat on the wrong side of normal, biggest drop first. */
export function forecastRows(score: NightScore): ForecastRow[] {
  return (Object.keys(score.z) as MetricId[])
    .filter((id) => (score.z[id] as number) > 0)
    .map((metric) => ({ metric, label: METRICS[metric].label, from: score.heartStrain, to: strainIfNormal(score, [metric]) }))
    .sort((a, b) => a.to - b.to);
}

export const SIGNAL_UNIT: Partial<Record<MetricId, string>> = { rhr: "bpm", hrv: "ms", resp: "breaths a min", steps: "steps" };

export function showSignal(metric: MetricId, value: number): string {
  if (metric === "steps") return Math.round(value).toLocaleString("en-US");
  if (metric === "resp") return value.toFixed(1);
  return String(Math.round(value));
}

export type CoachSignal = { label: string; value?: string; normal?: string; z: number; weightPct: number };

/** What the coach needs to explain a number and answer a what-if. Plain data, safe to send to the browser. */
export type CoachContext = { strain: number; signals: CoachSignal[]; forecast: { label: string; to: number }[] };

export function coachContext(profile: Profile): CoachContext {
  const { score, date, baseline } = profile.morning;
  const day = profile.days.find((d) => d.date === date);
  const signals = (Object.keys(score.z) as MetricId[])
    .map((metric) => {
      const base = baseline[metric];
      const raw = day?.[metric as "rhr" | "hrv" | "resp" | "steps"];
      const unit = SIGNAL_UNIT[metric] ? ` ${SIGNAL_UNIT[metric]}` : "";
      return {
        label: METRICS[metric].label,
        value: typeof raw === "number" ? `${showSignal(metric, raw)}${unit}` : undefined,
        normal: base ? showSignal(metric, METRICS[metric].log ? Math.exp(base.b) : base.b) : undefined,
        z: score.z[metric] as number,
        weightPct: Math.round((score.weights[metric] as number) * 100),
        share: (score.z[metric] as number) * (score.weights[metric] as number),
      };
    })
    .sort((a, b) => b.share - a.share)
    .map((signal) => ({ label: signal.label, value: signal.value, normal: signal.normal, z: signal.z, weightPct: signal.weightPct }));
  return { strain: score.heartStrain, signals, forecast: forecastRows(score).map(({ label, to }) => ({ label, to })) };
}
