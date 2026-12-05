import type { Metadata } from "next";
import Link from "next/link";
import { Chip } from "@/components/chip";
import { getFixtureProfile } from "@/lib/profile";
import { METRICS } from "@/lib/score";

export const metadata: Metadata = { title: "The room | Vitals" };

export default function Room() {
  const profile = getFixtureProfile();
  const own = profile.morning.score.heartStrain;
  const rows = [...profile.room.bands.map((b) => ({ ...b, own: false })), { label: "Demo profile", heartStrain: own, topLever: profile.morning.score.levers[0].metric, own: true }].sort(
    (a, b) => a.heartStrain - b.heartStrain,
  );
  const total = rows.length;

  return (
    <main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-7xl xl:px-10">
      <header className="flex flex-wrap items-center gap-2">
        <Link href="/" className="mr-auto text-sm font-semibold tracking-tight">
          Vitals
        </Link>
        <Chip>Sample data</Chip>
      </header>

      <h1 className="mt-8 text-3xl font-semibold tracking-tight xl:text-5xl">The room this morning</h1>
      <p className="mt-2 text-muted">
        <span className="num">{total}</span> anonymous bands. No names, no emails. <span className="text-ink">#HackTheWaveform</span>
      </p>

      <div className="mt-8 xl:grid xl:grid-cols-[1.6fr_1fr] xl:gap-12">
        <section aria-label="Heart Strain by band">
          <h2 className="text-sm font-medium text-muted">Heart Strain by band, calmest first</h2>
          <ol className="mt-3 flex flex-col gap-1.5">
            {rows.map((row) => (
              <li key={row.label} className="flex items-center gap-3 text-sm">
                <span className={`w-24 shrink-0 ${row.own ? "font-semibold text-ink" : "text-muted"}`}>{row.label}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-card">
                  <span
                    className={`block h-full rounded-full ${row.own ? "bg-rose" : "bg-line"}`}
                    style={{ width: `${row.heartStrain}%` }}
                  />
                </span>
                <span className={`num w-8 text-right ${row.own ? "font-semibold text-rose" : "text-muted"}`}>
                  {row.heartStrain}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10 xl:mt-0" aria-label="Top levers in the room">
          <h2 className="text-sm font-medium text-muted">What the room should change first</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {profile.room.leverTally.map((item) => (
              <li key={item.metric} className="rounded-2xl border border-line bg-card p-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-semibold xl:text-xl">{METRICS[item.metric].label}</span>
                  <span className="num text-muted">
                    {item.count} of {total}
                  </span>
                </div>
                <span className="mt-3 block h-2 overflow-hidden rounded-full bg-raised">
                  <span className="block h-full rounded-full bg-teal" style={{ width: `${(100 * item.count) / total}%` }} />
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/demo"
            className="mt-8 inline-block rounded-full bg-rose px-6 py-3 font-semibold text-bg transition hover:brightness-110"
          >
            See your heart score
          </Link>
        </section>
      </div>
    </main>
  );
}
