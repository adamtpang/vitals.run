"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, Pause, Play } from "lucide-react";

type Beat = { t: number; x: number; y: number };

type Props = {
  /** Trace path in a width by height box. */
  path: string;
  width: number;
  height: number;
  seconds: number;
  bpm: number;
  /** Beat peaks: time in seconds, and position as a percent of the box. */
  beats: Beat[];
};

// The pulse trace with a playhead. The trace itself is static svg. Markers and the playhead are
// plain boxes on top, so scrubbing never repaints the path.
export function WaveformPlayer({ path, width, height, seconds, bpm, beats }: Props) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = useRef<number | null>(null);

  // Starts on its own unless the visitor asked for less motion.
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) queueMicrotask(() => setPlaying(true));
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    last.current = null;
    const tick = (now: number) => {
      const dt = last.current === null ? 0 : Math.min(0.1, (now - last.current) / 1000);
      last.current = now;
      setT((value) => (value + dt) % seconds);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, seconds]);

  const at = (100 * t) / seconds;
  const passed = beats.filter((beat) => beat.t <= t).length;

  return (
    <div>
      <div className="flex items-end justify-between gap-4 px-5 xl:px-8">
        <div>
          <p className="text-sm text-muted">PPG trace</p>
          <p className="num mt-1 text-sm text-muted">
            <span className="text-ink">{t.toFixed(1)}</span> of {seconds} s, beat <span className="text-ink">{passed}</span> of {beats.length}
          </p>
        </div>
        <p className="flex items-center gap-3">
          <Heart key={passed} className="beat size-6 fill-rose text-rose" aria-hidden />
          <span className="num text-5xl font-semibold tracking-tight xl:text-6xl">{bpm}</span>
          <span className="text-muted">bpm</span>
        </p>
      </div>

      <div className="relative mt-5 h-52 overflow-x-clip sm:h-64 xl:h-80">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          role="img"
          aria-label={`Synthetic pulse waveform, ${beats.length} beats over ${seconds} seconds`}
          data-waveform
        >
          <defs>
            <linearGradient id="trace-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--color-teal)" stopOpacity="0.22" />
              <stop offset="1" stopColor="var(--color-teal)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[1, 2, 3].map((i) => (
            <line key={i} x1="0" x2={width} y1={(height * i) / 4} y2={(height * i) / 4} className="stroke-line" strokeDasharray="2 8" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`${path} L${width} ${height} L0 ${height} Z`} fill="url(#trace-fill)" />
          <path d={path} fill="none" strokeWidth="9" strokeLinejoin="round" className="trace-glow stroke-teal" vectorEffect="non-scaling-stroke" />
          <path d={path} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="stroke-teal" vectorEffect="non-scaling-stroke" data-trace />
        </svg>

        {beats.map((beat, i) => (
          <span
            key={beat.t}
            data-beat
            className={`absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-teal ${i < passed ? "bg-ink" : "bg-bg"}`}
            style={{ left: `${beat.x}%`, top: `${beat.y}%` }}
          />
        ))}

        <div className="pointer-events-none absolute inset-y-0 right-0 bg-bg/60" style={{ left: `${at}%` }} />
        <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-ink" style={{ left: `${at}%` }} />
      </div>

      <div className="mt-5 flex items-center gap-4 px-5 xl:px-8">
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          aria-label={playing ? "Pause the replay" : "Replay the sample"}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-teal text-bg"
        >
          {playing ? <Pause className="size-5 fill-bg" /> : <Play className="size-5 translate-x-0.5 fill-bg" />}
        </button>
        <label className="flex flex-1 flex-col gap-1.5 text-xs text-muted">
          Replay the sample
          <input
            type="range"
            min={0}
            max={seconds}
            step={0.02}
            value={t}
            onChange={(event) => {
              setPlaying(false);
              setT(Number(event.target.value));
            }}
            aria-valuetext={`${t.toFixed(1)} seconds`}
            className="h-11 w-full accent-teal"
          />
        </label>
      </div>
    </div>
  );
}
