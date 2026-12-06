// The 30-day view of the game plan. Pure, so the browser can run it on check-ins it holds itself.
// It lays out thirty days from the day the plan started and says when a trial saw each habit's signal move.
// It never forecasts a score: the only numbers are days, ticks and the what-if arithmetic the plan already carries.

import type { Plan } from "./plan";
import { dayShare, type DoneMap } from "./plan-progress";

export const MONTH_DAYS = 30;

export type MonthDay = { date: string; day: number; share: number; state: "past" | "today" | "ahead" };

const DAY_MS = 86_400_000;
const noon = (date: string) => Date.parse(`${date}T12:00:00Z`);

/** Which day of the plan `today` is, counting the start day as 1. Can pass 30. */
export function planDay(start: string, today: string): number {
  return Math.round((noon(today) - noon(start)) / DAY_MS) + 1;
}

/** Thirty days from `start`, each with the share of the day's habits ticked. Days after `today` have no share. */
export function monthDays(start: string, today: string, itemIds: readonly string[], done: DoneMap): MonthDay[] {
  return Array.from({ length: MONTH_DAYS }, (_, i) => {
    const date = new Date(noon(start) + i * DAY_MS).toISOString().slice(0, 10);
    const state = date < today ? "past" : date === today ? "today" : "ahead";
    return { date, day: i + 1, share: state === "ahead" ? 0 : dayShare(itemIds, done[date]), state };
  });
}

/** Habits whose trial saw the signal move after the same number of nights. */
export type Checkpoint = { nights: number; habits: { id: string; line: string; note: string }[] };

/** One checkpoint per trial length in the plan, soonest first. Habits with no trial are left out. */
export function checkpoints(plan: Plan): Checkpoint[] {
  const byNights = new Map<number, Checkpoint["habits"]>();
  for (const item of plan.groups.flatMap((group) => group.items)) {
    if (!item.when) continue;
    byNights.set(item.when.nights, [...(byNights.get(item.when.nights) ?? []), { id: item.id, line: item.line, note: item.when.note }]);
  }
  return [...byNights.entries()].sort((a, b) => a[0] - b[0]).map(([nights, habits]) => ({ nights, habits }));
}
