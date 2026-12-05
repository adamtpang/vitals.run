import Link from "next/link";
import { TabBar } from "@/components/tab-bar";
import { Checklist } from "@/components/checklist";
import { Chip } from "@/components/chip";
import { TrendChart, type ChartPoint } from "@/components/experiment-chart";
import { EFFECT_CUTS, EFFECT_NOTE, EFFECT_NOT_READY, effectSize, type Effect } from "@/lib/effect-size";
import { FIXTURE_BASELINE, FIXTURE_BASELINE_DISPLAY, ILLUSTRATIVE_CAPTION } from "@/lib/fixtures";
import { CRASH_DAYS, EXPERIMENT_DAYS, type Profile, type ScoredDay } from "@/lib/profile";

const DAY_NOTES = ["Baseline day", "Experiment, day 1", "Experiment, day 2"];
const PROTOCOL_DAYS: readonly string[] = EXPERIMENT_DAYS.slice(1);

const signed = (value: number, digits: number) => `${value > 0 ? "+" : ""}${value.toFixed(digits)}`;
const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
const LABEL_TONE = { small: "quiet", medium: "amber", large: "teal" } as const;

type EffectRow = { title: string; effect: Effect; change: string };

/** Protocol days (Saturday and Sunday) against the baseline window. HRV is compared in log units, shown in ms. */
function effectRows(days: ScoredDay[]): EffectRow[] {
  const protocolDays = days.filter((d) => PROTOCOL_DAYS.includes(d.date));
  const rows: EffectRow[] = [];
  const rhr = protocolDays.map((d) => d.rhr).filter((v): v is number => v !== undefined);
  const hrv = protocolDays.map((d) => d.hrv).filter((v): v is number => v !== undefined);
  const rhrBase = FIXTURE_BASELINE.rhr;
  const hrvBase = FIXTURE_BASELINE.hrv;
  const rhrEffect = rhrBase ? effectSize(rhr, { center: rhrBase.b, spread: rhrBase.s }) : null;
  const hrvEffect = hrvBase ? effectSize(hrv.map(Math.log), { center: hrvBase.b, spread: hrvBase.s }) : null;
  if (rhrEffect) rows.push({ title: "Resting heart rate", effect: rhrEffect, change: `${signed(rhrEffect.change, 1)} bpm` });
  if (hrvEffect) rows.push({ title: "HRV (RMSSD)", effect: hrvEffect, change: `${signed(mean(hrv) - FIXTURE_BASELINE_DISPLAY.hrv, 0)} ms` });
  return rows;
}

export function ExperimentView({ profile, base, token, demo }: { profile: Profile; base: string; token: string; demo: boolean }) {
  const days = profile.days.filter((d) => d.score);
  const series = (pick: (d: ScoredDay) => number | undefined): ChartPoint[] =>
    days.map((d) => ({ date: d.date, value: pick(d), illustrative: d.illustrative }));
  const shared = { crash: CRASH_DAYS, experiment: EXPERIMENT_DAYS };
  const anyIllustrative = days.some((d) => d.illustrative);
  const effects = effectRows(days);
  const effectIllustrative = days.some((d) => d.illustrative && PROTOCOL_DAYS.includes(d.date));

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
        {anyIllustrative && (
          <p className="mt-6 text-xs text-muted xl:col-span-2">
            Dashed lines and hollow dots: {ILLUSTRATIVE_CAPTION} Dotted line: your baseline.
          </p>
        )}
      </section>

      <section className="surface mt-6 rounded-3xl p-5 xl:p-8" aria-labelledby="effect-title" data-effect>
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="effect-title" className="mr-auto text-xl font-semibold tracking-tight">
            Effect so far
          </h2>
          {effects.length > 0 && effectIllustrative && <Chip tone="amber">Illustrative days</Chip>}
        </div>
        {effects.length === 0 ? (
          <p className="mt-3 text-muted" data-effect-state="not-ready">
            {EFFECT_NOT_READY}
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted">Saturday and Sunday against your baseline.</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {effects.map((row) => (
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
            <p className="mt-5 text-sm font-medium text-ink">{EFFECT_NOTE}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {EFFECT_CUTS} This describes one person over two days. It is not proof that the plan caused the change.
            </p>
          </>
        )}
      </section>
    </main>
    <TabBar base={base} active="experiment" />
    </>
  );
}
