import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav, SiteFooter } from "@/components/site-nav";
import { ProtocolTimeline, ProtocolList } from "@/components/protocol";

export const metadata: Metadata = {
  title: "Sleep Protocol - vitals.run",
  description:
    "10:00 PM, every day, no negotiation. The sleep protocol Adam Pang runs, timed, defended, and tracked nightly.",
};

const timeline = [
  { t: "12:00 PM", d: "last caffeine, half-life ~6hrs, so this is a hard cutoff, not a guideline" },
  { t: "4:00 PM", d: "last fluids taper begins" },
  { t: "5:00 PM", d: "no arguments, no conflict, the nervous system doesn't clock out on command" },
  { t: "6:00 PM", d: "last meal, 4hrs clear before bed, lowers resting heart rate overnight" },
  { t: "8:00 PM", d: "lights go warm, amber/red only, blue-light filters on" },
  { t: "9:00 PM", d: "screens off, reading, bathing, meditation, journaling, family, nothing that argues with sleep" },
  { t: "10:00 PM", d: "lights out, every day, ±30 min, weekends included" },
  { t: "~6:00 AM", d: "wake, morning light in the eyes within 30 min, unconfirmed exact time, adjusting" },
];

const rules = [
  { title: "Sleep is the #1 priority.", note: "Not something you get to if the day allows it. The day is built around it." },
  { title: "Same bedtime, every night.", note: "10:00 PM ± 30 minutes. Weekends do not get an exception, the body doesn't know it's Saturday." },
  { title: "60-minute screen-free wind-down.", note: "Starts 9:00 PM. Reading, bathing, meditation, journaling, music, family time, anything that isn't a screen arguing for your attention." },
  { title: "Last meal by 6:00 PM.", note: "Four clear hours before bed. Digestion competing with sleep is a fight sleep loses quietly, you just wake up worse." },
  { title: "No caffeine, alcohol, or stimulants after noon.", note: "Caffeine's half-life is ~6 hours. A 2 PM coffee is still partially active at 8 PM." },
  { title: "Warm light only after 8:00 PM.", note: "Dim to amber/red. Blue light tells the brain it's noon; the brain believes it." },
  { title: "Room at 60-67°F (15-19°C).", note: "Core temperature has to drop to fall asleep. A warm room fights that directly." },
  { title: "Dark, quiet, clutter-free.", note: "Good mattress, good pillows. This is infrastructure, not decor." },
  { title: "Morning light within 30 minutes of waking.", note: "Sets the clock for the following night. Skip this and the whole schedule drifts." },
  { title: "Track it, every night. Adjust weekly.", note: "A protocol you don't measure is a hope, not a system." },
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
