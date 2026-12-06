// Vitals scoring engine. Pure TypeScript, no network imports.
// Model: docs/context/heart-evidence.md section 2 and docs/product-spec.md section 6.
// This is a wellness strain index. It is not a validated risk score and not a diagnosis.

import { citation } from "./citations";

export type MetricId =
  | "rhr"
  | "hrv"
  | "spo2"
  | "resp"
  | "sleepDuration"
  | "sleepRegularity"
  | "steps"
  | "hrDip";

export type MetricDef = {
  id: MetricId;
  label: string;
  /** +1 when higher is worse, -1 when lower is worse. */
  d: 1 | -1;
  sFloor: number;
  citationId: string;
  /** HRV is log-transformed before the median and the MAD. */
  log?: boolean;
  /** Sleep regularity is the absolute shift from baseline, so both directions are adverse. */
  absolute?: boolean;
};

export const METRICS: Record<MetricId, MetricDef> = {
  rhr: { id: "rhr", label: "Resting heart rate", d: 1, sFloor: 2, citationId: "aune-2017" },
  hrv: { id: "hrv", label: "Overnight HRV", d: -1, sFloor: 0.1, citationId: "hillebrand-2013", log: true },
  spo2: { id: "spo2", label: "Overnight oxygen", d: 1, sFloor: 1, citationId: "trzepizur-2022" },
  resp: { id: "resp", label: "Breathing rate", d: 1, sFloor: 0.5, citationId: "baumert-2019" },
  sleepDuration: { id: "sleepDuration", label: "Sleep length", d: -1, sFloor: 30, citationId: "itani-2017" },
  sleepRegularity: {
    id: "sleepRegularity",
    label: "Sleep timing",
    d: 1,
    sFloor: 30,
    citationId: "chaput-2025",
    absolute: true,
  },
  steps: { id: "steps", label: "Steps", d: -1, sFloor: 1000, citationId: "ding-2025" },
  hrDip: { id: "hrDip", label: "Nighttime heart-rate drop", d: -1, sFloor: 0.02, citationId: "cuspidi-2018" },
};

export const METRIC_IDS = Object.keys(METRICS) as MetricId[];

/** Adverse-direction ratio. Steps use the inverse of the protective ratio, 1 / 0.75 exactly. */
export function adverseHR(id: MetricId): number {
  const hr = citation(METRICS[id].citationId).hr;
  return hr < 1 ? 1 / hr : hr;
}

export function lnHR(id: MetricId): number {
  return Math.log(adverseHR(id));
}

function rawWeight(id: MetricId): number {
  return lnHR(id) * citation(METRICS[id].citationId).q;
}

/** Weights over the metrics that are present, renormalized to sum to 1. */
export function weights(present: MetricId[] = METRIC_IDS): Partial<Record<MetricId, number>> {
  const total = present.reduce((sum, id) => sum + rawWeight(id), 0);
  const out: Partial<Record<MetricId, number>> = {};
  for (const id of present) out[id] = rawWeight(id) / total;
  return out;
}

export type Baseline = { b: number; s: number };
export type NightValues = Partial<Record<MetricId, number>>;
export type Night = { date: string; values: NightValues };

