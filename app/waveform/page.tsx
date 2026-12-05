import type { Metadata } from "next";
import Link from "next/link";
import { TabBar } from "@/components/tab-bar";
import { Chip } from "@/components/chip";
import { SponsorPanel } from "@/components/sponsor-panel";
import { WaveformPlayer } from "@/components/waveform-player";
import { citation, shortRef } from "@/lib/citations";
import { WAVEFORM_BPM, WAVEFORM_CAPTION, WAVEFORM_HZ, WAVEFORM_SECONDS, beatPeaks, syntheticPulse, tracePath, tracePoints } from "@/lib/waveform";

export const metadata: Metadata = { title: "Pulse waveform | Vitals" };

const W = 800;
const H = 220;

export default function Waveform() {
  const source = citation("cecelja-2022");
  const samples = syntheticPulse();
  const points = tracePoints(samples, W, H);
  const beats = beatPeaks(samples).map((i) => ({ t: i / WAVEFORM_HZ, x: (100 * points[i].x) / W, y: (100 * points[i].y) / H }));

  return (
    <>
      <main className="mx-auto max-w-2xl px-5 pt-8 pb-14 xl:max-w-7xl xl:px-10">
        <header className="flex flex-wrap items-center gap-2">
          <Link href="/demo" className="mr-auto inline-flex min-h-11 items-center text-sm text-muted hover:text-ink">
            Back to your levers
          </Link>
          <Chip>Synthetic sample</Chip>
        </header>

        <h1 className="display mt-8 text-4xl xl:text-6xl">Pulse waveform</h1>
        <p className="mt-2 text-muted">
          The raw light signal behind every number on the band. <span className="num">{WAVEFORM_SECONDS}</span> seconds,
          looping.
        </p>

        <section className="-mx-5 mt-8 border-y border-line bg-card py-6 xl:mx-0 xl:rounded-3xl xl:border xl:py-8" aria-label="Pulse trace">
          <WaveformPlayer path={tracePath(samples, W, H)} width={W} height={H} seconds={WAVEFORM_SECONDS} bpm={WAVEFORM_BPM} beats={beats} />
          <div className="mt-6 px-5 xl:px-8">
            <p className="text-sm text-muted">
              Drawn from a formula at a fixed {WAVEFORM_BPM} beats a minute. It is not a recording of anyone, and the number is not a live reading.
            </p>
            <p className="mt-3 text-sm text-ink">{WAVEFORM_CAPTION}</p>
            <a href={source.href} target="_blank" rel="noreferrer" className="mt-3 inline-block" title={source.caveat}>
              <Chip>
                {shortRef(source)} · {source.hrLabel}
              </Chip>
            </a>
          </div>
        </section>

        <SponsorPanel />
      </main>
      <TabBar active="waveform" />
    </>
  );
}
