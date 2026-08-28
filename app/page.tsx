import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { StatsGrid } from "@/components/protocol";
import { GradeLegend } from "@/components/grade";

const stats = [
  { label: "Bedtime", value: "10:00 PM" },
  { label: "Wake", value: "~6:00 AM" },
  { label: "Caffeine cutoff", value: "12:00 PM" },
  { label: "Last meal", value: "6:00 PM" },
];

const live = [
  {
    href: "/sleep",
    title: "The Sleep Protocol",
    desc: "The most important appointment in the calendar, and why 10 PM is not arbitrary.",
  },
  {
    href: "/diet",
    title: "The Diet Protocol",
    desc: "Food as input, not entertainment. Animal-based baseline, closed eating window.",
  },
  {
    href: "/train",
    title: "The Training Protocol",
    desc: "Muscle as the organ of longevity. Strength, zone 2, recovery treated as training.",
  },
  {
    href: "/mind",
    title: "The Mind Protocol",
    desc: "AI therapy, dopamine, and flow. What the research supports and where it stops.",
  },
  {
    href: "/log",
    title: "The Log",
    desc: "Real data, not vibes. What the protocol claims, checked against what actually happened.",
  },
];

export default function Home() {
  return (
    <>
      <SiteNav />

      <p className="mb-3 font-mono text-[0.8rem] uppercase tracking-wide text-primary">
        Protocol, not opinion
      </p>
      <h1 className="mb-5 text-3xl font-semibold leading-tight tracking-tight text-foreground">
        You don&apos;t drift into a long, capable life. You build it, one non-negotiable at a time.
      </h1>
      <p className="mb-10 text-lg text-muted-foreground">
        Vitals.run documents the personal system I run in public: timed, logged, and defended.
        The site is not a wellness store or a supplement stack. It records the sleep, food timing,
        light, training, and discipline inputs I am testing, with evidence limits stated plainly.
      </p>

      <div className="mb-10 border-l-2 border-primary pl-5">
        <p className="mb-4 text-foreground">
          Vitals.run offers one free public plan for people who want a concrete example of a
          personal health protocol. There is no paid plan, free trial, product, coaching package,
          or individualized medical service. Read the routines, inspect the evidence grades, and
          decide what questions belong with your own qualified clinician.
        </p>
        <Link href="/sleep" className="primary-cta">
          Start with the 10 PM sleep protocol
        </Link>
      </div>

      <StatsGrid stats={stats} />

      <p className="text-foreground">
        The body doesn&apos;t negotiate. It responds to inputs, on a schedule, whether you respect
        the schedule or not. Most people find that out the hard way, repeatedly, and call it bad
        luck. It isn&apos;t luck. It&apos;s protocol debt.
      </p>

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">Everything here is graded</h2>
      <p className="mb-2 text-muted-foreground">
        The protocol is free and always will be. What is rarer than the protocol is an honest
        account of how well any of it is actually evidenced, so every claim on this site carries
        a grade.
      </p>

      <GradeLegend />

      <p className="text-[0.95rem] text-muted-foreground">
        Public evidence grading means stating that the animal-based framing on the diet page is
        the weakest-evidenced rule here, that the warm-light rule rests more on mechanism than
        outcomes, and that the dopamine section is a model rather than a law. A protocol that can
        only be defended by hiding uncertainty is a brand claim, not an honest operating system.
      </p>

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">What&apos;s live</h2>
      <div className="space-y-6">
        {live.map((l) => (
          <p key={l.href}>
            <Link href={l.href} className="cta">
              {l.title} &rarr;
            </Link>
            <br />
            <span className="text-[0.95rem] text-muted-foreground">{l.desc}</span>
          </p>
        ))}
      </div>

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">Use it with context</h2>
      <p className="text-muted-foreground">
        Vitals.run is Adam Pang&apos;s personal record and general informational material, not medical
        advice, diagnosis, or treatment. Health needs differ, and the routines shown here are not
        a guarantee of any outcome. Use the protocol to frame better questions, then involve a
        qualified health professional when a decision depends on your history, symptoms, or risk.
      </p>

      <SiteFooter label="updated as the protocol changes" />
    </>
  );
}
