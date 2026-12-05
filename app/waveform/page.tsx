import type { Metadata } from "next";
import Link from "next/link";
import { TabBar } from "@/components/tab-bar";
import { Chip } from "@/components/chip";
import { SponsorPanel } from "@/components/sponsor-panel";
import { citation, shortRef } from "@/lib/citations";
import { WAVEFORM_BPM, WAVEFORM_CAPTION, WAVEFORM_SECONDS, syntheticPulse, tracePath } from "@/lib/waveform";

export const metadata: Metadata = { title: "Pulse waveform | Vitals" };

const W = 800;
const H = 220;

export default function Waveform() {
  const source = citation("cecelja-2022");
  const path = tracePath(syntheticPulse(), W, H);

  return (
    <>
    <main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-7xl xl:px-10">
      <header className="flex flex-wrap items-center gap-2">
        <Link href="/demo" className="mr-auto inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">
          Back to your levers
        </Link>
        <Chip>Synthetic sample</Chip>
      </header>

      <h1 className="mt-8 text-3xl font-semibold tracking-tight xl:text-5xl">Pulse waveform</h1>
      <p className="mt-2 text-muted">
        The raw light signal behind every number on the band. <span className="num">{WAVEFORM_SECONDS}</span> seconds,
        looping.
      </p>

      <section className="mt-8 overflow-hidden rounded-2xl border border-line bg-card p-4 xl:p-8">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted">PPG trace</span>
          <span className="num text-sm">
            <span className="text-2xl font-semibold text-ink">{WAVEFORM_BPM}</span> <span className="text-muted">bpm</span>
          </span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Looping pulse waveform trace" data-waveform>
          {[1, 2, 3].map((i) => (
            <line key={i} x1="0" x2={W} y1={(H * i) / 4} y2={(H * i) / 4} className="stroke-line" strokeDasharray="2 8" />
          ))}
          <path d={path} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="stroke-teal" data-trace />
          <rect y="0" width="60" height={H} className="wave-sweep fill-card" opacity="0.85" />
        </svg>
        <p className="mt-4 text-sm text-ink">{WAVEFORM_CAPTION}</p>
        <a href={source.href} target="_blank" rel="noreferrer" className="mt-3 inline-block" title={source.caveat}>
          <Chip>
            {shortRef(source)} · {source.hrLabel}
          </Chip>
        </a>
      </section>

      <SponsorPanel />
    </main>
    <TabBar active="waveform" />
    </>
  );
}
