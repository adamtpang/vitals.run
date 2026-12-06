import { ChevronDown } from "lucide-react";
import { beatX, type NightPair, type RecordingStretch } from "@/lib/beats";
import { tracePath, tracePoints } from "@/lib/waveform";

const W = 600;
const TRACE_H = 96;
const BAR_TOP = 108;
const BAR_H = 40;
const H = BAR_TOP + BAR_H;

/** One night: the real pulse trace, a mark on each of the band's own beat times, and the gap for each beat. */
function Stretch({ which, stretch, lo, hi }: { which: "hard" | "normal"; stretch: RecordingStretch; lo: number; hi: number }) {
  const points = tracePoints(stretch.samples, W, TRACE_H);
  const span = hi - lo || 1;
  const barWidth = Math.max(6, (W / stretch.beats.length) * 0.5);
  const tone = which === "hard" ? "text-ember" : "text-ivory";

  return (
    <figure data-beats-trace={which} className="mt-4 first:mt-3">
      <figcaption className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold text-ivory">{stretch.label}</span>
        <span className="num text-xs text-ivory/70">
          {stretch.clock}, {stretch.seconds} seconds
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={`mt-2 block h-auto w-full ${tone}`}
        role="img"
        aria-label={`Pulse recording for ${stretch.label}: ${stretch.beats.length} heartbeats in ${stretch.seconds} seconds.`}
      >
        {stretch.beats.map((beat) => {
          const x = beatX(beat.at, stretch.seconds, W);
          const index = Math.min(points.length - 1, Math.round((beat.at / 1000) * stretch.hz));
          return (
            <g key={beat.at} data-beats-mark>
              <line x1={x} x2={x} y1={0} y2={TRACE_H} stroke="currentColor" strokeOpacity={0.3} strokeWidth={1.5} />
              <circle cx={x} cy={points[index].y} r={4} fill="currentColor" />
            </g>
          );
        })}
        <path d={tracePath(stretch.samples, W, TRACE_H)} fill="none" stroke="var(--color-ivory)" strokeOpacity={0.85} strokeWidth={2} strokeLinejoin="round" />
        {/* The gap before each beat as a bar, on one scale for both nights. Flat bars mean the gap barely changed. */}
        {stretch.beats.map((beat) => {
          const height = 6 + ((beat.gap - lo) / span) * (BAR_H - 6);
          return (
            <rect
              key={beat.at}
              x={beatX(beat.at, stretch.seconds, W) - barWidth / 2}
              y={H - height}
              width={barWidth}
              height={height}
              rx={2}
              fill="currentColor"
              fillOpacity={0.75}
            />
          );
        })}
      </svg>
      <p className="mt-2 text-xs leading-relaxed text-ivory/70">
        Gap between beats, in ms:{" "}
        {stretch.beats.map((beat, i) => (
          <span key={beat.at} data-beats-gap className="num text-ivory/90">
            {beat.gap}
            {i < stretch.beats.length - 1 ? " · " : ""}
          </span>
        ))}
      </p>
      <p data-beats-variation={which} className="mt-1 text-sm text-ivory">
        Variation in this stretch: <span className="num font-semibold">{stretch.stretchVariation}</span> ms
      </p>
    </figure>
  );
}

/**
 * The real heartbeats behind the HRV number, for a profile that has a recording.
 * Plain SVG inside a native details element: no script, so it opens from the saved offline copy too.
 */
export function BeatView({ pair }: { pair: NightPair }) {
  const stretches = [pair.hard, pair.normal].filter((s): s is RecordingStretch => s !== undefined);
  const gaps = stretches.flatMap((s) => s.beats.map((b) => b.gap));
  const lo = Math.min(...gaps);
  const hi = Math.max(...gaps);

  return (
    <details className="group mt-3 border-t border-ivory/15 pt-1">
      <summary
        data-beats-open
        className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ivory [&::-webkit-details-marker]:hidden"
      >
        See the beats
        <ChevronDown className="size-4 text-ivory/70 transition-transform duration-200 ease-out group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
      </summary>
      <div data-beats className="pb-1">
        <p className="text-sm leading-relaxed text-ivory/80">
          HRV is how much the gap between one heartbeat and the next changes. Each dot is a heartbeat the band timed. Each
          bar is the gap before it.
          {pair.normal
            ? ` On the hard night the gap moved by about ${Math.round(pair.hard.stretchVariation)} ms from beat to beat. On the normal night, about ${Math.round(pair.normal.stretchVariation)} ms.`
            : " The normal night is not available for this band."}
        </p>
        <Stretch which="hard" stretch={pair.hard} lo={lo} hi={hi} />
        {pair.normal && <Stretch which="normal" stretch={pair.normal} lo={lo} hi={hi} />}
        <p data-beats-caption className="mt-4 text-xs leading-relaxed text-ivory/80">
          A recording from the band, shown to explain the number. It is not a measure of disease, blood pressure or
          artery health. The HRV above is the platform&apos;s figure for the whole night. These are {pair.hard.seconds}{" "}
          seconds of it.
        </p>
        <p data-beats-source className="mt-1 text-xs leading-relaxed text-ivory/60">
          {pair.source}
        </p>
      </div>
    </details>
  );
}
