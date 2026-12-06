// Effect size for nights against a person's normal. Spec build-order step 8b.
// Protocol days are compared with the baseline window: the mean change divided by the baseline spread.
// One person and one weekend, so this is a description, not a proof.

export type EffectLabel = "small" | "medium" | "large";

export type Effect = {
  /** Mean of the protocol days minus the baseline center, in the units passed in. */
  change: number;
  /** The change in baseline spreads. Signed. */
  d: number;
  label: EffectLabel;
};

export const EFFECT_NOTE = "One person, a few nights. Not proof.";
export const EFFECT_NOT_READY = "The effect size is not ready. It needs two protocol days.";
export const EFFECT_CUTS = "Small is under 0.5 baseline spreads, medium is 0.5 to under 0.8, large is 0.8 or more.";

/** Display cut points from the product spec: under 0.5 small, 0.5 to under 0.8 medium, 0.8 or more large. */
export function effectLabel(d: number): EffectLabel {
  const size = Math.abs(d);
  if (size >= 0.8) return "large";
  return size >= 0.5 ? "medium" : "small";
}

/** Null when there are fewer than two protocol days, or no usable spread. */
export function effectSize(protocolDays: number[], baseline: { center: number; spread: number }): Effect | null {
  const days = protocolDays.filter((v) => Number.isFinite(v));
  if (days.length < 2 || !(baseline.spread > 0)) return null;
  const mean = days.reduce((sum, v) => sum + v, 0) / days.length;
  const change = mean - baseline.center;
  const d = change / baseline.spread;
  return { change, d, label: effectLabel(d) };
}
