// The habits behind the game plan. Deterministic, so the stage works with the coach model offline.
// Map levers to actions, deduplicate, show exactly four checkboxes a day.

import type { MetricId } from "./score";

export type ActionId = "lights-out" | "wake" | "steps" | "no-hard" | "no-late" | "no-caffeine" | "wear";

export type Action = { id: ActionId; line: string };

/** What a trial found the habit does to a signal the band measures. Never a claim about disease. */
export type Evidence = { line: string; href: string };

/** How many nights the trial behind a habit took to see its signal move. Taken from the evidence lines below, never a promise. */
export type When = { nights: number; note: string };

type Rule = Action & { appliesTo: MetricId[] | "any"; evidence?: Evidence[]; when?: When };

// In priority order. A habit is aimed only at signals a trial showed it moves (docs/context/evidence-pass.md, part 2).
// Every figure in an evidence line was read from the linked paper on Dec 6, 2026.
// Breathing rate has no habit: no trial was found for it.
const RULES: Rule[] = [
  {
    id: "no-late",
    line: "No late alcohol",
    appliesTo: ["rhr", "hrv"],
    when: { nights: 1, note: "The trial saw it the same night." },
    evidence: [
      {
        line: "In a randomized crossover trial of 31 adults, a heavy evening dose raised sleeping heart rate from 56 to 65 bpm that night.",
        href: "https://doi.org/10.1111/acer.14921",
      },
      {
        line: "In recordings from 4,098 people, HRV in early sleep was 2 ms lower after a low dose and 13 ms lower after a high one. That one is observational.",
        href: "https://doi.org/10.2196/mental.9519",
      },
    ],
  },
  {
    id: "wake",
    line: "Same wake time, within 30 minutes",
    appliesTo: ["sleepRegularity", "hrv"],
    when: { nights: 12, note: "The trial ran 12 nights." },
    evidence: [
      {
        line: "In a randomized crossover trial of 16 adults, 12 nights on a regular schedule cut night-to-night sleep variability from 57 to 31 minutes. Morning HRV rose from 34 to 42 ms, measured in a lab, not overnight.",
        href: "https://doi.org/10.1016/j.sleep.2025.106643",
      },
    ],
  },
  {
    id: "lights-out",
    line: "Lights out by 10:00 PM",
    appliesTo: ["sleepDuration"],
    when: { nights: 14, note: "The trial saw it within two weeks." },
    evidence: [
      {
        line: "In a randomized trial of 80 short sleepers, a longer time in bed added about 1.2 hours of sleep a night within two weeks.",
        href: "https://doi.org/10.1001/jamainternmed.2021.8098",
      },
    ],
  },
  {
    id: "no-caffeine",
    line: "No caffeine after 2:00 PM",
    appliesTo: ["sleepDuration"],
    when: { nights: 1, note: "The studies measured the same night." },
    evidence: [
      {
        line: "Across 24 crossover studies, caffeine cut that night's sleep by about 45 minutes.",
        href: "https://doi.org/10.1016/j.smrv.2023.101764",
      },
    ],
  },
  {
    id: "no-hard",
    line: "No hard training",
    appliesTo: ["rhr"],
    when: { nights: 1, note: "The trial saw it the same night." },
    evidence: [
      {
        line: "In a crossover trial of 8 runners, a hard interval session raised sleeping heart rate that night to 50 bpm, against 47 after an easy one.",
        href: "https://doi.org/10.1007/s00421-019-04280-w",
      },
    ],
  },
  {
    id: "steps",
    line: "7,000 easy steps",
    appliesTo: ["steps"],
    when: { nights: 120, note: "The trials measured the first four months." },
    evidence: [
      {
        line: "Across randomized trials, people given a step counter walked about 1,100 more steps a day over the first four months.",
        href: "https://doi.org/10.1186/s12966-020-01020-8",
      },
    ],
  },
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

/** The studies behind a habit. Empty when there are none. */
export function evidenceFor(id: string): Evidence[] {
  return RULES.find((r) => r.id === id)?.evidence ?? [];
}

/** How soon the trial behind a habit saw its signal move. Undefined when there is no trial. */
export function whenFor(id: string): When | undefined {
  return RULES.find((r) => r.id === id)?.when;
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
