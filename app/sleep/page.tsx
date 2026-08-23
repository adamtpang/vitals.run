import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { ProtocolTimeline, ProtocolList } from "@/components/protocol";
import type { GradeLevel } from "@/components/grade";

export const metadata: Metadata = {
  title: "Sleep Protocol - vitals.run",
  description:
    "10:00 PM, every day, no negotiation. The sleep protocol Adam Pang runs, timed, defended, tracked nightly, and graded by how good the evidence actually is.",
};

const timeline = [
  { t: "12:00 PM", d: "last caffeine, half-life ~6hrs, so this is a hard cutoff, not a guideline" },
  { t: "4:00 PM", d: "last fluids taper begins" },
  { t: "5:00 PM", d: "no arguments, no conflict, the nervous system doesn't clock out on command" },
  { t: "6:00 PM", d: "last meal, 4hrs clear before bed, lowers resting heart rate overnight" },
  { t: "8:00 PM", d: "lights go amber and red only, blue-light filters on" },
  { t: "9:00 PM", d: "screens off, reading, bathing, meditation, journaling, family, nothing that argues with sleep" },
  { t: "10:00 PM", d: "lights out, every day, plus or minus 30 min, weekends included" },
  { t: "~6:00 AM", d: "wake, morning light in the eyes within 30 min, unconfirmed exact time, adjusting" },
];

const rules: { title: string; note: string; grade: GradeLevel }[] = [
  {
    title: "Sleep is the #1 priority.",
    note: "Not something you get to if the day allows it. The day is built around it. Sleep loss degrading cognition, glucose handling and immune function is about as solid as human physiology gets.",
    grade: "established",
  },
  {
    title: "Same bedtime, every night.",
    note: "10:00 PM plus or minus 30 minutes, weekends included. Regularity predicts outcomes in large observational cohorts, sometimes more strongly than duration does. Observational, so causation is not proven, but the signal is consistent.",
    grade: "associated",
  },
  {
    title: "60-minute screen-free wind-down.",
    note: "Starts 9:00 PM. Trials find real but modest effects on sleep onset. The honest read is that removing the argument, the feed, the inbox, the notification, matters more than the photons do.",
    grade: "associated",
  },
  {
    title: "Last meal by 6:00 PM.",
    note: "Four clear hours before bed. Late eating tracks with worse sleep quality and higher overnight heart rate in human studies. Much of the trial evidence for eating windows is confounded by the calorie reduction that comes with them.",
    grade: "associated",
  },
  {
    title: "No caffeine, alcohol, or stimulants after noon.",
    note: "Caffeine's half-life is roughly 6 hours, so a 2 PM coffee is still working at 8 PM. Controlled trials show caffeine taken 6 hours before bed measurably disrupts sleep even when people report feeling no effect. This one is not a preference.",
    grade: "established",
  },
  {
    title: "Amber and red light only after 8:00 PM.",
    note: "Blue light suppressing melatonin is real and demonstrated in the lab. The jump from that to a meaningful change in how you actually sleep is where the evidence thins out. Kept because it costs nothing, not because it is proven.",
    grade: "mechanistic",
  },
  {
    title: "Room at 60-67F (15-19C).",
    note: "Core temperature has to drop to initiate sleep, and that thermoregulatory requirement is established physiology. The specific degree range is a sensible convention built on top of it, not a measured optimum.",
    grade: "established",
  },
  {
    title: "Dark, quiet, clutter-free.",
    note: "Dark and quiet have real evidence: light and noise fragment sleep architecture measurably. Clutter-free is honestly aesthetic preference wearing a lab coat. Keeping it, but not pretending it is data.",
    grade: "associated",
  },
  {
    title: "Morning light within 30 minutes of waking.",
    note: "Light exposure setting circadian phase is core chronobiology, demonstrated repeatedly in humans. This is the highest-confidence item on the page and the one most often skipped.",
    grade: "established",
  },
  {
    title: "Track it, every night. Adjust weekly.",
    note: "A protocol you don't measure is a hope, not a system. This is a method rather than a health claim, so its grade reflects the tracking-improves-adherence literature, not sleep itself.",
    grade: "associated",
  },
];

export default function SleepPage() {
  return (
    <>
      <SiteNav />
      <p className="mb-3 font-mono text-[0.8rem] uppercase tracking-wide text-primary">Protocol 001</p>
      <h1 className="mb-5 text-3xl font-semibold leading-tight tracking-tight">
        Sleep is the most important appointment in the calendar. Not a suggestion.
      </h1>
      <p className="mb-10 text-lg text-muted-foreground">
        Everything downstream, mood, focus, appetite, how fast you recover from anything, is
        gated by this. You can out-supplement almost nothing you break here. The schedule below is
        what actually runs, adapted from Blueprint&apos;s sleep habits, not copied from them.
      </p>

      <ProtocolTimeline rows={timeline} />

      <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight">The rules behind the schedule</h2>
      <p className="mb-2 text-[0.9rem] text-muted-foreground">
        Every rule carries the honest strength of its evidence.{" "}
        <Link href="/" className="cta">
          What the grades mean
        </Link>
      </p>
      <ProtocolList items={rules} />

      <p className="mt-10 text-[0.95rem] text-muted-foreground">
        Live in calendar since 2026-08-08 as five recurring daily events. This page is kept in
        sync with what&apos;s actually scheduled, if they ever disagree, the calendar is probably
        right and this page is stale.
      </p>

      <p className="mt-6">
        <Link href="/" className="cta">
          &larr; vitals.run
        </Link>
      </p>

      <SiteFooter label="sleep protocol" />
    </>
  );
}
