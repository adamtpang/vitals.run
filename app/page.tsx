import type { ComponentProps } from "react";
import Link from "next/link";
import { Activity, ArrowRight, BellRing, Check, Plug, SlidersHorizontal } from "lucide-react";
import { TrendChart, type ChartPoint } from "@/components/experiment-chart";
import { AfterHero, CountUp, InstallButton } from "@/components/landing-client";
import { StrainRing } from "@/components/strain-ring";
import { ALERT_COPY } from "@/lib/alerts";
import { pushStatus } from "@/lib/push";
import { CITATIONS, citation, shortRef } from "@/lib/citations";
import { FIXTURE_BASELINE_DISPLAY, REAL_BEAT_INTERVALS, REAL_DATA_CHIP } from "@/lib/fixtures";
import { dayLabel, waitingLine, weekday } from "@/lib/format";
import { CRASH_DAYS, EXPERIMENT_DAYS, getFixtureProfile, type ScoredDay } from "@/lib/profile";
import { actionForLever } from "@/lib/protocol";
import { roomView } from "@/lib/room";
import { METRICS } from "@/lib/score";
import { loopingPulse, tracePath } from "@/lib/waveform";

const WRAP = "mx-auto w-full max-w-[75rem] px-5 sm:px-8";
const BAND = "below-fold py-16 md:py-24";
const PRIMARY = "cta inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-rose px-7 font-semibold text-bg hover:brightness-110";
const GHOST = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-card px-6 font-semibold text-ink hover:bg-raised";
const EYEBROW = "text-xs font-semibold tracking-[0.14em] text-teal uppercase";
const H2 = "display mt-3 text-3xl leading-tight font-semibold sm:text-4xl lg:text-5xl";
const SCIENCE_IDS = ["aune-2017", "jarczok-2022", "chaput-2025", "ding-2025"];

const TILE_W = 1200;
const TILE_H = 150;

/**
 * A link from the landing page into the app. It is a full page load on purpose: the app opens on a clean
 * document, and the long landing page is not kept mounted and hidden behind it.
 */
function AppLink(props: ComponentProps<"a">) {
  return <a {...props} />;
}

function PulseMark() {
  return (
    <span className="grid size-7 place-items-center rounded-lg bg-rose-soft" aria-hidden="true">
      <svg viewBox="0 0 28 28" className="pulse-mark size-7">
        <path d="M4 15h5l2.5-7 4 12 2.5-5H24" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="stroke-rose" />
      </svg>
    </span>
  );
}

/** The synthetic pulse, drawn twice side by side. The wrapper slides one tile to the left on a loop, on the compositor. No script. */
function HeroWave() {
  const d = tracePath(loopingPulse(), TILE_W, TILE_H);
  return (
    <div data-hero-wave aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[12%] h-36 opacity-30 [contain:paint] md:h-48">
      <div className="hero-wave-track flex h-full w-[200%]">
        {[0, 1].map((tile) => (
          <svg key={tile} viewBox={`0 0 ${TILE_W} ${TILE_H}`} preserveAspectRatio="none" className="h-full w-1/2">
            <path d={d} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" className="stroke-teal" />
          </svg>
        ))}
      </div>
    </div>
  );
}

function BandArt() {
  return (
    <svg viewBox="0 0 220 120" className="h-28 w-full" aria-hidden="true">
      <rect x="86" y="0" width="48" height="120" rx="10" className="fill-raised" />
      <rect x="70" y="26" width="80" height="68" rx="18" className="fill-card stroke-teal" strokeWidth="1.5" />
      <circle cx="110" cy="60" r="7" className="fill-teal" />
      <circle cx="110" cy="60" r="15" fill="none" className="stroke-teal" strokeWidth="1" opacity="0.5" />
      <circle cx="110" cy="60" r="24" fill="none" className="stroke-teal" strokeWidth="1" opacity="0.22" />
    </svg>
  );
}

