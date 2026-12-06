"use client";

import { CloudCheck, CloudOff } from "lucide-react";
import { useCheckins } from "@/components/checkins";
import { shortWeekday } from "@/lib/format";
import type { PlanItem } from "@/lib/plan";
import { dayShare, lastDays, planStart } from "@/lib/plan-progress";

export const NOT_STARTED = "Starts the day you tick your first item.";

// Today's habits, whatever day today is, and the last seven days under them.
export function PlanToday({ items }: { items: PlanItem[] }) {
  const { done, saved, today, toggle } = useCheckins();
  const ids = items.map((item) => item.id);
  const todayDone = today ? done[today] : undefined;
  const count = ids.filter((id) => todayDone?.[id]).length;
  const complete = count === ids.length && ids.length > 0;
  const started = planStart(done) !== null;
  const week = today ? lastDays(today) : [];

  return (
    <section className="surface rounded-3xl p-5 xl:p-6" aria-labelledby="today-title" data-plan-today>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="today-title" className="text-xl font-semibold tracking-tight">
          Today
        </h2>
        <span className={`num text-sm ${complete ? "text-good" : "text-muted"}`} aria-live="polite" data-plan-count>
          {complete ? "Done. Wear the band tonight." : `${count} of ${ids.length} done`}
        </span>
      </div>
      <ol className="mt-4 flex flex-col gap-2.5">
        {items.map((item) => {
          const id = `plan-${item.id}`;
          return (
            <li key={item.id}>
              <label
                htmlFor={id}
                className="check-row flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border border-line bg-raised px-4 py-3 has-[:checked]:border-teal/40 has-[:checked]:bg-teal-soft"
              >
                <span className="relative grid size-8 shrink-0 place-items-center">
                  <input
                    id={id}
                    type="checkbox"
                    checked={todayDone?.[item.id] ?? false}
                    onChange={(event) => toggle(item.id, event.target.checked)}
                    className="check-box peer size-8 cursor-pointer appearance-none rounded-xl border-2 border-muted/60 bg-bg checked:border-teal checked:bg-teal"
                  />
                  <svg viewBox="0 0 24 24" className="check-mark pointer-events-none absolute size-5" fill="none" aria-hidden>
                    <path d="M5 12.5l4.5 4.5L19 7.5" className="stroke-bg" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="min-w-0">
                  <span className="block text-base leading-snug font-medium">{item.line}</span>
                  {item.target && <span className="mt-0.5 block text-xs text-muted">For {item.target.label.toLowerCase().replace("hrv", "HRV")}</span>}
                </span>
              </label>
            </li>
          );
        })}
      </ol>

      {started ? (
        <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label="Last 7 days" data-plan-week>
          {week.map((date) => {
            const share = dayShare(ids, done[date]);
            return (
              <li key={date} className="flex flex-col items-center gap-1.5" aria-label={`${shortWeekday(date)}: ${Math.round(share * ids.length)} of ${ids.length}`}>
                <span className="relative block h-9 w-full overflow-hidden rounded-lg bg-track" aria-hidden>
                  <span className="day-rise absolute inset-0 origin-bottom rounded-lg bg-teal" style={{ transform: `scaleY(${share})` }} />
                </span>
                <span className={`text-[11px] ${date === today ? "font-semibold text-ink" : "text-muted"}`} aria-hidden>
                  {shortWeekday(date).slice(0, 2)}
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mt-5 text-sm text-muted" data-plan-state="not-started">
          {NOT_STARTED}
        </p>
      )}

      {saved && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-muted" role="status" data-save-state={saved}>
          {saved === "server" ? <CloudCheck className="size-3.5 text-teal" aria-hidden /> : <CloudOff className="size-3.5" aria-hidden />}
          {saved === "server" ? "Saved" : "Saved on this phone only."}
        </p>
      )}
    </section>
  );
}
