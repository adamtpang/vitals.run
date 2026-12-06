// The game plan, derived from one night's number. Nothing here is prescribed by hand:
// the number says which signals are off, the what-if arithmetic says what each is worth,
// and each habit is tied to the signal it is aimed at.

import { citation, shortRef } from "./citations";
import { whatIfKey, whatIfTable } from "./forecast";
import { LEVER_WHY } from "./lever-copy";
import { evidenceFor, targetsOf, whenFor, type Action, type Evidence, type When } from "./protocol";
import { METRICS, type MetricId, type NightScore } from "./score";
import type { Normal } from "./plan-progress";
import type { Baseline } from "./score";

/** A signal that is off normal, and the points of Heart Strain it accounts for on this night. */
export type PlanSignal = { metric: MetricId; label: string; points: number; why: string; study: string; href: string };

export type PlanItem = { id: string; line: string; emoji: string; evidence: Evidence[]; when?: When };

/** Habits aimed at one signal. The last group has no signal: habits that apply to everyone. */
export type PlanGroup = { signal?: PlanSignal; items: PlanItem[] };

export type Plan = {
  /** The night's real Heart Strain. */
  real: number;
  /** Heart Strain with only the biggest signal in the plan back at this person's normal. Arithmetic, not a forecast of what a habit does. */
  first: number;
  /** Heart Strain with every signal the plan has a habit for back at this person's normal. The same arithmetic, not a forecast. */
  full: number;
  groups: PlanGroup[];
  /** Signals that are off normal and have no habit aimed at them, because no trial supports one. */
  uncovered: PlanSignal[];
};

const EMOJI: Record<string, string> = {
  "lights-out": "🌙",
  wake: "⏰",
  steps: "🚶",
  "no-hard": "🧘",
  "no-late": "🍷",
  "no-caffeine": "☕",
  wear: "⌚",
};

/**
 * Habits grouped under the signal each is aimed at, biggest signal first. Every point figure comes from the what-if table.
 * A habit that could serve several signals goes to one no other habit covers yet, so the plan reaches as much of the number as it can.
 */
export function planFor(score: NightScore, protocol: Action[]): Plan {
  const table = whatIfTable(score);
  const signals: PlanSignal[] = table.signals
    .map((signal) => {
      const source = citation(METRICS[signal.metric].citationId);
      return {
        metric: signal.metric,
        label: signal.label,
        points: table.real - table.results[whatIfKey([signal.metric])],
        why: LEVER_WHY[signal.metric],
        study: `${shortRef(source)}, ${source.hrLabel}`,
        href: source.href,
      };
    })
    .filter((signal) => signal.points > 0)
    .sort((a, b) => b.points - a.points);

  const bySignal = new Map<MetricId, PlanItem[]>();
  const basics: PlanItem[] = [];
  for (const action of protocol) {
    const when = whenFor(action.id);
    const item: PlanItem = { id: action.id, line: action.line, emoji: EMOJI[action.id] ?? "✅", evidence: evidenceFor(action.id), ...(when ? { when } : {}) };
    const aims = targetsOf(action.id);
    const candidates = signals.filter((s) => aims.includes(s.metric));
    const aimed = candidates.find((s) => !bySignal.has(s.metric)) ?? candidates[0];
    if (!aimed) basics.push(item);
    else bySignal.set(aimed.metric, [...(bySignal.get(aimed.metric) ?? []), item]);
  }

  const groups: PlanGroup[] = signals.filter((s) => bySignal.has(s.metric)).map((signal) => ({ signal, items: bySignal.get(signal.metric) as PlanItem[] }));
  if (basics.length > 0) groups.push({ items: basics });
  const top = groups[0]?.signal;
  const uncovered = signals.filter((s) => !bySignal.has(s.metric));
  const full = table.results[whatIfKey(signals.filter((s) => bySignal.has(s.metric)).map((s) => s.metric))] ?? table.real;
  return { real: table.real, first: top ? table.real - top.points : table.real, full, groups, uncovered };
}

/** A band's own normal in the shape the progress code reads. */
export function normalOf(baseline: Partial<Record<MetricId, Baseline>>, display: { hrv?: number }): Normal {
  return {
    ...(baseline.rhr ? { rhr: { center: baseline.rhr.b, spread: baseline.rhr.s } } : {}),
    ...(baseline.hrv ? { hrv: { center: baseline.hrv.b, spread: baseline.hrv.s } } : {}),
    ...(display.hrv !== undefined ? { hrvDisplay: display.hrv } : {}),
  };
}