function median(xs: number[]): number {
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function transform(id: MetricId, x: number): number {
  return METRICS[id].log ? Math.log(x) : x;
}

export const MIN_PRIOR_NIGHTS = 3;
export const BASELINE_WINDOW = 14;
export const MIN_METRICS = 4;
export const STRAINED_S = 0.75;
// Guards the threshold comparisons against floating point noise.
const EPS = 1e-9;

/**
 * Personal baseline from nights before the one being scored.
 * Median of the last 14 values, spread of 1.4826 * MAD. Null with fewer than 3 prior nights.
 * The spread floor is applied in zScore, not here.
 */
export function baselineFromHistory(id: MetricId, prior: number[]): Baseline | null {
  if (prior.length < MIN_PRIOR_NIGHTS) return null;
  const xs = prior.slice(-BASELINE_WINDOW).map((x) => transform(id, x));
  const b = median(xs);
  const s = 1.4826 * median(xs.map((x) => Math.abs(x - b)));
  return { b, s };
}

/** Adverse-direction z, clipped to 0..3. A better-than-baseline night is 0, not negative. */
export function zScore(id: MetricId, x: number, baseline: Baseline): number {
  const def = METRICS[id];
  const delta = transform(id, x) - baseline.b;
  const spread = Math.max(baseline.s, def.sFloor);
  const z = def.absolute ? Math.abs(delta) / spread : (def.d * delta) / spread;
  return Math.min(3, Math.max(0, z));
}

export function heartScoreFromStrain(S: number): number {
  const score = Math.round(100 * (1 - Math.min(S, 1.5) / 1.5));
  return Math.min(100, Math.max(0, score));
}

export function heartStrain(heartScore: number): number {
  return 100 - heartScore;
}

export type Lever = {
  metric: MetricId;
  z: number;
  impact: number;
  weight: number;
  /** True when this slot was filled by weight because fewer than three metrics were adverse. */
  nearBaseline: boolean;
};

export type NightScore = {
  z: Partial<Record<MetricId, number>>;
  weights: Partial<Record<MetricId, number>>;
  S: number;
  heartScore: number;
  heartStrain: number;
  strained: boolean;
  levers: Lever[];
};

/** Score one night against baselines. Null when fewer than 4 metrics have a value and a baseline. */
export function scoreNight(
  values: NightValues,
  baselines: Partial<Record<MetricId, Baseline>>,
): NightScore | null {
  const present = METRIC_IDS.filter((id) => values[id] !== undefined && baselines[id] !== undefined);
  if (present.length < MIN_METRICS) return null;

  const w = weights(present);
  const z: Partial<Record<MetricId, number>> = {};
  let S = 0;
  for (const id of present) {
    z[id] = zScore(id, values[id] as number, baselines[id] as Baseline);
    S += (w[id] as number) * (z[id] as number);
  }

  const highZ = present.filter((id) => (z[id] as number) >= 2 - EPS).length;
  const heartScore = heartScoreFromStrain(S);
  return {
    z,
    weights: w,
    S,
    heartScore,
    heartStrain: heartStrain(heartScore),
    strained: S >= STRAINED_S - EPS || highZ >= 2,
    levers: rankLevers(z, w),
  };
}

/** Rank by z * ln(HR), ties by weight. Top 3 adverse, then fill by weight as "near your baseline". */
export function rankLevers(
  z: Partial<Record<MetricId, number>>,
  w: Partial<Record<MetricId, number>>,
): Lever[] {
  const all = (Object.keys(z) as MetricId[]).map((metric) => ({
    metric,
    z: z[metric] as number,
    impact: (z[metric] as number) * lnHR(metric),
    weight: w[metric] ?? 0,
    nearBaseline: false,
  }));
  const adverse = all
    .filter((l) => l.z > 0)
    .sort((a, b) => b.impact - a.impact || b.weight - a.weight)
    .slice(0, 3);
  const fill = all
    .filter((l) => l.z <= 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3 - adverse.length)
    .map((l) => ({ ...l, nearBaseline: true }));
  return [...adverse, ...fill];
}

/** Strict mode: each night is scored only against nights before it. */
export function scoreSeries(nights: Night[]): (NightScore | null)[] {
  return nights.map((night, t) => {
    const baselines: Partial<Record<MetricId, Baseline>> = {};
    for (const id of METRIC_IDS) {
      const prior = nights
        .slice(0, t)
        .map((n) => n.values[id])
        .filter((v): v is number => v !== undefined);
      const baseline = baselineFromHistory(id, prior);
      if (baseline) baselines[id] = baseline;
    }
    return scoreNight(night.values, baselines);
  });
}

export type StreakState = "none" | "watch" | "nudge";
export const MIN_NIGHTS_FOR_NUDGE = 5;

/**
 * Streak state after each night.
 * 2 strained nights in a row is a watch, 3 is a nudge. A missing night breaks the streak.
 * 2 nights in a row with S under 0.5 clear it. No nudge until 5 scored nights exist.
 */
export function streakStates(scores: (NightScore | null)[]): StreakState[] {
  let run = 0;
  let calm = 0;
  let scored = 0;
  let state: StreakState = "none";
  return scores.map((score) => {
    if (!score) {
      run = 0;
      calm = 0;
      state = "none";
      return state;
    }
    scored += 1;
    run = score.strained ? run + 1 : 0;
    calm = score.S < 0.5 ? calm + 1 : 0;
    if (run >= 3) state = scored >= MIN_NIGHTS_FOR_NUDGE ? "nudge" : "watch";
    else if (run === 2 && state === "none") state = "watch";
    if (calm >= 2) state = "none";
    return state;
  });
}

export const STREAK_COPY: Record<Exclude<StreakState, "none">, { label: string; line: string }> = {
  watch: { label: "Watch", line: "Two hard nights in a row." },
  nudge: { label: "Check in with someone", line: "Three hard nights. Worth a check-in with someone you chose." },
};

/** Share of the other scored bands with a strictly lower Heart Strain. Null with nobody to compare. */
export function percentWorseThan(own: number, others: number[]): number | null {
  if (others.length === 0) return null;
  return Math.round((100 * others.filter((s) => s < own).length) / others.length);
}

export type StrainWord = "Strained" | "Raised" | "Steady";

/**
 * One word for the night, from thresholds already used above: the strained flag that starts a watch,
 * and the calm line the streak logic uses. It describes the night, not a condition.
 */
export function strainWord(score: Pick<NightScore, "S" | "strained">): StrainWord {
  if (score.strained) return "Strained";
  return score.S < 0.5 ? "Steady" : "Raised";
}
