import { ViewTransition } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AlertsButton } from "@/components/alerts-button";
import { CheckinsProvider } from "@/components/checkins";
import { Chip } from "@/components/chip";
import { CoachDrawer } from "@/components/coach-drawer";
import { CoachPanel } from "@/components/coach-panel";
import { DataChip } from "@/components/data-chip";
import { TrendChart, type ChartPoint } from "@/components/experiment-chart";
import { Fold } from "@/components/fold";
import { HowMade } from "@/components/how-made";
import { NightRead, StrainScale } from "@/components/night-read";
import { PlanMonth } from "@/components/plan-month";
import { PlanToday } from "@/components/plan-today";
import { PulseTerrain } from "@/components/pulse-terrain";
import { TONE_TEXT, strainTone } from "@/components/strain-ring";
import { TabBar } from "@/components/tab-bar";
import { WhatIfNumber, WhatIfProvider, WhatIfSwitch } from "@/components/what-if";
import { citation, shortRef } from "@/lib/citations";
import { SIGNAL_UNIT, coachContext, showSignal, whatIfTable } from "@/lib/forecast";
import { planFor } from "@/lib/plan";
import type { Profile, ScoredDay } from "@/lib/profile";
import { actionForLever } from "@/lib/protocol";
import type { RoomContext } from "@/lib/room-source";
import { METRICS, STREAK_COPY, streakStates, type Lever, type MetricId } from "@/lib/score";
import { SCORE_NAME, shownScore, shownWord } from "@/lib/strain-bands";
import { DEMO_TOKEN } from "@/lib/tokens";

