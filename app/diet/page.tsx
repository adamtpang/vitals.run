import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { StatsGrid, ProtocolList } from "@/components/protocol";
import type { GradeLevel } from "@/components/grade";

export const metadata: Metadata = {
  title: "Diet Protocol - vitals.run",
  description:
    "Food as input, not entertainment. The eating protocol Adam Pang runs, animal-based baseline, closed eating window, every claim graded by how good the evidence actually is.",
};

const stats = [
  { label: "Calories", value: "~2,300 kcal" },
  { label: "Protein", value: "150g" },
  { label: "Fat", value: "~155g" },
  { label: "Carbs", value: "<50g" },
  { label: "Last meal", value: "6:00 PM" },
  { label: "Caffeine cutoff", value: "12:00 PM" },
];

const rules: { title: string; note: string; grade: GradeLevel }[] = [
  {
    title: "Protein first, every meal.",
    note: "1g per lb bodyweight, so 150g. Protein driving muscle protein synthesis and satiety is well supported in humans. The specific 1g per lb figure sits at or slightly above the top of the evidence-based range, which is usually given as 1.6 to 2.2g per kg. It is a defensible round number, not a measured optimum.",
    grade: "associated",
  },
  {
    title: "Animal-based baseline.",
    note: "Meat, eggs, and whole food as the default. Honest grade, and this is the weakest-evidenced rule on the site: there is no human trial showing an animal-based diet beats a comparable whole-food diet on hard outcomes. The seed oil case in particular is mechanistic and contested, not demonstrated. This is running because it works for adherence and satiety here, which is a real reason, just not the one usually given for it.",
    grade: "mechanistic",
  },
  {
    title: "Eating window closes at 6:00 PM.",
    note: "Same anchor as the sleep protocol, four clear hours before bed. Time-restricted eating trials mostly show benefits that track the calorie reduction it causes rather than the timing itself. The sleep-side rationale (lower overnight heart rate, better sleep quality) is the stronger half of the case.",
    grade: "associated",
  },
  {
    title: "No caffeine after 12:00 PM.",
    note: "Half-life around 6 hours. This is a sleep rule wearing a diet costume, and the two protocols share the line on purpose. Controlled trials back it directly.",
    grade: "established",
  },
  {
    title: "Electrolytes, not just water.",
    note: "Sodium, potassium, magnesium. Genuinely established for high sweat loss and heavy training. For a normally active person in a temperate week, the case is mechanistic rather than demonstrated, and the popular version of this advice is far more confident than the data.",
    grade: "mechanistic",
  },
  {
    title: "No convenience food as the default.",
    note: "If a meal wasn't planned, hunger picked it, and hunger has bad taste. This one is stronger than most diet advice: a controlled inpatient feeding trial found people ate substantially more and gained weight on ultra-processed food versus a matched unprocessed diet, with food freely available in both arms.",
    grade: "associated",
  },
  {
    title: "Track it, every day.",
    note: "Same rule as sleep. What isn't logged isn't a protocol, it's a mood. Self-monitoring improving adherence is reasonably supported; whether it improves outcomes on its own is less clear.",
    grade: "associated",
  },
];

export default function DietPage() {
  return (
    <>
      <SiteNav />
      <p className="mb-3 font-mono text-[0.8rem] uppercase tracking-wide text-primary">Protocol 002</p>
      <h1 className="mb-5 text-3xl font-semibold leading-tight tracking-tight">Food is an input, not entertainment.</h1>
      <p className="mb-10 text-lg text-muted-foreground">
        Every meal is a decision about the next twelve hours of hormones, energy, and sleep
        quality, whether you make that decision on purpose or let hunger and convenience make it
        for you. Calories and macros are locked below. Fasting-window start time and supplement
        stack are still being confirmed, flagged, not hidden.
      </p>

      <StatsGrid stats={stats} />

      <p className="text-[0.95rem] text-muted-foreground">
        Protein target set at 1g per lb of current bodyweight (150g at ~150lb), the
        non-negotiable floor before fat and carbs fill the rest. Calories are a maintenance
        estimate for longevity, not aesthetics; adjust after a few weeks of tracked weight trend,
        not by feel.
      </p>

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">What&apos;s actually running</h2>
      <p className="mb-2 text-[0.9rem] text-muted-foreground">
        Every rule carries the honest strength of its evidence.{" "}
        <Link href="/" className="cta">
          What the grades mean
        </Link>
      </p>
      <ProtocolList items={rules} />

      <p className="mt-10 text-[0.95rem] text-muted-foreground">
        Note what the grades do to this page. The macros and the caffeine cutoff hold up. The
        animal-based framing, which is the part that reads most like an identity, is the
        weakest-evidenced thing here. That is worth knowing about your own protocol rather than
        defending.
      </p>

      <p className="mt-6">
        <Link href="/" className="cta">
          &larr; vitals.run
        </Link>
      </p>

      <SiteFooter label="diet protocol" />
    </>
  );
}
