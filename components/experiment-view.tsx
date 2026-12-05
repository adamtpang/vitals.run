import Link from "next/link";
import { TabBar } from "@/components/tab-bar";
import { Checklist } from "@/components/checklist";
import { Chip } from "@/components/chip";
import { TrendChart, type ChartPoint } from "@/components/experiment-chart";
import { FIXTURE_BASELINE_DISPLAY, ILLUSTRATIVE_CAPTION } from "@/lib/fixtures";
import { CRASH_DAYS, EXPERIMENT_DAYS, type Profile, type ScoredDay } from "@/lib/profile";

const DAY_NOTES = ["Baseline day", "Experiment, day 1", "Experiment, day 2"];

export function ExperimentView({ profile, base, token, demo }: { profile: Profile; base: string; token: string; demo: boolean }) {
  const days = profile.days.filter((d) => d.score);
  const series = (pick: (d: ScoredDay) => number | undefined): ChartPoint[] =>
    days.map((d) => ({ date: d.date, value: pick(d), illustrative: d.illustrative }));
  const shared = { crash: CRASH_DAYS, experiment: EXPERIMENT_DAYS };
  const anyIllustrative = days.some((d) => d.illustrative);

  return (
    <>
    <main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-7xl xl:px-10">
      <header className="flex flex-wrap items-center gap-2">
        <Link href={base} className="mr-auto inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">
          Back to your levers
        </Link>
        {demo && <Chip tone="amber">Demo profile</Chip>}
        {profile.source === "fixture" && <Chip>Sample data</Chip>}
      </header>

      <h1 className="mt-8 text-3xl font-semibold tracking-tight xl:text-5xl">48-hour experiment</h1>
      <p className="mt-2 text-muted">Four small things a day. Then watch what your own numbers do.</p>

      <div className="mt-8">
        <Checklist token={token} demo={demo} protocol={profile.protocol} days={EXPERIMENT_DAYS} dayNotes={DAY_NOTES} />
      </div>

      <section className="mt-12 rounded-2xl border border-line bg-card p-5 xl:grid xl:grid-cols-[1.25fr_1fr] xl:gap-x-12 xl:p-8">
        <TrendChart title="Heart Score" points={series((d) => d.score?.heartScore)} min={0} max={100} height={220} main {...shared} />
        <div className="mt-8 grid gap-8 sm:grid-cols-3 xl:mt-0 xl:grid-cols-1 xl:gap-4">
          <TrendChart title="Resting heart rate, bpm" points={series((d) => d.rhr)} baseline={FIXTURE_BASELINE_DISPLAY.rhr} height={150} {...shared} />
          <TrendChart title="HRV (RMSSD), ms" points={series((d) => d.hrv)} baseline={FIXTURE_BASELINE_DISPLAY.hrv} height={150} {...shared} />
          <TrendChart title="Sleep score" points={series((d) => d.sleepScore)} height={150} {...shared} />
        </div>
        {anyIllustrative && (
          <p className="mt-6 text-xs text-muted xl:col-span-2">
            Dashed lines and hollow dots: {ILLUSTRATIVE_CAPTION} Dotted line: your baseline.
          </p>
        )}
      </section>
    </main>
    <TabBar base={base} active="experiment" />
    </>
  );
}
