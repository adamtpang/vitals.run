import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { StatsGrid, ProtocolTimeline, ProtocolList } from "@/components/protocol";

export const metadata: Metadata = {
  title: "Training Protocol - vitals.run",
  description:
    "Muscle is the organ of longevity. The training protocol Adam Pang runs, strength, zone 2, recovery treated as training, not an afterthought.",
};

const stats = [
  { label: "Frequency", value: "3x / week" },
  { label: "Structure", value: "Full-body A/B" },
  { label: "Zone 2", value: "daily walk" },
  { label: "Mobility", value: "locking in" },
];

const dayA = [
  { t: "Squat", d: "3x5, back squat or goblet squat, main lower lift" },
  { t: "Bench press", d: "3x5, horizontal push" },
  { t: "Barbell row", d: "3x8, horizontal pull" },
  { t: "Loaded carry", d: "3x40m, grip and core, farmer's carry" },
];

const dayB = [
  { t: "Deadlift", d: "3x5, deadlift or RDL, hinge pattern" },
  { t: "Overhead press", d: "3x5, vertical push" },
  { t: "Pull-up", d: "3x8, vertical pull, or lat pulldown" },
  { t: "Hanging leg raise", d: "3xfailure, or plank, 45s" },
];

const rules = [
  { title: "Strength train, non-negotiable.", note: "Muscle is the organ of longevity, it's the tissue most directly traded away by aging and most directly defended by resistance training." },
  { title: "Zone 2 most days.", note: "Daily walking is the floor, not a bonus. Cardiovascular base doesn't require a gym, it requires not skipping it." },
  { title: "Recovery is training, not its absence.", note: "The sleep protocol is load-bearing here, you cannot out-train a broken 10 PM bedtime." },
  { title: "Log load, don't guess it.", note: "Weight, reps, and how it felt, written down. Memory rounds up on effort and down on results." },
  { title: "Progress the load, not the plan.", note: "Same split, heavier or cleaner each cycle. Add weight when every set hits the top of its rep range." },
];

export default function TrainPage() {
  return (
    <>
      <SiteNav />
      <p className="mb-3 font-mono text-[0.8rem] uppercase tracking-wide text-primary">Protocol 003</p>
      <h1 className="mb-5 text-3xl font-semibold leading-tight tracking-tight">
        The body has to carry you for eighty more years. Train it like it does.
      </h1>
      <p className="mb-10 text-lg text-muted-foreground">
        Not training for a look. Training for grip strength at ninety, for a heart that doesn&apos;t
        quit on a flight of stairs, for a body that fails last instead of first. Split is locked
        below. Current working weights and mobility work are still being confirmed, flagged, not
        faked.
      </p>

      <StatsGrid stats={stats} />

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">The split</h2>
      <p className="mb-4 text-[0.95rem] text-muted-foreground">
        Full-body, twice through the week, alternating A/B, the most efficient structure at 2-3
        sessions/week and forgiving if a day gets dropped. One rest day between sessions where the
        week allows it. Week 1: A-B-A. Week 2: B-A-B.
      </p>

      <ProtocolTimeline rows={dayA} label="Day A" />
      <ProtocolTimeline rows={dayB} label="Day B" />

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">What&apos;s actually running</h2>
      <ProtocolList items={rules} />

      <p className="mt-10 text-[0.95rem] text-muted-foreground">
        Current working weights and mobility work are still being confirmed. The split and rep
        scheme above are locked and running as of today.
      </p>

      <p className="mt-6">
        <Link href="/" className="cta">
          &larr; vitals.run
        </Link>
      </p>

      <SiteFooter label="training protocol" />
    </>
  );
}
