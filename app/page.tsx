import { SiteNav } from "@/components/site-nav";
import type { ComponentProps } from "react";

import { BandDoor } from "@/components/band-door";
import { ArrowRight } from "lucide-react";
import { DataChip } from "@/components/data-chip";
import { StrainRing } from "@/components/strain-ring";
import { CITATIONS } from "@/lib/citations";
import { getProfile } from "@/lib/profile-source";
import { actionForLever } from "@/lib/protocol";
import { METRICS } from "@/lib/score";
import { SCORE_NAME, shownScore, shownWord } from "@/lib/strain-bands";
import { dayLabel } from "@/lib/format";

const WRAP = "mx-auto w-full max-w-[75rem] px-5 sm:px-8";
const WHO = "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)";

/**
 * A link from the landing page into the app. It is a full page load on purpose: the app opens on a clean
 * document, and the landing page is not kept mounted and hidden behind it.
 */
function AppLink(props: ComponentProps<"a">) {
  return <a {...props} />;
}

// One screen: the headline, a score read from a real band, two buttons (the demo, your own band). Then how it works, in three lines.
export default async function Landing() {
  const profile = await getProfile();
  const { score } = profile.morning;
  const top = score.levers[0];
  // The phone shows the same band on its best night of the week, with the worst night under it.
  const best = profile.days.reduce<(typeof profile.days)[number] | null>((low, day) => (day.score && (!low?.score || day.score.heartStrain < low.score.heartStrain) ? day : low), null);
  const bestScore = best?.score ?? score;
  const steps = [
    { title: "Your band measures", line: "Resting heart rate, HRV, breathing, sleep and steps, every night. No new hardware." },
    { title: "Vitals reads it", line: "Daily summaries from Sensor Bio, read-only. Each night is compared with your own normal, not an average person's." },
    { title: "Studies weigh it", line: `${CITATIONS.length} published heart studies set how much each signal counts. Then your own nights test the change.` },
  ];

  return (
    <div className="page-glow">
      <SiteNav section="top-bar" />

      <main>
        <section data-section="hero" className="hero-orange relative -mt-16 pt-16 text-ivory">
          <div className={`${WRAP} relative grid min-h-[calc(100svh-4rem)] items-center gap-10 py-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14`}>
            <div>
              <p className="text-xs font-semibold tracking-[0.08em] text-[#ffe0c0] uppercase" data-hero-stat>
                World Health Organization:{" "}
                <a href={WHO} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                  19.8M deaths in 2022
                </a>
              </p>
              <h1 className="hero-title mt-4 text-[2.25rem] leading-[1.08] font-semibold sm:text-5xl xl:text-6xl">
                Heart disease is the #1 killer of humans. Start your prevention today.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed font-medium text-ivory">
                Vitals reads your Sensor Bio band, shows how well your heart recovered overnight, and gives you a plan to bring that number up.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <AppLink
                  id="hero-cta"
                  href="/demo"
                  data-cta
                  className="cta inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-white px-8 text-lg font-semibold text-ink hover:bg-ivory"
                >
                  See the demo
                  <ArrowRight className="size-5" aria-hidden />
                </AppLink>
                <BandDoor className="cta inline-flex min-h-14 items-center justify-center rounded-full border-2 border-ivory/80 px-8 text-lg font-semibold text-ivory hover:border-ivory" />
              </div>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ivory">
                The demo is one real week from one band, no sign-up. Have a private link from the event? Open your own numbers.
              </p>
              <p className="mt-3 text-sm text-ivory" data-built-on>
                Built on the{" "}
                <a href="https://sensorbio.com" target="_blank" rel="noreferrer" className="font-medium text-ivory underline underline-offset-4">
                  Sensor Bio band
                </a>
                . Not affiliated with Sensor Bio.
              </p>
            </div>

            <figure data-phone-mock className="phone-frame mx-auto w-full max-w-[19.5rem] rounded-[2.4rem] bg-bg p-5 text-ink">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>{best ? `Best night, ${dayLabel(best.date)}` : profile.morning.title}</span>
                <DataChip profile={profile} />
              </div>
              <StrainRing strain={bestScore.heartStrain} word={shownWord(bestScore.heartStrain)} className="mx-auto mt-3 w-44 xl:w-48" />
              <p className="mt-2 text-center text-sm leading-snug font-semibold">
                {SCORE_NAME} {shownScore(bestScore.heartStrain)}, every signal near this band&apos;s normal.
              </p>
              <div className="featured mt-4 rounded-2xl p-3.5">
                <p className="text-xs text-muted">Same band, worst night that week</p>
                <p className="mt-0.5 font-semibold">
                  {SCORE_NAME} {shownScore(score.heartStrain)}: {METRICS[top.metric].label}
                </p>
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
