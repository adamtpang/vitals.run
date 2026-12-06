import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CITATIONS } from "@/lib/citations";

export const metadata: Metadata = {
  title: "The hackathon | Vitals",
  description: "Vitals was built at the SHP x Sensor Bio Wearable Data Hackathon in Austin, December 4 to 6, 2026.",
};

const WRAP = "mx-auto w-full max-w-[75rem] px-5 sm:px-8";
const EYEBROW = "text-xs font-semibold tracking-[0.08em] uppercase";

const FACTS = [
  { term: "Event", detail: "SHP x Sensor Bio: Wearable Data Hackathon, “Hack the Waveform”" },
  { term: "Host", detail: "Silicon Hills Project, with Sensor Bio engineers on site" },
  { term: "Where", detail: "Summit House, Austin, Texas" },
  { term: "When", detail: "Friday, December 4 to Sunday, December 6, 2026" },
  { term: "Format", detail: "48 hours to build. 3 minute pitch, 2 minutes of questions, winners by majority vote of the judges." },
];

const BRIEF = [
  "Projects that use the Sensor Bio SDK in a new way",
  "Data that’s fun to collect or show off",
  "Something that could help people’s health",
  "A demo worth filming and posting",
];

// Each answer says what the app does today, and where it falls short.
const JUDGING = [
  {
    name: "Inventive",
    question: "Is it something new?",
    answer:
      "Each signal is weighed by a published heart outcome study and compared with your own normal, not an average person's. Then the change is tested on you for 48 hours.",
    where: "Tap the number",
  },
  {
    name: "Innovative",
    question: "Does it solve a real user problem?",
    answer: "A wearable gives you a score and no next step. Vitals gives one thing to change first and one action for tonight.",
    where: "The Number screen",
  },
  {
    name: "Health outcome",
    question: "Could it improve or save lives?",
    answer:
      "Every signal links to the study behind it, and there is a page to take to a doctor. One weekend on one person is not proof, and the app says so.",
    where: "The Proof screen",
  },
];

const SCHEDULE = [
  { day: "Fri, Dec 4", line: "6:00 PM kickoff, then start building" },
  { day: "Sat, Dec 5", line: "Build all day" },
  { day: "Sun, Dec 6", line: "4:00 PM submissions due. 6:00 PM demos and judging." },
];

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center gap-1 font-medium underline decoration-line underline-offset-4 hover:decoration-ink"
    >
      {children}
      <ArrowUpRight className="size-4 text-muted" aria-hidden />
    </a>
  );
}

