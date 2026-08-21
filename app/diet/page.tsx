import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { StatsGrid, ProtocolList } from "@/components/protocol";

export const metadata: Metadata = {
  title: "Diet Protocol - vitals.run",
  description:
    "Food as input, not entertainment. The eating protocol Adam Pang runs, animal-based baseline, closed eating window, no outsourcing decisions to hunger.",
};

const stats = [
  { label: "Calories", value: "~2,300 kcal" },
  { label: "Protein", value: "150g" },
  { label: "Fat", value: "~155g" },
  { label: "Carbs", value: "<50g" },
  { label: "Last meal", value: "6:00 PM" },
  { label: "Caffeine cutoff", value: "12:00 PM" },
];

const rules = [
  { title: "Protein first, every meal.", note: "1g per lb bodyweight, non-negotiable, hit 150g before anything else on the plate counts." },
  { title: "Animal-based baseline.", note: "Meat, eggs, and whole food as the default. Seed oils and refined sugar are the exception you have to actively choose, not the default you have to actively avoid." },
  { title: "Eating window closes at 6:00 PM.", note: "Same anchor as the sleep protocol, four clear hours before bed, every night, no exceptions for what the day was like." },
  { title: "No caffeine after 12:00 PM.", note: "Half-life ~6 hours. This is a sleep rule wearing a diet costume, the two protocols share this line on purpose." },
  { title: "Electrolytes, not just water.", note: "Sodium, potassium, magnesium. Plain water without them is how you end up dehydrated while drinking constantly." },
  { title: "No convenience food as the default.", note: "If a meal wasn't planned, hunger picked it, and hunger has bad taste. Plan the next meal before you're hungry enough to skip the plan." },
  { title: "Track it, every day.", note: "Same rule as sleep. What isn't logged isn't a protocol, it's a mood." },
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
      <ProtocolList items={rules} />

      <p className="mt-10 text-[0.95rem] text-muted-foreground">
        Fasting-window start time and supplement stack are still being confirmed. Calories and
        macros above are locked and running as of today, updated again once a few weeks of
        tracked weight trend say otherwise.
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
