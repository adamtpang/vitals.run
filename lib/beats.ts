// The beats behind the HRV number: a few seconds of a band's real pulse recording, with the band's own
// beat-to-beat values. Nothing here feeds the score. See specs/001-beats-behind-number.

/** One heartbeat inside a stretch. */
export type Beat = {
  /** Milliseconds from the start of the stretch, from the band's own beat time. */
  at: number;
  /** Milliseconds since the beat before it, as the band reported it. */
  gap: number;
};

/** A short piece of one night's pulse recording. It carries no identity. */
export type RecordingStretch = {
  /** The morning the night ended, YYYY-MM-DD. */
  night: string;
  /** What the screen calls it. */
  label: string;
  /** Local time the stretch starts, to the minute. */
  clock: string;
  seconds: number;
  /** Samples per second after thinning. */
  hz: number;
  /** Green pulse values from the band, scaled 0 to 1. */
  samples: number[];
  beats: Beat[];
  /** Variation between beats in this stretch only, in ms. Not the night's HRV. */
  stretchVariation: number;
};

export type NightPair = {
  hard: RecordingStretch;
  normal?: RecordingStretch;
  /** Whose band, which dates, how many beats were read. */
  source: string;
};

export const MIN_SECONDS = 8;
export const MAX_SECONDS = 20;
export const MIN_BEATS = 8;

/** How far a beat's time may sit from the time implied by its gap before the run counts as broken. */
const STEP_TOLERANCE_MS = 150;

/**
 * Variation between successive beats (RMSSD), in ms, to one decimal.
 * This is the standard short-term HRV measure: the root of the mean squared change from one gap to the next.
 */
export function variation(gaps: number[]): number {
  if (gaps.length < 2) return 0;
  let sum = 0;
  for (let i = 1; i < gaps.length; i++) sum += (gaps[i] - gaps[i - 1]) ** 2;
  return Math.round(Math.sqrt(sum / (gaps.length - 1)) * 10) / 10;
}

/** True when every beat follows the one before it by its own reported gap: no missed or doubled beats. */
export function isUnbroken(beats: Beat[]): boolean {
  for (let i = 1; i < beats.length; i++) {
    if (Math.abs(beats[i].at - beats[i - 1].at - beats[i].gap) > STEP_TOLERANCE_MS) return false;
  }
  return true;
}

/**
 * The beats that fall inside a window of a longer run, re-timed from the start of the window.
 * Returns null when the window is the wrong length, has too few beats, or the run is broken inside it.
 */
export function sliceBeats(run: { t: number; gap: number }[], startMs: number, seconds: number): Beat[] | null {
  if (seconds < MIN_SECONDS || seconds > MAX_SECONDS) return null;
  const end = startMs + seconds * 1000;
  const beats = run.filter((b) => b.t >= startMs && b.t <= end).map((b) => ({ at: b.t - startMs, gap: b.gap }));
  if (beats.length < MIN_BEATS || !isUnbroken(beats)) return null;
  return beats;
}

/** Where a moment in the stretch sits across a box of the given width. */
export function beatX(atMs: number, seconds: number, width: number): number {
  return Math.round((atMs / (seconds * 1000)) * width * 10) / 10;
}

/** Scale values to 0..1. A flat run becomes all 0.5. */
export function unitScale(values: number[]): number[] {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  if (hi === lo) return values.map(() => 0.5);
  return values.map((v) => Math.round(((v - lo) / (hi - lo)) * 1000) / 1000);
}