// Everything about the event lives here, so the rest of the site can be about the app.
export default function HackathonPage() {
  const built = [
    {
      title: "What it reads",
      line: "Daily summaries from the Sensor Bio read API for every paired band: recovery, resting heart rate, HRV, breathing, sleep and steps. Read-only. For one band it also reads the raw recording: 110,284 heartbeats with the gap between each, and the pulse waveform behind them. Tap the number, then See the beats.",
    },
    {
      title: "What it does not use yet",
      line: "The Sensor Bio SDK's live stream, and raw recordings from the other bands. The band is read through one small module, so the SDK can be added as a second source.",
    },
    {
      title: "Whose data",
      line: "The demo is one real week from one band. The Others screen reads the paired bands in the hackathon group and shows them without names, only once five have a score.",
    },
    {
      title: "The coach",
      line: "A small Claude model answers questions about your number. It is given one night's numbers and the cited studies, and nothing that says who you are. Medical questions get a fixed answer: contact a clinician.",
    },
    {
      title: "Where the weights come from",
      line: `${CITATIONS.length} published population studies, each linked in the app. The scale is ours. It is not a validated risk score.`,
    },
  ];

  return (
    <div className="page-glow">
      <header className="sticky top-[env(safe-area-inset-top)] z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <div className={`${WRAP} flex h-16 items-center gap-6`}>
          <Link href="/" className="inline-flex min-h-11 items-center text-lg font-semibold tracking-tight hover:text-rose">
            Vitals
          </Link>
          <span className="ml-auto text-sm text-muted" aria-current="page">
            Hackathon
          </span>
        </div>
      </header>

      <main>
        <section className={`${WRAP} pt-12 pb-10 md:pt-16`}>
          <p className={`${EYEBROW} text-teal`}>Built in 48 hours</p>
          <h1 className="display mt-4 max-w-4xl text-4xl leading-[1.08] font-semibold sm:text-5xl xl:text-6xl">
            Vitals was built at the Sensor Bio wearable data hackathon.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            This page holds the event details: what we were asked to build, how it is judged, and how Vitals answers each question.
          </p>

          <dl data-hackathon="facts" className="mt-10 grid gap-x-10 border-t border-line sm:grid-cols-[10rem_1fr]">
            {FACTS.map((fact) => (
              <div key={fact.term} className="contents">
                <dt className="pt-4 text-sm text-muted sm:border-b sm:border-line sm:pb-4">{fact.term}</dt>
                <dd className="border-b border-line pt-1 pb-4 sm:pt-4">{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="judging-title" className="bg-carbon text-ivory">
          <div className={`${WRAP} py-12 md:py-16`}>
            <h2 id="judging-title" className={`${EYEBROW} text-ember`}>
              How it is judged
            </h2>
            <ol data-hackathon="judging" className="mt-6 grid gap-8 md:grid-cols-3 md:gap-10">
              {JUDGING.map((row) => (
                <li key={row.name} className="border-t border-ivory/15 pt-5">
                  <p className="text-sm text-ivory/70">{row.name}</p>
                  <h3 className="mt-1 text-xl font-semibold tracking-tight">{row.question}</h3>
                  <p className="mt-2 leading-relaxed text-ivory/80">{row.answer}</p>
                  <p className="mt-3 text-sm text-ivory/70">Where to see it: {row.where}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={`${WRAP} grid gap-12 py-12 md:py-16 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <h2 className={`${EYEBROW} text-teal`}>What we were asked to build</h2>
            <p className="mt-4 text-2xl leading-snug font-semibold tracking-tight">Make biometric data fun, useful, and shareable.</p>
            <ol className="mt-5 flex flex-col">
              {BRIEF.map((line, i) => (
                <li key={line} className="flex gap-4 border-t border-line py-3">
                  <span className="num text-sm text-muted">{i + 1}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-muted">From the kickoff deck. The one rule on data: no firmware access.</p>

            <h2 className={`${EYEBROW} mt-12 text-teal`}>The weekend</h2>
            <ol className="mt-4 flex flex-col">
              {SCHEDULE.map((row) => (
                <li key={row.day} className="grid gap-x-6 border-t border-line py-3 sm:grid-cols-[7rem_1fr]">
                  <span className="num text-sm text-muted">{row.day}</span>
                  <span>{row.line}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm text-muted">Times are Central Time.</p>
          </div>

          <div>
            <h2 className={`${EYEBROW} text-teal`}>What Vitals uses</h2>
            <ul data-hackathon="built" className="mt-4 flex flex-col">
              {built.map((row) => (
                <li key={row.title} className="border-t border-line py-4">
                  <h3 className="font-semibold">{row.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{row.line}</p>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-x-6">
              <Out href="https://github.com/adamtpang/vitals.run">The code on GitHub</Out>
              <Out href="https://luma.com/zz4ra24k">The event page</Out>
              <Out href="https://sensorbio.com">Sensor Bio</Out>
            </div>
          </div>
        </section>

        <section className={`${WRAP} pb-14`}>
          <div className="featured flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
            <p className="mr-auto text-xl font-semibold tracking-tight">See the app the judges see.</p>
            <a
              href="/demo"
              className="cta inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-rose px-7 font-semibold text-bg hover:brightness-110"
            >
              See your heart score
              <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
          <p className="mt-5 text-xs text-muted">Vitals is an independent project. It is not affiliated with Sensor Bio or Silicon Hills Project.</p>
        </section>
      </main>
    </div>
  );
}
