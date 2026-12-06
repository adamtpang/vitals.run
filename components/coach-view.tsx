import Link from "next/link";
import { Stethoscope } from "lucide-react";
import { TabBar } from "@/components/tab-bar";
import { Chip } from "@/components/chip";
import { DataChip } from "@/components/data-chip";
import { CoachPanel } from "@/components/coach-panel";
import type { Profile } from "@/lib/profile";

export function CoachView({ profile, base, demo }: { profile: Profile; base: string; demo: boolean }) {
  const levers = profile.morning.score.levers.filter((l) => !l.nearBaseline).map((l) => l.metric);
  return (
    <>
    <main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-7xl xl:px-10">
      <header className="flex flex-wrap items-center gap-2">
        <Link href={base} className="mr-auto inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">
          Back to your levers
        </Link>
        {demo && <Chip tone="amber">Demo profile</Chip>}
        <DataChip profile={profile} />
      </header>
      <h1 className="display mt-8 text-4xl xl:text-6xl">Coach</h1>
      <p className="mt-2 text-muted">A plan from your levers, and plain answers about them. Wellness only.</p>
      <CoachPanel levers={levers} protocol={profile.protocol} />
      <Link
        href={`${base}/experiment`}
        className="cta mt-10 inline-flex min-h-12 items-center rounded-full bg-rose px-6 py-3 font-semibold text-bg"
      >
        Start the 48-hour experiment
      </Link>

      <section className="surface mt-10 flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between xl:p-8" aria-labelledby="handoff-title">
        <div>
          <h2 id="handoff-title" className="text-xl font-semibold tracking-tight">
            Seeing a clinician soon?
          </h2>
          <p className="mt-1 text-muted">One page of your trend, and what a band cannot measure.</p>
        </div>
        <Link href={`${base}/doctor`} className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full border border-line px-6 py-3 font-semibold hover:border-ink">
          <Stethoscope className="size-4" aria-hidden />
          Take this to your doctor
        </Link>
      </section>
    </main>
    <TabBar base={base} active="today" />
    </>
  );
}
