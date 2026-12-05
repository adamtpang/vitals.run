import Link from "next/link";
import { TabBar } from "@/components/tab-bar";
import { Chip } from "@/components/chip";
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
        {profile.source === "fixture" && <Chip>Sample data</Chip>}
      </header>
      <h1 className="mt-8 text-3xl font-semibold tracking-tight xl:text-5xl">Coach</h1>
      <p className="mt-2 text-muted">A plan from your levers, and plain answers about them. Wellness only.</p>
      <CoachPanel levers={levers} protocol={profile.protocol} />
      <Link
        href={`${base}/experiment`}
        className="mt-10 inline-block rounded-full bg-rose px-6 py-3 font-semibold text-bg transition hover:brightness-110"
      >
        Start the 48-hour experiment
      </Link>
    </main>
    <TabBar base={base} active="coach" />
    </>
  );
}
