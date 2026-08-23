import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { StatsGrid, ProtocolTimeline, ProtocolList } from "@/components/protocol";
import type { GradeLevel } from "@/components/grade";

export const metadata: Metadata = {
  title: "Training Protocol - vitals.run",
  description:
    "Muscle is the organ of longevity. The training protocol Adam Pang runs, strength, zone 2, recovery treated as training, every claim graded by how good the evidence actually is.",
};

const stats = [
  { label: "Target", value: "3x / week" },
  { label: "Structure", value: "Full-body A/B" },
  { label: "Style", value: "Short, heavy" },
  { label: "Currently", value: "Blocked, no keycard" },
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
  { t: "Hanging leg raise", d: "3x failure, or plank, 45s" },
];

const rules: { title: string; note: string; grade: GradeLevel }[] = [
  {
    title: "Strength train, non-negotiable.",
    note: "Resistance training building strength, preserving lean mass and improving bone density is demonstrated in human trials repeatedly, across age groups. The further claim, that muscle is the organ of longevity, rests on observational work: grip strength and lean mass predict all-cause mortality, but predicting is not causing. The training itself is the solid part.",
    grade: "established",
  },
  {
    title: "Zone 2 most days.",
    note: "Cardiorespiratory fitness has one of the steepest dose-response relationships with mortality in all of epidemiology, and exercise raising fitness is trial-proven. The specific zone 2 framing is a useful training heuristic that got popularised well past its evidence base. Walking most days delivers most of it.",
    grade: "established",
  },
  {
    title: "Recovery is training, not its absence.",
    note: "The sleep protocol is load-bearing here, you cannot out-train a broken 10 PM bedtime. Sleep restriction impairing strength gains, recovery and injury risk is supported, though most studies are small and short.",
    grade: "associated",
  },
  {
    title: "Log load, don't guess it.",
    note: "Weight, reps, and how it felt, written down. Memory rounds up on effort and down on results. Graded on the self-monitoring and adherence literature, not on any claim that logging itself builds muscle.",
    grade: "associated",
  },
  {
    title: "Progress the load, not the plan.",
    note: "Same split, heavier or cleaner each cycle. Add weight when every set hits the top of its rep range. Progressive overload is about as close to a law as resistance training has, and it is why the boring version of this page beats the interesting one.",
    grade: "established",
  },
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
        quit on a flight of stairs, for a body that fails last instead of first.
      </p>

      <StatsGrid stats={stats} />

      <p className="text-[0.95rem] text-muted-foreground">
        Honest status: the lifting is not currently happening. Building access needs a keycard
        from reception that has not been collected yet, so the split below is the plan, not the
        log. Pickleball is doing the real movement work in the meantime, which counts for the
        aerobic side and counts for nothing on the strength side.
      </p>

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">The split</h2>
      <p className="mb-4 text-[0.95rem] text-muted-foreground">
        Full-body, twice through the week, alternating A/B. Short and heavy on purpose: low rep
        counts at real load, in and out. It is the most efficient structure at 2 to 3 sessions a
        week and it forgives a dropped day. Week 1: A, B, A. Week 2: B, A, B.
      </p>

      <ProtocolTimeline rows={dayA} label="Day A" />
      <ProtocolTimeline rows={dayB} label="Day B" />

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">What&apos;s actually running</h2>
      <p className="mb-2 text-[0.9rem] text-muted-foreground">
        Every rule carries the honest strength of its evidence.{" "}
        <Link href="/" className="cta">
          What the grades mean
        </Link>
      </p>
      <ProtocolList items={rules} />

      <p className="mt-10 text-[0.95rem] text-muted-foreground">
        Current working weights and mobility work are still being confirmed. The split and rep
        scheme above are locked. The keycard is the actual blocker and naming it here is more
        useful than pretending the plan is the practice.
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
