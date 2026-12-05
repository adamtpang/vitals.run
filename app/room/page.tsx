import type { Metadata } from "next";
import Link from "next/link";
import { TabBar } from "@/components/tab-bar";
import { Chip } from "@/components/chip";
import { RoomBoard } from "@/components/room-board";
import { getFixtureProfile } from "@/lib/profile";
import { roomView } from "@/lib/room";

export const metadata: Metadata = { title: "The room | Vitals" };

export default function Room() {
  const profile = getFixtureProfile();
  const { score } = profile.morning;
  const view = roomView(profile.room.bands, { heartStrain: score.heartStrain, topLever: score.levers[0].metric });

  return (
    <>
    <main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-7xl xl:px-10">
      <header className="flex flex-wrap items-center gap-2">
        <Link href="/" className="mr-auto inline-flex min-h-11 items-center text-sm font-semibold tracking-tight hover:text-rose">
          Vitals
        </Link>
        <Chip>Sample data</Chip>
      </header>

      <h1 className="mt-8 text-3xl font-semibold tracking-tight xl:text-5xl">The room this morning</h1>
      <p className="mt-2 text-muted">
        <span className="num">{view.total}</span> anonymous bands. No names, no emails.{" "}
        <span className="text-ink">#HackTheWaveform</span>
      </p>

      <RoomBoard view={view} />

      <Link
        href="/demo"
        className="mt-10 inline-block rounded-full bg-rose px-6 py-3 font-semibold text-bg transition hover:brightness-110"
      >
        See your heart score
      </Link>
    </main>
    <TabBar active="room" />
    </>
  );
}
