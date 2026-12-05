import Link from "next/link";
import { TabBar } from "@/components/tab-bar";
import { Checklist } from "@/components/checklist";
import { Chip } from "@/components/chip";
import { TrendChart, type ChartPoint } from "@/components/experiment-chart";
import { EFFECT_CUTS, EFFECT_NOTE, EFFECT_NOT_READY } from "@/lib/effect-size";
import { DataChip } from "@/components/data-chip";
import { crashRows, effectRows, signed, type EffectRow } from "@/lib/experiment-effects";
import { FIXTURE_BASELINE_DISPLAY } from "@/lib/fixtures";
import { waitingLine } from "@/lib/format";
import { CRASH_DAYS, EXPERIMENT_DAYS, type Profile, type ScoredDay } from "@/lib/profile";

const DAY_NOTES = ["Baseline day", "Experiment, day 1", "Experiment, day 2"];
const LABEL_TONE = { small: "quiet", medium: "amber", large: "teal" } as const;

function EffectList({ rows }: { rows: EffectRow[] }) {
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
      {rows.map((row) => (
        <li key={row.title} className="rounded-2xl border border-line bg-raised p-4">
          <p className="text-sm text-muted">{row.title}</p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-2">
            <span className="num text-3xl font-semibold tracking-tight">{row.change}</span>
            <span data-effect-label>
              <Chip tone={LABEL_TONE[row.effect.label]}>{row.effect.label} effect</Chip>
            </span>
          </p>
          <p className="num mt-2 text-xs text-muted">{signed(row.effect.d, 2)} baseline spreads</p>
        </li>
      ))}
    </ul>
  );
}

export function ExperimentView({ profile, base, token, demo }: { profile: Profile; base: string; token: string; demo: boolean }) {
  const days = profile.days.filter((d) => d.score);
  const charted = profile.days.filter((d) => d.score || d.pending);
  const series = (pick: (d: ScoredDay) => number | undefined): ChartPoint[] =>
    charted.map((d) => ({ date: d.date, value: pick(d), pending: d.pending }));
  const shared = { crash: CRASH_DAYS, experiment: EXPERIMENT_DAYS };
  const waiting = waitingLine(profile.pendingDays);
  const effects = effectRows(days);
  const crash = crashRows(days);

  return (
    <>
    <main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-7xl xl:px-10">
      <header className="flex flex-wrap items-center gap-2">
        <Link href={base} className="mr-auto inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">
          Back to your levers
        </Link>
        {demo && <Chip tone="amber">Demo profile</Chip>}
        <DataChip profile={profile} />
      </header>

      <h1 className="display mt-8 text-4xl xl:text-6xl">48-hour experiment</h1>
      <p className="mt-2 text-muted">Four small things a day. Then watch what your own numbers do.</p>

      <div className="mt-8">
        <Checklist token={token} demo={demo} protocol={profile.protocol} days={EXPERIMENT_DAYS} dayNotes={DAY_NOTES} />
      </div>

      <section className="surface mt-10 rounded-3xl p-5 xl:grid xl:grid-cols-[1.25fr_1fr] xl:gap-x-12 xl:p-8">
        <TrendChart title="Heart Score" points={series((d) => d.score?.heartScore)} min={0} max={100} height={220} main {...shared} />
        <div className="mt-8 grid gap-8 sm:grid-cols-3 xl:mt-0 xl:grid-cols-1 xl:gap-4">
          <TrendChart title="Resting heart rate, bpm" points={series((d) => d.rhr)} baseline={FIXTURE_BASELINE_DISPLAY.rhr} height={150} {...shared} />
          <TrendChart title="HRV (RMSSD), ms" points={series((d) => d.hrv)} baseline={FIXTURE_BASELINE_DISPLAY.hrv} height={150} {...shared} />
          <TrendChart title="Sleep score" points={series((d) => d.sleepScore)} height={150} {...shared} />
        </div>
        <p className="mt-6 text-xs text-muted xl:col-span-2" data-chart-note>
          {waiting && <>Faint rings: no sync yet. {waiting}. </>}Dotted line: your baseline.
        </p>
      </section>

      <section className="surface mt-6 rounded-3xl p-5 xl:p-8" aria-labelledby="effect-title" data-effect>
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="effect-title" className="mr-auto text-xl font-semibold tracking-tight">
            Effect so far
          </h2>
          {effects.length === 0 && waiting && <Chip tone="amber">{waiting}</Chip>}
        </div>

        {crash.length > 0 && (
          <div data-effect-block="crash">
            <h3 className="mt-5 text-sm font-medium text-muted">The hard nights, Dec 2 and Dec 3, against your baseline</h3>
            <EffectList rows={crash} />
          </div>
        )}

        <div data-effect-block="experiment">
          <h3 className="mt-6 text-sm font-medium text-muted">The experiment, Saturday and Sunday, against your baseline</h3>
          {effects.length === 0 ? (
            <p className="mt-3 text-muted" data-effect-state="not-ready">
              {EFFECT_NOT_READY}
            </p>
          ) : (
            <EffectList rows={effects} />
          )}
        </div>

        <p className="mt-5 text-sm font-medium text-ink">{EFFECT_NOTE}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          {EFFECT_CUTS} This describes one person over a few nights. It is not proof that anything caused the change.
        </p>
      </section>
    </main>
    <TabBar base={base} active="experiment" />
    </>
  );
}