function CitationChip({ lever }: { lever: Lever }) {
  const source = citation(METRICS[lever.metric].citationId);
  return (
    <a
      href={source.href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center text-xs text-muted underline decoration-line underline-offset-4 hover:text-ink"
      title={`${source.population}. ${source.caveat}`}
    >
      {shortRef(source)} · {source.hrLabel.match(/\b(?:RR|HR) [\d.]+/)?.[0] ?? source.hrLabel}
    </a>
  );
}

/** How far the signal sat on the wrong side of this band's normal. Three usual swings fills it. */
function OffNormalBar({ z }: { z: number }) {
  return (
    <span className="mt-3 block h-1 overflow-hidden rounded-full bg-track" aria-hidden="true">
      <span className="block h-full rounded-full bg-ink" style={{ width: `${Math.min(100, Math.max(3, (z / 3) * 100))}%` }} />
    </span>
  );
}

/** Lever one: the one thing, last night's reading, and the one action. The why is in the sheet behind the number. */
function FirstLever({ lever, base, reading }: { lever: Lever; base: string; reading?: Reading }) {
  return (
    <div data-lever="first">
      <p className="text-xs font-semibold tracking-[0.08em] text-rose uppercase">Change this first</p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="display text-3xl leading-tight font-semibold xl:text-4xl">{METRICS[lever.metric].label}</h3>
        <p className="num text-sm text-muted">{lever.nearBaseline || !reading ? "Near your normal" : <ReadingLine reading={reading} />}</p>
      </div>
      <OffNormalBar z={lever.z} />
      {!lever.nearBaseline && (
        <p className="mt-3">
          <span className="block text-xs font-medium text-muted">Try tonight</span>
          <span className="mt-0.5 block text-lg font-semibold">{actionForLever(lever.metric).line}</span>
        </p>
      )}
      <Link
        href={`${base}/experiment`}
        className="cta mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-rose px-6 font-semibold text-bg hover:brightness-110"
      >
        See your game plan
        <ArrowRight className="size-4" aria-hidden />
      </Link>
      <Fold label="Why it counts" className="mt-1">
        <p data-first-source>
          <CitationChip lever={lever} />
        </p>
        <WhatIfSwitch metric={lever.metric} />
      </Fold>
    </div>
  );
}

function NextLever({ lever, rank, reading }: { lever: Lever; rank: number; reading?: Reading }) {
  return (
    <li className="pt-4 pb-2" data-lever="next">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <span className="num text-xs font-semibold text-muted">{rank}</span>
        <h3 className="mr-auto font-semibold">{METRICS[lever.metric].label}</h3>
        <p className="num text-sm text-muted">{lever.nearBaseline || !reading ? "Near your normal" : <ReadingLine reading={reading} />}</p>
      </div>
      <OffNormalBar z={lever.z} />
      <WhatIfSwitch metric={lever.metric} className="mt-1" />
      <CitationChip lever={lever} />
    </li>
  );
}

type Reading = { value: string; normal?: string };

function ReadingLine({ reading }: { reading: Reading }) {
  return (
    <>
      {reading.value}
      {reading.normal && <> · your normal {reading.normal}</>}
    </>
  );
}

// Screen one, the number. One score, the one thing to change, one action. Tap the number to see how it was made.
export function ScoreHome({ profile, base, demo, room }: { profile: Profile; base: string; demo: boolean; room: RoomContext }) {
  const { score, date } = profile.morning;
  const index = profile.days.findIndex((d) => d.date === date);
  const streak = streakStates(profile.days.map((d) => d.score))[index];
  const tone = TONE_TEXT[strainTone(score.heartStrain)];
  const others = room.view.total - 1;
  const day = profile.days.find((d) => d.date === date);
  const pulse = profile.beats && profile.beats.hard.night === date ? profile.beats.hard : undefined;
  const reading = (metric: MetricId): Reading | undefined => {
    const raw = day?.[metric as "rhr" | "hrv" | "resp" | "steps"];
    if (typeof raw !== "number") return undefined;
    const base = profile.morning.baseline[metric];
    const unit = metric === "resp" ? "a min" : SIGNAL_UNIT[metric];
    return {
      value: `${showSignal(metric, raw)}${unit ? ` ${unit}` : ""}`,
      normal: base ? showSignal(metric, METRICS[metric].log ? Math.exp(base.b) : base.b) : undefined,
    };
  };
  const adverse = score.levers.filter((l) => !l.nearBaseline).map((l) => l.metric);
  const token = demo ? DEMO_TOKEN : base.slice("/p/".length);
  const plan = planFor(score, profile.protocol);
  const charted = profile.days.filter((d) => d.score || d.pending);
  const series = (pick: (d: ScoredDay) => number | undefined): ChartPoint[] => charted.map((d) => ({ date: d.date, value: pick(d), pending: d.pending }));
  const marks = { crash: profile.crashDays, experiment: [] };

  return (
    <WhatIfProvider table={whatIfTable(score)}>
      <ViewTransition>
<main className="score-glow mx-auto max-w-2xl px-5 pt-6 pb-10 xl:max-w-[70rem] xl:px-8">
        <header className="flex flex-wrap items-center gap-2">
          <Link href="/" className="mr-auto inline-flex min-h-11 min-w-11 items-center text-lg font-semibold tracking-tight hover:text-rose">
            Vitals
          </Link>
          {demo && <Chip tone="amber">Demo profile</Chip>}
          <DataChip profile={profile} />
        </header>

        <div className="xl:mt-6 xl:grid xl:grid-cols-[0.9fr_1.1fr] xl:items-start xl:gap-12">
          <section aria-label="This morning" className="mt-4 flex flex-col items-center text-center xl:sticky xl:top-8">
            <p className="text-sm text-muted" data-morning-title>
              {profile.morning.title}
            </p>
            <WhatIfNumber
              label={`${SCORE_NAME} ${shownScore(score.heartStrain)} out of 100. See how this number was made.`}
              word={shownWord(score.heartStrain)}
              ringClassName="mx-auto mt-2 w-72 xl:w-80"
              backdrop={pulse && <PulseTerrain samples={pulse.samples} className="absolute inset-x-0 bottom-2 -z-10 h-44 w-full" />}
            >
              <HowMade profile={profile} />
            </WhatIfNumber>
            <StrainScale strain={score.heartStrain} />
            <h1 className="sr-only">
              {SCORE_NAME} {shownScore(score.heartStrain)}
              {room.percentWorse !== null && `, lower than ${room.percentWorse}% of other bands`}.
            </h1>
            {room.percentWorse !== null && (
              <p className="mt-1 text-muted" aria-hidden="true">
                Lower than <span className={`num font-semibold ${tone}`}>{room.percentWorse}%</span> of other bands
              </p>
            )}
            <p className="mt-1 text-xs text-muted" data-room-note data-room-live={room.live}>
              {room.live ? `${others} real anonymous bands` : `The other ${others} bands are samples for now`}
            </p>
            {pulse && (
              <p className="text-xs text-muted" data-pulse-caption>
                Behind the number: your pulse at {pulse.clock}
              </p>
            )}
          </section>

          <section aria-labelledby="levers-title" className="mt-8 xl:mt-4">
            <h2 id="levers-title" className="sr-only">
              What to change first
            </h2>
            <NightRead score={score} />
            {score.levers[0] && <FirstLever lever={score.levers[0]} base={base} reading={reading(score.levers[0].metric)} />}

            <CoachDrawer>
              <CoachPanel levers={adverse} protocol={profile.protocol} context={coachContext(profile)} chatOnly token={demo ? DEMO_TOKEN : base.slice("/p/".length)} />
            </CoachDrawer>
            {score.levers.length > 1 && (
              <Fold label={score.levers.length === 2 ? "1 more signal" : `${score.levers.length - 1} more signals`} className="mt-3">
                <ol className="divide-y divide-line">
                  {score.levers.slice(1).map((lever, i) => (
                    <NextLever key={lever.metric} lever={lever} rank={i + 2} reading={reading(lever.metric)} />
                  ))}
                </ol>
              </Fold>
            )}
            <Fold label="Alerts and notes" data-notes>
            <p className="text-sm">
              {streak !== "none" ? (
                <>
                  <Chip tone="rose">{STREAK_COPY[streak].label}</Chip> <span className="text-muted">{STREAK_COPY[streak].line}</span>
                </>
              ) : (
                <span className="text-muted">{score.strained ? "One hard night. Two in a row starts a watch." : "No hard-night streak."}</span>
              )}
            </p>
            {profile.shortBaselineFlag && (
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Short baseline: this follows your last three days, not 14 nights.
              </p>
            )}
            <AlertsButton token={demo ? DEMO_TOKEN : base.slice("/p/".length)} />
            </Fold>
          </section>
        </div>

        <section aria-labelledby="plan-title" className="mt-12 xl:max-w-2xl" data-plan-inline>
          <h2 id="plan-title" className="display text-3xl xl:text-4xl">
            Your game plan
          </h2>
          <p className="mt-1 text-muted">Built from your number. Start any day.</p>
          <CheckinsProvider token={token} demo={demo}>
            <div className="mt-5">
              <PlanToday plan={plan} />
              <PlanMonth plan={plan} />
            </div>
          </CheckinsProvider>
        </section>

        <section aria-labelledby="data-title" className="mt-12" data-week-inline>
          <h2 id="data-title" className="display text-3xl xl:text-4xl">
            Your week
          </h2>
          <p className="mt-1 text-muted">Dotted line: your normal.</p>
          <div className="surface mt-5 rounded-3xl p-5 xl:grid xl:grid-cols-[1.25fr_1fr] xl:gap-x-12 xl:p-8">
            <TrendChart title={SCORE_NAME} points={series((d) => (d.score ? shownScore(d.score.heartStrain) : undefined))} min={0} max={100} height={220} main status {...marks} />
            <div className="mt-8 grid gap-8 sm:grid-cols-3 xl:mt-0 xl:grid-cols-1 xl:gap-4">
              <TrendChart title="Resting heart rate, bpm" points={series((d) => d.rhr)} baseline={profile.baselineDisplay.rhr} height={150} {...marks} />
              <TrendChart title="HRV (RMSSD), ms" points={series((d) => d.hrv)} baseline={profile.baselineDisplay.hrv} height={150} {...marks} />
              <TrendChart title="Sleep score" points={series((d) => d.sleepScore)} height={150} {...marks} />
            </div>
          </div>
        </section>
      </main>
</ViewTransition>
      <TabBar base={base} active="today" />
    </WhatIfProvider>
  );
}
