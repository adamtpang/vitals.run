import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { StatsGrid } from "@/components/protocol";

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
    desc: "Does AI therapy actually work, especially for men? The research, and where the real risk is.",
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
        This is the system I run daily, in public: timed, logged, defended. Not a wellness blog.
        Not a stack to sell you. The inputs that keep the machine running, sleep, food timing,
        light, discipline, stated plainly and kept current.
      </p>

      <StatsGrid stats={stats} />

      <p className="text-foreground">
        The body doesn&apos;t negotiate. It responds to inputs, on a schedule, whether you respect
        the schedule or not. Most people find that out the hard way, repeatedly, and call it bad
        luck. It isn&apos;t luck. It&apos;s protocol debt.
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

      <SiteFooter label="logged daily, updated as the protocol changes" />
    </>
  );
}
