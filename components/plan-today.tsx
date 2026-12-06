"use client";

import { useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, CloudCheck, CloudOff } from "lucide-react";
import { useCheckins } from "@/components/checkins";
import { useAnswers } from "@/components/lifestyle";
import { TONE_TEXT, strainTone } from "@/components/strain-ring";
import { shortWeekday } from "@/lib/format";
import { personalPlan } from "@/lib/lifestyle";
import type { Plan, PlanGroup } from "@/lib/plan";
import { dayShare, lastDays, planStart } from "@/lib/plan-progress";
import { SCORE_NAME, shownScore } from "@/lib/strain-bands";

export const NOT_STARTED = "Starts the day you tick your first item.";

const phrase = (label: string) => label.toLowerCase().replace("hrv", "HRV");

function GroupHead({ group }: { group: PlanGroup }) {
  if (!group.signal) return <p className="text-sm font-semibold">The basics</p>;
  const { signal } = group;
  return (
    <div data-plan-signal={signal.metric}>
      <p className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold">For {phrase(signal.label)}</span>
        <span className="num shrink-0 rounded-full bg-rose-soft px-2.5 py-0.5 text-xs font-semibold text-rose" data-plan-points>
          up to +{signal.points}
        </span>
      </p>
      <details className="text-sm leading-relaxed text-muted">
        <summary className="inline-flex min-h-9 cursor-pointer items-center text-xs underline underline-offset-4">Why it counts</summary>
        <p>{signal.why}</p>
        <a href={signal.href} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-1 underline underline-offset-4 hover:text-ink">
          {signal.study}
          <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
        {group.items.flatMap((item) =>
          item.evidence.map((evidence) => (
            <p key={evidence.href} className="mb-2 text-xs leading-relaxed" data-plan-evidence>
              <span className="font-medium text-ink">{item.line}.</span> {evidence.line}{" "}
              <a href={evidence.href} target="_blank" rel="noreferrer" className="whitespace-nowrap underline underline-offset-4 hover:text-ink">
                The study
              </a>
            </p>
          )),
        )}
      </details>
    </div>
  );
}

