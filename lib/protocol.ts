// The habits behind the game plan. Deterministic, so the stage works with the coach model offline.
// Map levers to actions, deduplicate, show exactly four checkboxes a day.

import type { MetricId } from "./score";

export type ActionId = "lights-out" | "wake" | "steps" | "no-hard" | "no-late" | "wear";

export type Action = { id: ActionId; line: string };

type Rule = Action & { appliesTo: MetricId[] | "any" };

// In priority order.
const RULES: Rule[] = [
  { id: "lights-out", line: "Lights out by 10:00 PM", appliesTo: ["sleepDuration", "sleepRegularity", "hrv"] },
  { id: "wake", line: "Same wake time, within 30 minutes", appliesTo: ["sleepDuration", "sleepRegularity", "hrv"] },
  { id: "steps", line: "7,000 easy steps", appliesTo: ["steps"] },
  { id: "no-hard", line: "No hard training", appliesTo: ["steps", "rhr"] },
  { id: "no-late", line: "No late alcohol, and no caffeine after 2:00 PM", appliesTo: ["rhr", "hrv", "resp"] },
  { id: "wear", line: "Wear the band overnight", appliesTo: "any" },
];

export const ACTION_IDS: ActionId[] = RULES.map((r) => r.id);

const FALLBACK: ActionId[] = ["lights-out", "wake", "steps", "wear"];

function action(id: ActionId): Action {
  const rule = RULES.find((r) => r.id === id) as Rule;
  return { id: rule.id, line: rule.line };
}

/** Exactly four actions for the day, from the top levers, in priority order. */
export function protocolFor(levers: MetricId[]): Action[] {
  const specific = RULES.filter((r) => r.appliesTo !== "any" && r.appliesTo.some((m) => levers.includes(m)));
  if (specific.length === 0) return FALLBACK.map(action);
  const matched = RULES.filter((r) => r.appliesTo === "any" || specific.includes(r)).slice(0, 4);
  // Fewer than four matches: fill from the fallback lines so the day still has four boxes.
  const chosen = new Set(matched.map((r) => r.id));
  for (const id of [...FALLBACK, ...ACTION_IDS]) {
    if (chosen.size >= 4) break;
    chosen.add(id);
  }
  return RULES.filter((r) => chosen.has(r.id)).map((r) => ({ id: r.id, line: r.line }));
}

/** The signals a habit is aimed at. Empty for a habit that applies to everyone. */
export function targetsOf(id: string): MetricId[] {
  const rule = RULES.find((r) => r.id === id);
  return rule && rule.appliesTo !== "any" ? rule.appliesTo : [];
}

/** The one action line a lever card shows. */
export function actionForLever(metric: MetricId): Action {
  const rule = RULES.find((r) => r.appliesTo !== "any" && r.appliesTo.includes(metric));
  return action(rule ? rule.id : "wear");
}

/** Adherence for a day: items checked divided by items prescribed, as a whole percent. */
export function adherencePercent(protocol: Action[], done: Partial<Record<string, boolean>>): number {
  if (protocol.length === 0) return 0;
  return Math.round((100 * protocol.filter((a) => done[a.id]).length) / protocol.length);
}
