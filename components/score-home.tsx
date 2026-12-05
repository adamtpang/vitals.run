import Link from "next/link";
import { AlertsButton } from "@/components/alerts-button";
import { Chip } from "@/components/chip";
import { DataChip } from "@/components/data-chip";
import { ProtocolButton } from "@/components/landing-client";
import { StrainRing, strainTone } from "@/components/strain-ring";
import { TabBar } from "@/components/tab-bar";
import { citation, shortRef } from "@/lib/citations";
import { LEVER_WHY, NEAR_BASELINE_WHY } from "@/lib/lever-copy";
import type { Profile } from "@/lib/profile";
import { actionForLever } from "@/lib/protocol";
import { METRICS, STREAK_COPY, streakStates, type Lever } from "@/lib/score";
import { DEMO_TOKEN } from "@/lib/tokens";

const TONE_TEXT = { rose: "text-rose", amber: "text-amber", teal: "text-teal" } as const;

function CitationChip({ lever }: { lever: Lever }) {
  const source = citation(METRICS[lever.metric].citationId);
  return (
    <a
      href={source.href}
      target="_blank"
      rel="noreferrer"
      className="mt-3 inline-flex min-h-11 items-center"
      title={`${source.population}. ${source.caveat}`}
    >
      <Chip>
        {shortRef(source)} · {source.hrLabel}
      </Chip>
    </a>
  );
}

/** Lever one: the large card, with its action as a button. */
function FeaturedLever({ lever, base }: { lever: Lever; base: string }) {
  return (
    <li className="featured rounded-3xl p-5 sm:col-span-2 sm:p-7">
      <p className="text-xs font-semibold tracking-[0.14em] text-rose uppercase">
        <span className="num">1</span> · Change this first
      </p>
      <h3 className="display mt-2 text-3xl leading-tight font-semibold xl:text-5xl">{METRICS[lever.metric].label}</h3>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted xl:text-lg">
        {lever.nearBaseline ? NEAR_BASELINE_WHY : LEVER_WHY[lever.metric]}
      </p>
      {!lever.nearBaseline && (
        <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-line bg-bg/55 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="block text-xs font-medium text-muted">Try tonight</span>
            <span className="mt-0.5 block text-lg font-semibold xl:text-2xl">{actionForLever(lever.metric).line}</span>
          </p>
          <ProtocolButton storageKey={`vitals:protocol:${base}`} experimentHref={`${base}/experiment`} />
        </div>
      )}
      <CitationChip lever={lever} />
    </li>
  );
}

function CompactLever({ lever, rank }: { lever: Lever; rank: number }) {
  return (
    <li className="surface flex flex-col rounded-3xl p-5">
      <p className="num text-xs font-semibold text-muted">{rank}</p>
      <h3 className="mt-1 text-xl font-semibold tracking-tight">{METRICS[lever.metric].label}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {lever.nearBaseline ? NEAR_BASELINE_WHY : LEVER_WHY[lever.metric]}
      </p>
      {!lever.nearBaseline && (
        <p className="mt-3 text-sm font-medium">
          <span className="text-muted">Try tonight: </span>
          {actionForLever(lever.metric).line}
        </p>
      )}
      <div className="mt-auto">
        <CitationChip lever={lever} />
      </div>
    </li>
  );
}

export function ScoreHome({ profile, base, demo }: { profile: Profile; base: string; demo: boolean }) {
  const { score, date } = profile.morning;
  const index = profile.days.findIndex((d) => d.date === date);
  const streak = streakStates(profile.days.map((d) => d.score))[index];
  const tone = TONE_TEXT[strainTone(score.heartStrain)];

  return (
    <>
      <main className="score-glow mx-auto max-w-2xl px-5 pt-6 pb-10 xl:max-w-[75rem] xl:px-8">
        <header className="flex flex-wrap items-center gap-2">
          <Link href="/" className="mr-auto inline-flex min-h-11 items-center text-lg font-semibold tracking-tight hover:text-rose">
            Vitals
          </Link>
          {demo && <Chip tone="amber">Demo profile</Chip>}
          <DataChip profile={profile} />
        </header>

        {/* The verdict, in words and one number. The ring comes after the levers on a phone. */}
        <section aria-label="This morning" className="mt-6 flex items-center gap-5 xl:mt-10">
          <p className={`display num text-7xl leading-none font-semibold xl:hidden ${tone}`} aria-hidden="true">
            {score.heartStrain}
          </p>
          <div>
            <p className="text-sm text-muted" data-morning-title>
              {profile.morning.title}
            </p>
            <h1 className="display mt-1 text-2xl leading-tight font-semibold xl:text-5xl">
              Heart Strain <span className={`num ${tone}`}>{score.heartStrain}</span>
              {profile.room.percentWorse !== null && (
                <>
                  , worse than <span className="num">{profile.room.percentWorse}%</span> of the room
                </>
              )}
              .
            </h1>
          </div>
        </section>

        <h2 className="mt-8 text-sm font-semibold tracking-[0.14em] text-muted uppercase xl:mt-12">What to change first</h2>

        <div className="mt-3 xl:grid xl:grid-cols-[1.55fr_1fr] xl:items-start xl:gap-8">
          <ol className="grid gap-4 sm:grid-cols-2">
            {score.levers.map((lever, i) =>
              i === 0 ? <FeaturedLever key={lever.metric} lever={lever} base={base} /> : <CompactLever key={lever.metric} lever={lever} rank={i + 1} />,
            )}
          </ol>

          <section className="surface mt-4 rounded-3xl p-6 text-center xl:sticky xl:top-6 xl:mt-0 xl:p-8" aria-label="Heart Strain">
            <StrainRing strain={score.heartStrain} className="mx-auto w-52 xl:w-64" />
            <p className="mt-4 text-sm text-muted">
              Heart Score <span className="num font-semibold text-ink">{score.heartScore}</span>. Higher is calmer. This scale is
              ours, not a published risk score.
            </p>
            <p className="mt-4 text-sm">
              {streak !== "none" ? (
                <>
                  <Chip tone="rose">{STREAK_COPY[streak].label}</Chip>{" "}
                  <span className="text-muted">{STREAK_COPY[streak].line}</span>
                </>
              ) : (
                <span className="text-muted">
                  {score.strained ? "One hard night. Two in a row starts a watch." : "No strain streak."}
                </span>
              )}
            </p>
            {profile.room.percentWorse !== null && (
              <p className="mt-3 text-xs leading-relaxed text-muted" data-room-note>
                Your numbers are real. The room is {profile.room.bands.length} sample bands for now.
              </p>
            )}
            {profile.shortBaselineFlag && (
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Short baseline: this flag follows the three-day move in these numbers, not a 14-night median.
              </p>
            )}
            <Link
              href={`${base}/experiment`}
              className="cta mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-rose px-6 font-semibold text-bg hover:brightness-110"
            >
              Start the 48-hour experiment
            </Link>
            <AlertsButton token={demo ? DEMO_TOKEN : base.slice("/p/".length)} />
          </section>
        </div>
      </main>
      <TabBar base={base} active="today" />
    </>
  );
}
