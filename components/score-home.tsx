import Link from "next/link";
import { Chip } from "@/components/chip";
import { StrainRing } from "@/components/strain-ring";
import { citation, shortRef } from "@/lib/citations";
import { dayLabel, weekday } from "@/lib/format";
import { LEVER_WHY, NEAR_BASELINE_WHY } from "@/lib/lever-copy";
import type { Profile } from "@/lib/profile";
import { actionForLever } from "@/lib/protocol";
import { METRICS, STREAK_COPY, streakStates, type Lever } from "@/lib/score";

function LeverCard({ lever, rank }: { lever: Lever; rank: number }) {
  const def = METRICS[lever.metric];
  const source = citation(def.citationId);
  const first = rank === 1;
  return (
    <li className="rounded-2xl border border-line bg-card p-5 xl:p-7">
      <div className="flex items-baseline gap-3">
        <span className="num text-sm text-muted">{rank}</span>
        <h2 className={`font-semibold tracking-tight ${first ? "text-2xl xl:text-5xl" : "text-xl xl:text-2xl"}`}>
          {def.label}
        </h2>
      </div>
      <p className={`mt-3 leading-relaxed text-muted ${first ? "xl:text-xl" : ""}`}>
        {lever.nearBaseline ? NEAR_BASELINE_WHY : LEVER_WHY[lever.metric]}
      </p>
      {!lever.nearBaseline && (
        <p className={`mt-4 font-medium text-ink ${first ? "text-lg xl:text-2xl" : ""}`}>
          <span className="text-rose">Try: </span>
          {actionForLever(lever.metric).line}
        </p>
      )}
      <a
        href={source.href}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-flex min-h-11 items-center"
        title={`${source.population}. ${source.caveat}`}
      >
        <Chip>
          {shortRef(source)} · {source.hrLabel}
        </Chip>
      </a>
    </li>
  );
}

export function ScoreHome({ profile, base, demo }: { profile: Profile; base: string; demo: boolean }) {
  const { score, date } = profile.morning;
  const index = profile.days.findIndex((d) => d.date === date);
  const streak = streakStates(profile.days.map((d) => d.score))[index];

  return (
    <main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-7xl xl:px-10">
      <header className="flex flex-wrap items-center gap-2">
        <Link href="/" className="mr-auto inline-flex min-h-11 items-center text-sm font-semibold tracking-tight hover:text-rose">
          Vitals
        </Link>
        {demo && <Chip tone="amber">Demo profile</Chip>}
        {profile.source === "fixture" && <Chip>Sample data</Chip>}
      </header>

      <p className="mt-8 text-sm text-muted">
        {weekday(date)}, {dayLabel(date)}
      </p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight xl:text-4xl">What to change first</h1>

      <div className="mt-6 xl:grid xl:grid-cols-[1.5fr_1fr] xl:gap-12">
        <ol className="flex flex-col gap-4">
          {score.levers.map((lever, i) => (
            <LeverCard key={lever.metric} lever={lever} rank={i + 1} />
          ))}
        </ol>

        <section className="mt-10 xl:mt-0" aria-label="Heart Strain">
          <StrainRing strain={score.heartStrain} className="mx-auto w-56 xl:w-72" />
          <p className="mt-6 text-center text-xl font-semibold tracking-tight xl:text-2xl">
            Heart Strain <span className="num">{score.heartStrain}</span>
            {profile.room.percentWorse !== null && (
              <>
                , worse than <span className="num">{profile.room.percentWorse}%</span> of the room
              </>
            )}
            .
          </p>
          <p className="mt-2 text-center text-sm text-muted">
            Heart Score <span className="num">{score.heartScore}</span>. Higher is calmer. This scale is ours, not a
            published risk score.
          </p>
          <p className="mt-5 text-center text-sm">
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
          {profile.shortBaselineFlag && (
            <p className="mt-4 text-center text-xs leading-relaxed text-muted">
              Short baseline: this flag follows the three-day move in these numbers, not a 14-night median.
            </p>
          )}
          <div className="mt-8 flex flex-col items-center gap-3">
            <Link
              href={`${base}/experiment`}
              className="rounded-full bg-rose px-6 py-3 font-semibold text-bg transition hover:brightness-110"
            >
              Start the 48-hour experiment
            </Link>
            <nav className="flex flex-wrap justify-center gap-x-5 text-sm text-muted" aria-label="More">
              <Link href={`${base}/coach`} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
                Coach
              </Link>
              <Link href="/waveform" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
                Pulse waveform
              </Link>
              <Link href="/room" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
                See the room
              </Link>
            </nav>
          </div>
        </section>
      </div>
    </main>
  );
}