function Spark({ values }: { values: number[] }) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const x = (i: number) => 14 + (i * 192) / (values.length - 1);
  const y = (v: number) => 96 - ((v - lo) / (hi - lo || 1)) * 72;
  const low = values.indexOf(lo);
  return (
    <svg viewBox="0 0 220 120" className="h-28 w-full" aria-hidden="true">
      <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-teal" />
      {values.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r={i === low ? 5 : 3.5} className={i === low ? "fill-rose" : "fill-teal"} />
      ))}
    </svg>
  );
}

export default function Landing() {
  const profile = getFixtureProfile();
  const { score, date } = profile.morning;
  const levers = score.levers;
  const top = levers[0];
  const topSource = citation(METRICS[top.metric].citationId);
  const view = roomView(profile.room.bands, { heartStrain: score.heartStrain, topLever: top.metric });
  const days = profile.days.filter((d) => d.score);
  const charted = profile.days.filter((d) => d.score || d.pending);
  const series = (pick: (d: ScoredDay) => number | undefined): ChartPoint[] =>
    charted.map((d) => ({ date: d.date, value: pick(d), pending: d.pending }));
  const waiting = waitingLine(profile.pendingDays);
  const shared = { crash: CRASH_DAYS, experiment: EXPERIMENT_DAYS };
  const hrv = days.map((d) => d.hrv).filter((v): v is number => v !== undefined);
  const sentence = (
    <>
      Heart Strain {score.heartStrain}
      {profile.room.percentWorse !== null && <>, worse than {profile.room.percentWorse}% of the room</>}.
    </>
  );
  const proof = [
    { value: hrv.length, label: "real nights from one band" },
    { value: REAL_BEAT_INTERVALS, label: "heartbeats timed by that band" },
    { value: CITATIONS.length, label: "published studies cited" },
    { value: 1, label: "change that matters tonight" },
  ];
  const steps = [
    { n: 1, title: "Your band measures", line: "Resting heart rate, HRV, breathing, sleep and steps, every night. No new hardware.", art: <BandArt /> },
    {
      n: 2,
      title: "Vitals reads it from Sensor Bio",
      line: "Daily summaries from the Sensor Bio platform, read-only. Each night is compared with that band's own recent normal.",
      art: <Spark values={hrv} />,
    },
    {
      n: 3,
      title: "Published studies weigh it",
      line: "Each signal counts by what large studies found. Out comes one Heart Strain score, 0 to 100, and the lever to work on first.",
      art: (
        <ol className="flex h-28 flex-col justify-center gap-1.5 text-left">
          {levers.map((lever, i) => (
            <li key={lever.metric} className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm ${i === 0 ? "border-rose/40 bg-rose-soft font-semibold" : "border-line text-muted"}`}>
              <span className="num text-xs text-muted">{i + 1}</span>
              {METRICS[lever.metric].label}
            </li>
          ))}
        </ol>
      ),
    },
  ];
  const topTally = view.tally[0];
  const alertsOn = pushStatus().enabled;

  return (
    <div className="page-glow">
      <header data-section="top-bar" className="sticky top-[env(safe-area-inset-top)] z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <div className={`${WRAP} flex h-16 items-center gap-6`}>
          <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold tracking-tight">
            <PulseMark />
            Vitals
          </Link>
          <nav aria-label="Sections" className="ml-auto flex items-center gap-1 text-sm whitespace-nowrap text-muted sm:gap-4">
            <a href="#how" className="inline-flex min-h-11 items-center px-2 hover:text-ink">
              How it works
            </a>
            <a href="#science" className="inline-flex min-h-11 items-center px-2 hover:text-ink">
              Science
            </a>
            <a href="#room" className="hidden min-h-11 items-center px-2 hover:text-ink sm:inline-flex">
              The room
            </a>
          </nav>
          <AfterHero targetId="hero-cta">
            <span className="fade-up hidden md:block">
              <AppLink href="/demo" data-cta className={`${PRIMARY} min-h-11 px-5 text-sm`}>
                See your heart score
              </AppLink>
            </span>
          </AfterHero>
        </div>
      </header>

      <main>
        <section data-section="hero" className="relative">
          <HeroWave />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--color-bg),transparent_20%,transparent_80%,var(--color-bg))]" />
          <div className={`${WRAP} relative grid min-h-[calc(100svh-4rem)] items-center gap-14 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:py-10`}>
            <div>
              <p className={EYEBROW}>Built for Sensor Bio bands · Hack the Waveform</p>
              <h1 className="display mt-5 text-5xl leading-[1.02] font-semibold sm:text-6xl xl:text-7xl">
                Heart disease is silent until it isn&apos;t.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
                Most people get no warning. Your Sensor Bio band already measures the signals large studies link to heart health. Vitals turns them into one Heart Strain score and the one change to make tonight.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <AppLink id="hero-cta" href="/demo" data-cta className={`${PRIMARY} min-h-14 px-8 text-lg`}>
                  See your heart score
                  <ArrowRight className="size-5" />
                </AppLink>
                <a href="#experiment" data-cta className={`${GHOST} min-h-14`}>
                  Watch the 48-hour experiment
                </a>
              </div>
              <p className="mt-5 text-sm text-muted">
                Opens one real week from one band. No sign-up.{" "}
                <Link href="/link" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
                  I have a participant link
                </Link>
              </p>
            </div>

            <figure data-phone-mock className="phone-frame mx-auto w-[17.5rem] rounded-[2.4rem] bg-bg p-4 pb-5 xl:w-[19.5rem] xl:p-5">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>{profile.morning.title}</span>
                <span className="rounded-full border border-teal/40 px-2 py-0.5 text-teal">{REAL_DATA_CHIP}</span>
              </div>
              <StrainRing strain={score.heartStrain} className="mx-auto mt-3 w-40 xl:w-44" />
              <p className="mt-2 text-center text-sm leading-snug font-semibold">{sentence}</p>
              <div className="featured mt-4 rounded-2xl p-3.5">
                <p className="text-xs text-muted">Change first</p>
                <p className="mt-0.5 font-semibold">{METRICS[top.metric].label}</p>
                <p className="mt-1.5 text-xs leading-snug">
                  <span className="text-rose">Try tonight: </span>
                  {actionForLever(top.metric).line}
                </p>
                <p className="mt-2 text-xs text-muted">
                  {shortRef(topSource)} · {topSource.hrLabel}
                </p>
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-2 text-xs">
                {levers.slice(1).map((lever, i) => (
                  <li key={lever.metric} className="rounded-xl border border-line bg-card px-3 py-2">
                    <span className="num mr-1.5 text-muted">{i + 2}</span>
                    {METRICS[lever.metric].label}
                  </li>
                ))}
              </ul>
              <figcaption className="sr-only">The Vitals score screen, showing one real week from one band.</figcaption>
            </figure>
          </div>
        </section>

        <section data-section="proof" aria-label="By the numbers" className="border-y border-line bg-card/60">
          <dl className={`${WRAP} grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4`}>
            {proof.map((item) => (
              <div key={item.label} className="flex flex-col-reverse gap-1">
                <dt className="text-sm text-muted">{item.label}</dt>
                <dd className="display text-4xl font-semibold sm:text-5xl lg:text-6xl">
                  <CountUp value={item.value} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="how" data-section="how" className={BAND}>
          <div className={WRAP}>
            <p className={EYEBROW}>How it works</p>
            <h2 className={H2}>From your wrist to one number.</h2>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {steps.map((step) => (
                <li key={step.n} className="reveal surface rounded-3xl p-6">
                  <div className="rounded-2xl border border-line bg-bg/60 p-4">{step.art}</div>
                  <p className="num mt-6 text-sm font-semibold text-teal">Step {step.n}</p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{step.line}</p>
                </li>
              ))}
            </ol>
            <AppLink href="/demo" data-cta className={`${GHOST} mt-8`}>
              Open the real week
              <ArrowRight className="size-4" />
            </AppLink>
          </div>
        </section>

        <section id="experiment" data-section="experiment" className={`${BAND} border-t border-line`}>
          <div className={WRAP}>
            <p className={EYEBROW}>The experiment</p>
            <h2 className={H2}>A hard week, then 48 hours on purpose.</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
              One weekend, n=1. Friday is the baseline. Saturday and Sunday follow the protocol.
            </p>
            <div className="reveal surface mt-10 grid gap-8 rounded-3xl p-5 sm:p-8 lg:grid-cols-[1fr_1fr_0.8fr]">
              <TrendChart title="Resting heart rate, bpm" points={series((d) => d.rhr)} baseline={FIXTURE_BASELINE_DISPLAY.rhr} height={200} {...shared} />
              <TrendChart title="HRV (RMSSD), ms" points={series((d) => d.hrv)} baseline={FIXTURE_BASELINE_DISPLAY.hrv} height={200} {...shared} />
              <div>
                <h3 className="text-sm font-medium text-muted">The four things, each day</h3>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {profile.protocol.map((action) => (
                    <li key={action.id} className="flex items-start gap-2.5 text-sm leading-snug">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-teal-soft text-teal">
                        <Check className="size-3.5" strokeWidth={3} />
                      </span>
                      {action.line}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-xs text-muted lg:col-span-3">
                Real nights from one band. {waiting && <>Faint rings: no sync yet. {waiting}. </>}Dotted line: the baseline.
              </p>
            </div>
            <AppLink href="/demo/experiment" data-cta className={`${PRIMARY} mt-8`}>
              Start your 48 hours
            </AppLink>
          </div>
        </section>

        <section id="science" data-section="science" className={`${BAND} border-t border-line`}>
          <div className={WRAP}>
            <p className={EYEBROW}>The science</p>
            <h2 className={H2}>Every number on screen links to the paper it came from.</h2>
            <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {SCIENCE_IDS.map((id) => {
                const source = citation(id);
                return (
                  <li key={id} className="reveal">
                    <a href={source.href} target="_blank" rel="noreferrer" className="surface flex h-full flex-col rounded-3xl p-5 hover:border-teal/40">
                      <span className="text-xs text-muted">{METRICS[source.metric as keyof typeof METRICS]?.label ?? source.metric}</span>
                      <span className={`display num mt-2 text-5xl font-semibold ${source.hr < 1 ? "text-teal" : "text-rose"}`}>{source.hr.toFixed(2)}</span>
                      <span className="mt-2 text-sm leading-snug">{source.hrLabel}</span>
                      <span className="mt-auto pt-4 text-xs text-muted">
                        {shortRef(source)} · {source.journal}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted">
              These are ratios from studies of large groups. They rank what to work on. They are not your personal risk.
            </p>
            <AppLink href="/demo/coach" data-cta className={`${GHOST} mt-6`}>
              Ask the coach why
            </AppLink>
          </div>
        </section>

        <section id="room" data-section="room" className={`${BAND} border-t border-line`}>
          <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]`}>
            <div>
              <p className={EYEBROW}>The room</p>
              <h2 className={H2}>
                {topTally
                  ? `${METRICS[topTally.metric].label} is the #1 lever for ${topTally.count} of ${view.total} bands here.`
                  : "See where you sit in the room."}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">Anonymous bands only. No names, no emails, and no lever shown for fewer than 5 people.</p>
              <Link href="/room" data-cta className={`${GHOST} mt-8`}>
                See the room
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="reveal surface rounded-3xl p-5 sm:p-8">
              <div className="flex items-baseline justify-between text-sm text-muted">
                <span>Heart Strain, calm to strained</span>
                <span className="rounded-full border border-line px-2 py-0.5 text-xs">Sample room</span>
              </div>
              <svg viewBox="0 0 400 110" className="mt-4 w-full" role="img" aria-label={`Heart Strain of ${view.total} anonymous bands, with yours highlighted at ${score.heartStrain}`}>
                <line x1="10" x2="390" y1="72" y2="72" className="stroke-track" strokeWidth="2" strokeLinecap="round" />
                {view.rows.filter((r) => !r.own).map((r) => (
                  <circle key={r.label} cx={10 + r.heartStrain * 3.8} cy="72" r="6" className="fill-muted" opacity="0.55" />
                ))}
                <circle cx={10 + score.heartStrain * 3.8} cy="72" r="11" className="fill-rose" />
                <text x={10 + score.heartStrain * 3.8} y="44" textAnchor="middle" className="num fill-ink text-[15px] font-semibold">
                  you, {score.heartStrain}
                </text>
                <text x="10" y="102" className="fill-muted text-[12px]">0</text>
                <text x="390" y="102" textAnchor="end" className="fill-muted text-[12px]">100</text>
              </svg>
            </div>
          </div>
        </section>

        <section data-section="alerts" className={`${BAND} border-t border-line`}>
          <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-2`}>
            <div className="slide-in phone-frame order-last mx-auto w-[17.5rem] rounded-[2.4rem] bg-bg p-4 pb-8 lg:order-first">
              <p className="mt-3 text-center text-xs text-muted">
                {weekday(date)}, {dayLabel(date)}
              </p>
              <p className="display num mt-1 text-center text-6xl font-semibold" aria-hidden="true">
                7:02
              </p>
              <div className="surface mt-8 flex items-start gap-3 rounded-2xl p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-rose-soft text-rose">
                  <BellRing className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold">Vitals</span>
                    <span className="text-xs text-muted">now</span>
                  </p>
                  <p className="mt-0.5 text-sm leading-snug">{ALERT_COPY}</p>
                </div>
              </div>
              <div aria-hidden="true" className="mx-3 mt-2 h-10 rounded-2xl border border-line bg-card/50" />
              <div aria-hidden="true" className="mx-6 mt-2 h-8 rounded-2xl border border-line bg-card/30" />
            </div>
            <div>
              <p className={EYEBROW}>Alerts</p>
              <h2 className={H2}>Vitals taps you before the numbers turn into a pattern.</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">
                One calm nudge when resting heart rate runs more than 15% over your baseline, HRV drops more than 30%, or sleep falls under 6.5 hours.
              </p>
              <p className="mt-3 text-sm text-muted" data-alerts-build={alertsOn ? "on" : "off"}>
                {alertsOn
                  ? "Open your score and tap Turn on strain alerts. On iPhone, add Vitals to your Home Screen first."
                  : "Preview of the rule. Alerts are off in this build."}
              </p>
              <Link href="/link" data-cta className={`${GHOST} mt-8`}>
                Use my participant link
              </Link>
            </div>
          </div>
        </section>

        <section data-section="sensor-bio" className={`${BAND} border-t border-line`}>
          <div className={WRAP}>
            <p className={EYEBROW}>Built for Sensor Bio</p>
            <h2 className={H2}>One band, three ways in.</h2>
            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                { Icon: Plug, title: "API", line: "Daily summaries, read-only. Vitals never writes to the platform. This demo shows one band's real daily summaries, saved in the app." },
                { Icon: Activity, title: "Raw PPG waveform", line: "The light signal behind every number, shown for signal quality and nothing more." },
                { Icon: SlidersHorizontal, title: "Signal Studio", line: "The same strain rule, written as a platform rule and shown read-only." },
              ].map(({ Icon, title, line }) => (
                <li key={title} className="reveal surface rounded-3xl p-6">
                  <span className="grid size-11 place-items-center rounded-xl bg-teal-soft text-teal">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{line}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted">A hackathon project. Not affiliated with or endorsed by Sensor Bio.</p>
            <Link href="/waveform" data-cta className={`${GHOST} mt-6`}>
              Watch the raw waveform
            </Link>
          </div>
        </section>

        <section data-section="final-cta" className="final-glow border-t border-line">
          <div className={`${WRAP} flex flex-col items-center py-20 text-center md:py-28`}>
            <h2 className="display max-w-3xl text-4xl leading-[1.05] font-semibold sm:text-6xl">Find your one change tonight.</h2>
            <p className="mt-5 max-w-xl text-lg text-muted">One real week opens in one tap. Your own score needs a participant link.</p>
            <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
              <AppLink href="/demo" data-cta className={`${PRIMARY} min-h-14 px-8 text-lg`}>
                Find my one change
                <ArrowRight className="size-5" />
              </AppLink>
              <InstallButton className={`${GHOST} min-h-14`} />
            </div>
          </div>
        </section>
      </main>

      <AfterHero targetId="hero-cta">
      <div data-sticky-cta className="fade-up fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
        <AppLink href="/demo" data-cta className={`${PRIMARY} flex w-full`}>
          See your heart score
        </AppLink>
      </div>
      </AfterHero>
    </div>
  );
}
