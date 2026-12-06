import type { ComponentProps } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DataChip } from "@/components/data-chip";
import { StrainRing } from "@/components/strain-ring";
import { CITATIONS } from "@/lib/citations";
import { getProfile } from "@/lib/profile-source";
import { actionForLever } from "@/lib/protocol";
import { roomFor } from "@/lib/room-source";
import { METRICS, strainWord } from "@/lib/score";
import { PRESENTER_KEY } from "@/lib/tokens";
import { loopingPulse, tracePath } from "@/lib/waveform";

const WRAP = "mx-auto w-full max-w-[75rem] px-5 sm:px-8";
const WHO = "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)";
const TILE_W = 1200;
const TILE_H = 150;

/**
 * A link from the landing page into the app. It is a full page load on purpose: the app opens on a clean
 * document, and the landing page is not kept mounted and hidden behind it.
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
    <div data-hero-wave aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[8%] h-28 opacity-25 [contain:paint] md:h-40">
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

// One screen: the headline, a score read from a real band, two buttons (the demo, your own band). Then how it works, in three lines.
export default async function Landing() {
  const profile = await getProfile();
  const room = await roomFor(profile, PRESENTER_KEY);
  const { score } = profile.morning;
  const top = score.levers[0];
  const steps = [
    { title: "Your band measures", line: "Resting heart rate, HRV, breathing, sleep and steps, every night. No new hardware." },
    { title: "Vitals reads it", line: "Daily summaries from Sensor Bio, read-only. Each night is compared with your own normal, not an average person's." },
    { title: "Studies weigh it", line: `${CITATIONS.length} published heart studies set how much each signal counts. Then your own nights test the change.` },
  ];

  return (
    <div className="page-glow">
      <header data-section="top-bar" className="sticky top-[env(safe-area-inset-top)] z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <div className={`${WRAP} flex h-16 items-center gap-6`}>
          <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold tracking-tight">
            <PulseMark />
            Vitals
          </Link>
        </div>
      </header>

      <main>
        <section data-section="hero" className="relative">
          <HeroWave />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--color-bg),transparent_20%,transparent_80%,var(--color-bg))]" />
          <div className={`${WRAP} relative grid min-h-[calc(100svh-4rem)] items-center gap-10 py-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14`}>
            <div>
              <p className="text-xs font-semibold tracking-[0.08em] text-rose uppercase" data-hero-stat>
                The world&apos;s #1 killer.{" "}
                <a href={WHO} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                  19.8M deaths in 2022
                </a>
              </p>
              <h1 className="display mt-4 text-[2.5rem] leading-[1.05] font-semibold sm:text-6xl xl:text-7xl">
                Heart disease is silent. Your heart isn&apos;t.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                Vitals reads your Sensor Bio band, shows what is straining your heart, and gives you a plan to bring it down.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <AppLink
                  id="hero-cta"
                  href="/demo"
                  data-cta
                  className="cta inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-rose px-8 text-lg font-semibold text-bg hover:brightness-110"
                >
                  See the demo
                  <ArrowRight className="size-5" aria-hidden />
                </AppLink>
                <Link
                  href="/link"
                  data-cta
                  className="cta inline-flex min-h-14 items-center justify-center rounded-full border border-ink/25 px-8 text-lg font-semibold hover:border-ink"
                >
                  Open your band
                </Link>
              </div>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
                The demo is one real week from one band, no sign-up. Have a private link from the event? Open your own numbers.
              </p>
              <p className="mt-3 text-sm text-muted" data-built-on>
                Built on the{" "}
                <a href="https://sensorbio.com" target="_blank" rel="noreferrer" className="font-medium text-ink underline underline-offset-4">
                  Sensor Bio band
                </a>
                . Not affiliated with Sensor Bio.
              </p>
            </div>

            <figure data-phone-mock className="phone-frame mx-auto w-full max-w-[19.5rem] rounded-[2.4rem] bg-bg p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>{profile.morning.title}</span>
                <DataChip profile={profile} />
              </div>
              <StrainRing strain={score.heartStrain} word={strainWord(score.heartStrain)} className="mx-auto mt-3 w-44 xl:w-48" />
              <p className="mt-2 text-center text-sm leading-snug font-semibold">
                Heart Strain {score.heartStrain}
                {room.percentWorse !== null && <>, higher than {room.percentWorse}% of other bands</>}.
              </p>
              <div className="featured mt-4 rounded-2xl p-3.5">
                <p className="text-xs text-muted">Change this first</p>
                <p className="mt-0.5 font-semibold">{METRICS[top.metric].label}</p>
                {!top.nearBaseline && (
                  <p className="mt-1.5 text-xs leading-snug">
                    <span className="text-rose">Try tonight: </span>
                    {actionForLever(top.metric).line}
                  </p>
                )}
              </div>
              <figcaption className="sr-only">The Vitals number screen, showing one real week from one band.</figcaption>
            </figure>
          </div>
        </section>

        <section id="how" data-section="how" aria-labelledby="how-title" className="bg-carbon text-ivory">
          <div className={`${WRAP} py-12 md:py-16`}>
            <h2 id="how-title" className="text-xs font-semibold tracking-[0.08em] text-ember uppercase">
              How it works
            </h2>
            <ol className="mt-6 grid gap-8 md:grid-cols-3 md:gap-10">
              {steps.map((step, i) => (
                <li key={step.title} className="border-t border-ivory/15 pt-5">
                  <p className="num text-sm text-ivory/70">{i + 1}</p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-ivory/80">{step.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
    </div>
  );
}
