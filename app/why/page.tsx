import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Why Vitals",
  description: "Heart disease is the world's leading cause of death and it can build without a symptom. Vitals turns a band you already wear into one cited number, and a plan your own nights can test.",
};

const WRAP = "mx-auto w-full max-w-[75rem] px-5 sm:px-8";
const EYEBROW = "text-xs font-semibold tracking-[0.08em] uppercase";
const WHO = "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)";

// The thesis in three moves. Each line says only what the app does today.
const STEPS = [
  {
    title: "Read the band",
    line: "A Sensor Bio band already records resting heart rate, heart rate variability, breathing rate and sleep, every night.",
  },
  {
    title: "Weigh it with studies",
    line: "Each signal is compared with your own normal, then weighted by a published study of heart health. Every weight links to its paper.",
  },
  {
    title: "Test one change",
    line: "Vitals names the signal furthest off and the habits aimed at it. Start any day. After two nights your own numbers show whether it moved.",
  },
];

const LIMITS = [
  "It is a wellness index, not a diagnosis and not a risk score.",
  "It cannot see blood pressure or cholesterol.",
  "The studies describe large groups of people. They cannot say what will happen to you.",
  "The score is arithmetic you can open and check. The only AI is the coach, which explains your numbers and the cited studies and sends medical questions to a clinician.",
];

export default function WhyPage() {
  return (
    <div className="page-glow">
      <header className="sticky top-[env(safe-area-inset-top)] z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <div className={`${WRAP} flex h-16 items-center gap-6`}>
          <Link href="/" className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight hover:text-rose">
            Vitals
          </Link>
          <span className="ml-auto text-sm text-muted" aria-current="page">
            Why
          </span>
        </div>
      </header>

      <main>
        <section data-why="problem" className={`${WRAP} pt-12 pb-12 md:pt-16`}>
          <p className={`${EYEBROW} text-rose`}>Why Vitals exists</p>
          <h1 className="display mt-4 max-w-4xl text-4xl leading-[1.08] font-semibold sm:text-5xl xl:text-6xl">
            Heart disease kills more people than anything else, often with no warning.
          </h1>
          <p className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="display num text-6xl leading-none font-semibold text-rose sm:text-7xl">19.8M</span>
            <span className="max-w-sm text-muted">
              deaths from cardiovascular disease in 2022, about a third of all deaths worldwide.{" "}
              <a href={WHO} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-ink">
                World Health Organization
                <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </span>
          </p>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed">
            It can build for years without a symptom. Meanwhile a band on your wrist records, every night, the signals that large studies link to heart
            health. Most apps turn them into a score with no source.
          </p>
        </section>

        <section data-why="thesis" aria-labelledby="thesis-title" className="bg-carbon text-ivory">
          <div className={`${WRAP} py-12 md:py-16`}>
            <h2 id="thesis-title" className={`${EYEBROW} text-ember`}>
              The idea
            </h2>
            <p className="display mt-4 max-w-3xl text-2xl leading-snug font-semibold sm:text-3xl">
              One cited number, a plan built from it, and your own nights to test it.
            </p>
            <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
              {STEPS.map((step, i) => (
                <li key={step.title} className="border-t border-ivory/15 pt-5">
                  <p className="num text-sm text-ivory/70">{i + 1}</p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-ivory/80">{step.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section data-why="limits" aria-labelledby="limits-title" className={`${WRAP} py-12 md:py-16`}>
          <h2 id="limits-title" className={`${EYEBROW} text-muted`}>
            What it is not
          </h2>
          <ul className="mt-4 max-w-2xl border-t border-line">
            {LIMITS.map((limit) => (
              <li key={limit} className="border-b border-line py-4 leading-relaxed">
                {limit}
              </li>
            ))}
          </ul>
          <Link
            href="/demo"
            className="cta mt-10 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-rose px-7 font-semibold text-bg hover:brightness-110"
          >
            See your heart score
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </section>
      </main>
    </div>
  );
}
