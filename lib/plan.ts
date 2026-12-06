// The game plan, derived from one night's number. Nothing here is prescribed by hand:
// the number says which signals are off, the what-if arithmetic says what each is worth,
// and each habit is tied to the signal it is aimed at.

import { citation, shortRef } from "./citations";
import { whatIfKey, whatIfTable } from "./forecast";
import { LEVER_WHY } from "./lever-copy";
import { targetsOf, type Action } from "./protocol";
import { METRICS, type MetricId, type NightScore } from "./score";
import type { Normal } from "./plan-progress";
import type { Baseline } from "./score";

/** A signal that is off normal, and the points of Heart Strain it accounts for on this night. */
export type PlanSignal = { metric: MetricId; label: string; points: number; why: string; study: string; href: string };

export type PlanItem = { id: string; line: string; target?: { metric: MetricId; label: string } };

export type Plan = { real: number; signals: PlanSignal[]; items: PlanItem[] };

/** Signals ranked by points, and the habits ranked by the signal each is aimed at. Points come from the what-if table. */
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

  const worth = (metric: MetricId) => signals.find((s) => s.metric === metric)?.points ?? 0;
  const items = protocol.map((action, order) => {
    const aimed = targetsOf(action.id)
      .filter((metric) => worth(metric) > 0)
      .sort((a, b) => worth(b) - worth(a))[0];
    const item: PlanItem = { id: action.id, line: action.line, ...(aimed ? { target: { metric: aimed, label: METRICS[aimed].label } } : {}) };
    return { item, points: aimed ? worth(aimed) : 0, order };
  });
  items.sort((a, b) => b.points - a.points || a.order - b.order);
  return { real: table.real, signals, items: items.map((entry) => entry.item) };
}

/** A band's own normal in the shape the progress code reads. */
export function normalOf(baseline: Partial<Record<MetricId, Baseline>>, display: { hrv?: number }): Normal {
  return {
    ...(baseline.rhr ? { rhr: { center: baseline.rhr.b, spread: baseline.rhr.s } } : {}),
    ...(baseline.hrv ? { hrv: { center: baseline.hrv.b, spread: baseline.hrv.s } } : {}),
    ...(display.hrv !== undefined ? { hrvDisplay: display.hrv } : {}),
  };
}
