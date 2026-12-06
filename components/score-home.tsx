import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AlertsButton } from "@/components/alerts-button";
import { Chip } from "@/components/chip";
import { CoachDrawer } from "@/components/coach-drawer";
import { CoachPanel } from "@/components/coach-panel";
import { DataChip } from "@/components/data-chip";
import { HowMade } from "@/components/how-made";
import { strainTone } from "@/components/strain-ring";
import { TabBar } from "@/components/tab-bar";
import { WhatIfNumber, WhatIfProvider, WhatIfSwitch } from "@/components/what-if";
import { citation, shortRef } from "@/lib/citations";
import { coachContext, strainIfNormal, whatIfTable } from "@/lib/forecast";
import { LEVER_WHY, NEAR_BASELINE_WHY } from "@/lib/lever-copy";
import type { Profile } from "@/lib/profile";
import { actionForLever } from "@/lib/protocol";
import type { RoomContext } from "@/lib/room-source";
import { METRICS, STREAK_COPY, strainWord, streakStates, type Lever } from "@/lib/score";
import { DEMO_TOKEN } from "@/lib/tokens";

const TONE_TEXT = { rose: "text-rose", amber: "text-amber", teal: "text-teal" } as const;

function CitationChip({ lever }: { lever: Lever }) {
  const source = citation(METRICS[lever.metric].citationId);
  return (
    <a href={source.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center" title={`${source.population}. ${source.caveat}`}>
      <Chip>
        {shortRef(source)} · {source.hrLabel}
      </Chip>
    </a>
  );
}

/** Lever one: the one thing, why it matters, and the one action. */
function FirstLever({ lever, base, from, to }: { lever: Lever; base: string; from: number; to: number }) {
  return (
    <li className="featured rounded-3xl p-5 sm:p-7" data-lever="first">
      <p className="text-xs font-semibold tracking-[0.08em] text-rose uppercase">Change this first</p>
      <h3 className="display mt-2 text-3xl leading-tight font-semibold xl:text-4xl">{METRICS[lever.metric].label}</h3>
      <p className="mt-3 leading-relaxed text-muted">{lever.nearBaseline ? NEAR_BASELINE_WHY : LEVER_WHY[lever.metric]}</p>
      {!lever.nearBaseline && (
        <p className="mt-4 rounded-2xl border border-line bg-bg/55 p-4">
          <span className="block text-xs font-medium text-muted">Try tonight</span>
          <span className="mt-0.5 block text-lg font-semibold">{actionForLever(lever.metric).line}</span>
        </p>
      )}
      {!lever.nearBaseline && to < from && (
        <p className="mt-3 text-sm leading-relaxed" data-forecast="first">
          If it returns to your normal, Heart Strain goes from <span className="num font-semibold">{from}</span> to{" "}
          <span className="num font-semibold text-teal">{to}</span>.{" "}
          <span className="text-muted">Arithmetic on this night, not a promise.</span>
        </p>
      )}
      <WhatIfSwitch metric={lever.metric} className="mt-1" />
      <Link
        href={`${base}/experiment`}
        className="cta mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-rose px-6 font-semibold text-bg hover:brightness-110"
      >
        Start the 48-hour experiment
        <ArrowRight className="size-4" aria-hidden />
      </Link>
      <div className="mt-2">
        <CitationChip lever={lever} />
      </div>
    </li>
  );
}

function NextLever({ lever, rank, from, to }: { lever: Lever; rank: number; from: number; to: number }) {
  return (
    <li className="surface flex flex-wrap items-center gap-x-3 rounded-2xl px-4 py-1.5" data-lever="next">
      <span className="num text-xs font-semibold text-muted">{rank}</span>
      <h3 className="mr-auto font-semibold">
        {METRICS[lever.metric].label}
        {lever.nearBaseline && <span className="ml-2 text-sm font-normal text-muted">near your normal</span>}
        {!lever.nearBaseline && to < from && (
          <span className="num ml-2 text-sm font-normal text-muted" data-forecast="next">
            {from} to {to} at your normal
          </span>
        )}
      </h3>
      <CitationChip lever={lever} />
      <WhatIfSwitch metric={lever.metric} className="basis-full border-t border-line" />
    </li>
  );
}

// Screen one, the number. One score, the one thing to change, one action. Tap the number to see how it was made.
export function ScoreHome({ profile, base, demo, room }: { profile: Profile; base: string; demo: boolean; room: RoomContext }) {
  const { score, date } = profile.morning;
  const index = profile.days.findIndex((d) => d.date === date);
  const streak = streakStates(profile.days.map((d) => d.score))[index];
  const tone = TONE_TEXT[strainTone(score.heartStrain)];
  const others = room.view.total - 1;
  const from = score.heartStrain;
  const adverse = score.levers.filter((l) => !l.nearBaseline).map((l) => l.metric);

  return (
    <WhatIfProvider table={whatIfTable(score)}>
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
              label={`Heart Strain ${score.heartStrain} out of 100. See how this number was made.`}
              word={strainWord(score.heartStrain)}
              ringClassName="mx-auto mt-2 w-72 xl:w-80"
            >
              <HowMade profile={profile} />
            </WhatIfNumber>
            <h1 className="display mt-2 text-2xl leading-tight font-semibold xl:text-4xl">
              Heart Strain <span className={`num ${tone}`}>{score.heartStrain}</span>
              {room.percentWorse !== null && (
                <>
                  , higher than <span className="num">{room.percentWorse}%</span> of other bands
                </>
              )}
              .
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-muted" data-room-note data-room-live={room.live}>
              {room.live
                ? `Compared with ${others} real anonymous bands.`
                : `Your numbers are real. The other ${others} bands are samples for now.`}
            </p>
          </section>

          <section aria-labelledby="levers-title" className="mt-8 xl:mt-4">
            <h2 id="levers-title" className="sr-only">
              What to change first
            </h2>
            <ol className="flex flex-col gap-3">
              {score.levers.map((lever, i) =>
                i === 0 ? (
                  <FirstLever key={lever.metric} lever={lever} base={base} from={from} to={strainIfNormal(score, [lever.metric])} />
                ) : (
                  <NextLever key={lever.metric} lever={lever} rank={i + 1} from={from} to={strainIfNormal(score, [lever.metric])} />
                ),
              )}
            </ol>

            <CoachDrawer>
              <CoachPanel levers={adverse} protocol={profile.protocol} context={coachContext(profile)} chatOnly token={demo ? DEMO_TOKEN : base.slice("/p/".length)} />
            </CoachDrawer>
            <div data-notes className="mt-5 border-t border-line pt-4">
            <p className="text-sm">
              {streak !== "none" ? (
                <>
                  <Chip tone="rose">{STREAK_COPY[streak].label}</Chip> <span className="text-muted">{STREAK_COPY[streak].line}</span>
                </>
              ) : (
                <span className="text-muted">{score.strained ? "One hard night. Two in a row starts a watch." : "No strain streak."}</span>
              )}
            </p>
            {profile.shortBaselineFlag && (
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Short baseline: this flag follows the three-day move in these numbers, not a 14-night median.
              </p>
            )}
            <AlertsButton token={demo ? DEMO_TOKEN : base.slice("/p/".length)} />
            </div>
          </section>
        </div>
      </main>
      <TabBar base={base} active="today" />
    </WhatIfProvider>
  );
}