// Today's habits, whatever day today is, grouped under the signal each is aimed at, with the last seven days under them.
// The points are what the number would gain if a signal sat at this person's normal. Ticking a box never claims them.
export function PlanToday({ plan: whole }: { plan: Plan }) {
  const { done, saved, today, toggle } = useCheckins();
  // Habits the person said they already do are left out. The targets stay as they are.
  const { plan, already } = personalPlan(whole, useAnswers());
  const ids = plan.groups.flatMap((group) => group.items.map((item) => item.id));
  const todayDone = today ? done[today] : undefined;
  const count = ids.filter((id) => todayDone?.[id]).length;
  const complete = count === ids.length && ids.length > 0;
  const started = planStart(done) !== null;
  const week = today ? lastDays(today) : [];
  const top = plan.groups[0]?.signal;
  const [cheer, setCheer] = useState(false);

  /** Ticking the last open box is the finish: a longer buzz and one hop from every emoji. */
  function tick(itemId: string, value: boolean) {
    const finishing = value && !todayDone?.[itemId] && count === ids.length - 1;
    toggle(itemId, value);
    if (!finishing) return;
    navigator.vibrate?.([14, 50, 14, 50, 36]);
    setCheer(true);
    window.setTimeout(() => setCheer(false), 1400);
  }


  return (
    <section className="surface rounded-3xl p-5 xl:p-6" aria-labelledby="today-title" data-plan-today data-plan-cheer={cheer}>
      {top && (
        <div className="mb-5 border-b border-line pb-5" data-plan-target>
          <p className="text-xs font-semibold tracking-[0.08em] text-rose uppercase">First target</p>
          <p className="num mt-1 flex items-center gap-3 text-4xl font-semibold tracking-tight">
            <span className="text-muted">{shownScore(plan.real)}</span>
            <ArrowRight className="size-6 text-muted" aria-hidden />
            <span className={TONE_TEXT[strainTone(plan.first)]}>{shownScore(plan.first)}</span>
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {SCORE_NAME} if {phrase(top.label)} returns to your normal. Arithmetic on this night, not a promise.
          </p>
        </div>
      )}

      <div className="flex items-baseline justify-between gap-3">
        <h2 id="today-title" className="text-xl font-semibold tracking-tight">
          Today
        </h2>
        <span className={`num text-sm ${complete ? "font-semibold text-good" : "text-muted"}`} aria-live="polite" data-plan-count>
          {complete ? "All done 🎉 Wear the band tonight." : `${count} of ${ids.length} done`}
        </span>
      </div>
      <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-track" aria-hidden>
        <span className="day-fill block h-full w-full rounded-full bg-good" style={{ transform: `scaleX(${ids.length ? count / ids.length : 0})` }} />
      </span>

      <div className="mt-5 flex flex-col gap-5">
        {plan.groups.map((group) => (
          <div key={group.signal?.metric ?? "basics"}>
            <GroupHead group={group} />
            <ol className="mt-2 flex flex-col gap-2.5">
              {group.items.map((item) => {
                const id = `plan-${item.id}`;
                const order = ids.indexOf(item.id);
                return (
                  <li key={item.id}>
                    <label
                      htmlFor={id}
                      className="check-row plan-row flex min-h-16 cursor-pointer items-center gap-3.5 rounded-2xl border border-line bg-raised px-4 py-3 has-[:checked]:border-good/40 has-[:checked]:bg-good-soft"
                    >
                      <span className="relative grid size-8 shrink-0 place-items-center">
                        <input
                          id={id}
                          type="checkbox"
                          checked={todayDone?.[item.id] ?? false}
                          onChange={(event) => tick(item.id, event.target.checked)}
                          className="check-box peer size-8 cursor-pointer appearance-none rounded-xl border-2 border-muted/60 bg-bg checked:border-good checked:bg-good"
                        />
                        <svg viewBox="0 0 24 24" className="check-mark pointer-events-none absolute size-5" fill="none" aria-hidden>
                          <path d="M5 12.5l4.5 4.5L19 7.5" className="stroke-bg" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span className="plan-line min-w-0 flex-1 text-base leading-snug font-medium">{item.line}</span>
                      <span className="plan-emoji shrink-0 text-2xl" style={{ "--i": order } as CSSProperties} aria-hidden>
                        {item.emoji}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>

      {already.length > 0 && (
        <p className="mt-5 text-xs leading-relaxed text-muted" data-plan-already>
          Left out, because you already do it: {already.map((item) => item.line.toLowerCase()).join(", ")}.
        </p>
      )}

      {plan.uncovered.length > 0 && (
        <p className="mt-5 text-xs leading-relaxed text-muted" data-plan-uncovered>
          No habit here for {plan.uncovered.map((s) => `${phrase(s.label)} (up to +${s.points})`).join(" or ")}. We found no trial showing a habit moves it.
        </p>
      )}

      {started ? (
        <ol className="mt-6 grid grid-cols-7 gap-1.5" aria-label="Last 7 days" data-plan-week>
          {week.map((date) => {
            const share = dayShare(ids, done[date]);
            return (
              <li key={date} className="flex flex-col items-center gap-1.5" aria-label={`${shortWeekday(date)}: ${Math.round(share * ids.length)} of ${ids.length}`}>
                <span className="relative block h-9 w-full overflow-hidden rounded-lg bg-track" aria-hidden>
                  <span className="day-rise absolute inset-0 origin-bottom rounded-lg bg-good" style={{ transform: `scaleY(${share})` }} />
                </span>
                <span className={`text-[11px] ${date === today ? "font-semibold text-ink" : "text-muted"}`} aria-hidden>
                  {shortWeekday(date).slice(0, 2)}
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mt-6 text-sm text-muted" data-plan-state="not-started">
          {NOT_STARTED}
        </p>
      )}

      {saved && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-muted" role="status" data-save-state={saved}>
          {saved === "server" ? <CloudCheck className="size-3.5 text-good" aria-hidden /> : <CloudOff className="size-3.5" aria-hidden />}
          {saved === "server" ? "Saved" : "Saved on this phone only."}
        </p>
      )}
    </section>
  );
}
