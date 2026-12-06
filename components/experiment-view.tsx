import { ViewTransition } from "react";
import Link from "next/link";
import { TabBar } from "@/components/tab-bar";
import { CheckinsProvider } from "@/components/checkins";
import { EffectList } from "@/components/effect-list";
import { PlanEffect } from "@/components/plan-effect";
import { PlanMonth } from "@/components/plan-month";
import { PlanToday } from "@/components/plan-today";
import { ArrowRight, Stethoscope } from "lucide-react";
import { Chip } from "@/components/chip";
import { TrendChart, type ChartPoint } from "@/components/experiment-chart";
import { EFFECT_CUTS, EFFECT_NOTE } from "@/lib/effect-size";
import { DataChip } from "@/components/data-chip";
import { crashRows } from "@/lib/experiment-effects";
import { normalOf, planFor } from "@/lib/plan";
import type { Profile, ScoredDay } from "@/lib/profile";

export function ExperimentView({ profile, base, token, demo }: { profile: Profile; base: string; token: string; demo: boolean }) {
  const days = profile.days.filter((d) => d.score);
  const charted = profile.days.filter((d) => d.score || d.pending);
  const series = (pick: (d: ScoredDay) => number | undefined): ChartPoint[] =>
    charted.map((d) => ({ date: d.date, value: pick(d), pending: d.pending }));
  const shared = { crash: profile.crashDays, experiment: [] };
  const unsynced = profile.pendingDays.length;
  const waiting = unsynced === 0 ? "" : unsynced === 1 ? "1 night not synced yet" : `${unsynced} nights not synced yet`;
  const crash = crashRows(days, profile);
  const plan = planFor(profile.morning.score, profile.protocol);
  const nights = days.map((d) => ({ date: d.date, rhr: d.rhr, hrv: d.hrv }));

  return (
    <CheckinsProvider token={token} demo={demo}>
    <ViewTransition>
<main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-7xl xl:px-10">
      <header className="flex flex-wrap items-center gap-2">
        <Link href="/" className="mr-auto inline-flex min-h-11 min-w-11 items-center text-lg font-semibold tracking-tight hover:text-rose">
          Vitals
        </Link>
        {demo && <Chip tone="amber">Demo profile</Chip>}
        <DataChip profile={profile} />
      </header>

      <h1 className="display mt-6 text-4xl xl:text-6xl">Game plan</h1>
      <p className="mt-2 text-muted">Built from your number. Start any day.</p>

      <div className="mt-8 xl:max-w-2xl">
        <PlanToday plan={plan} />
        <p className="mt-3 px-1 text-xs leading-relaxed text-muted" data-plan-limit>
          The studies tie each signal to heart health in large groups. Whether a habit moves your signal is what your own nights show.
        </p>
        <PlanMonth plan={plan} />
      </div>

      <section className="surface mt-10 rounded-3xl p-5 xl:grid xl:grid-cols-[1.25fr_1fr] xl:gap-x-12 xl:p-8">
        <TrendChart title="Heart Strain" points={series((d) => d.score?.heartStrain)} min={0} max={100} height={220} main status {...shared} />
        <div className="mt-8 grid gap-8 sm:grid-cols-3 xl:mt-0 xl:grid-cols-1 xl:gap-4">
          <TrendChart title="Resting heart rate, bpm" points={series((d) => d.rhr)} baseline={profile.baselineDisplay.rhr} height={150} {...shared} />
          <TrendChart title="HRV (RMSSD), ms" points={series((d) => d.hrv)} baseline={profile.baselineDisplay.hrv} height={150} {...shared} />
          <TrendChart title="Sleep score" points={series((d) => d.sleepScore)} height={150} {...shared} />
        </div>
        <p className="mt-6 text-xs text-muted xl:col-span-2" data-chart-note>
          {waiting && <>Faint rings: no sync yet. </>}Dotted line: your baseline.
        </p>
      </section>

      <section className="surface mt-6 rounded-3xl p-5 xl:p-8" aria-labelledby="effect-title" data-effect>
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="effect-title" className="mr-auto text-xl font-semibold tracking-tight">
            Effect so far
          </h2>
          {waiting && <Chip tone="amber">{waiting}</Chip>}
        </div>

        {crash.length > 0 && (
          <div data-effect-block="crash">
            <h3 className="mt-5 text-sm font-medium text-muted">The hard nights, Dec 2 and Dec 3, against your baseline</h3>
            <EffectList rows={crash} />
          </div>
        )}

        <PlanEffect nights={nights} normal={normalOf(profile.baseline, profile.baselineDisplay)} />

        <p className="mt-5 text-sm font-medium text-ink">{EFFECT_NOTE}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">One person, a few nights. Not proof that anything caused the change.</p>
        <details className="mt-1 text-xs leading-relaxed text-muted">
          <summary className="inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4">How small, medium and large are set</summary>
          <p>{EFFECT_CUTS}</p>
        </details>
      </section>
      <Link
        href={`${base}/doctor`}
        data-doctor-link
        className="surface mt-6 flex min-h-16 items-center gap-4 rounded-3xl p-5 font-semibold hover:bg-raised"
      >
        <Stethoscope className="size-5 shrink-0 text-teal" aria-hidden />
        <span className="mr-auto">
          Take this to your doctor
          <span className="block text-sm font-normal text-muted">One page of what your band saw. Print it or share the link.</span>
        </span>
        <ArrowRight className="size-5 shrink-0 text-muted" aria-hidden />
      </Link>
    </main>
</ViewTransition>
    <TabBar base={base} active="experiment" />
    </CheckinsProvider>
  );
}
