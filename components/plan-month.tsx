"use client";

import { ArrowRight } from "lucide-react";
import { useCheckins } from "@/components/checkins";
import { FoldCard } from "@/components/fold";
import { useAnswers } from "@/components/lifestyle";
import { personalPlan } from "@/lib/lifestyle";
import { TONE_TEXT, strainTone } from "@/components/strain-ring";
import type { Plan } from "@/lib/plan";
import { MONTH_DAYS, checkpoints, monthDays, planDay } from "@/lib/plan-month";
import { planStart } from "@/lib/plan-progress";
import { SCORE_NAME, shownScore } from "@/lib/strain-bands";

// A trial that took N nights is checked on the morning of day N + 1.
const dayLabel = (nights: number) => `Day ${nights + 1}`;

// Thirty days of the same plan: which days were kept, and when a trial saw each habit's signal move.
// It shows days, ticks and the plan's own what-if arithmetic. It never forecasts a score.
export function PlanMonth({ plan: whole }: { plan: Plan }) {
  const { done, today } = useCheckins();
  const { plan } = personalPlan(whole, useAnswers());
  const ids = plan.groups.flatMap((group) => group.items.map((item) => item.id));
  const start = planStart(done);
  const dayNumber = start && today ? planDay(start, today) : null;
  const days = today ? monthDays(start ?? today, today, ids, done) : [];
  const marks = checkpoints(plan);
  const inside = marks.filter((mark) => mark.nights < MONTH_DAYS);
  const beyond = marks.filter((mark) => mark.nights >= MONTH_DAYS);
  const markDays = new Set([...inside.map((mark) => mark.nights + 1), MONTH_DAYS]);
  const kept = days.filter((day) => day.state !== "ahead" && day.share === 1).length;

  return (
    <FoldCard
      title="30 days"
      className="mt-6"
      data-plan-month
      aside={
        <span className="num shrink-0 text-sm text-muted" data-month-day>
          {dayNumber === null ? "Not started" : dayNumber > MONTH_DAYS ? "30 days done" : `Day ${dayNumber} of ${MONTH_DAYS}`}
        </span>
      }
    >

      {plan.full < plan.first && (
        <div data-month-target>
          <p className="num flex items-center gap-3 text-3xl font-semibold tracking-tight">
            <span className="text-muted">{shownScore(plan.real)}</span>
            <ArrowRight className="size-5 text-muted" aria-hidden />
            <span className={TONE_TEXT[strainTone(plan.full)]}>{shownScore(plan.full)}</span>
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {SCORE_NAME} if every signal in this plan returns to your normal. Arithmetic on this night, not a promise.
          </p>
        </div>
      )}

      {days.length > 0 && (
        <ol className="mt-5 grid grid-cols-10 gap-1.5" aria-label="The 30 days of the plan" data-month-grid>
          {days.map((day) => {
            const ticked = Math.round(day.share * ids.length);
            const label = day.state === "ahead" ? `Day ${day.day}` : `Day ${day.day}: ${ticked} of ${ids.length} done`;
            return (
              <li
                key={day.date}
                aria-label={label}
                aria-current={day.state === "today" ? "date" : undefined}
                data-month-cell={day.state}
                className={`relative grid aspect-square place-items-center overflow-hidden rounded-lg bg-track ${day.state === "today" ? "outline-2 outline-offset-1 outline-ink" : ""}`}
              >
                <span className="day-rise absolute inset-0 origin-bottom bg-good" style={{ transform: `scaleY(${day.share})` }} aria-hidden />
                {markDays.has(day.day) && (
                  <span className="num relative text-[11px] font-semibold text-ink" aria-hidden>
                    {day.day}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-3 text-xs leading-relaxed text-muted" data-month-kept>
        {dayNumber === null
          ? "Day 1 is the day you tick your first item. A day fills as you tick it."
          : `${kept} full ${kept === 1 ? "day" : "days"} so far. The numbered days are when to look, below.`}
      </p>

      {marks.length > 0 && (
        <div className="mt-5 border-t border-line pt-5" data-month-checkpoints>
          <h3 className="text-sm font-semibold">When to look</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">How long each trial took to see the signal move. Your nights may differ.</p>
          <ol className="mt-3 flex flex-col gap-3">
            {inside.map((mark) => (
              <li key={mark.nights} className="flex gap-3" data-month-checkpoint={mark.nights}>
                <span className="num w-24 shrink-0 text-xs font-semibold text-rose">{dayLabel(mark.nights)}</span>
                <ul className="flex min-w-0 flex-col gap-1.5">
                  {mark.habits.map((habit) => (
                    <li key={habit.id} className="text-sm leading-snug">
                      {habit.line}
                      <span className="block text-xs leading-relaxed text-muted">{habit.note}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            <li className="flex gap-3" data-month-checkpoint="end">
              <span className="num w-24 shrink-0 text-xs font-semibold text-rose">Day {MONTH_DAYS}</span>
              <p className="min-w-0 text-sm leading-snug">
                Compare your nights with your normal
                <span className="block text-xs leading-relaxed text-muted">Effect so far, lower on this page, does it once two nights have synced.</span>
              </p>
            </li>
            {beyond.map((mark) => (
              <li key={mark.nights} className="flex gap-3" data-month-checkpoint="beyond">
                <span className="num w-24 shrink-0 text-xs font-semibold text-muted">Past day {MONTH_DAYS}</span>
                <ul className="flex min-w-0 flex-col gap-1.5">
                  {mark.habits.map((habit) => (
                    <li key={habit.id} className="text-sm leading-snug">
                      {habit.line}
                      <span className="block text-xs leading-relaxed text-muted">{habit.note}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      )}

      <p className="mt-5 text-xs leading-relaxed text-muted" data-month-limit>
        Ticking a day never moves your number. Only your nights do.
      </p>
    </FoldCard>
  );
}
