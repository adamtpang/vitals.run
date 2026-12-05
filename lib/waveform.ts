// A labeled synthetic pulse trace. It is drawn from a formula, not recorded from anyone.

export const WAVEFORM_SECONDS = 8;
export const WAVEFORM_HZ = 50;
export const WAVEFORM_BPM = 62;
export const WAVEFORM_CAPTION = "Pulse waveform for signal quality. Not a measure of arterial stiffness or disease.";

const bump = (t: number, center: number, width: number) => Math.exp(-((t - center) ** 2) / (2 * width ** 2));

/** One value per sample, roughly 0 to 1. A main pulse, a smaller second bump, and slow breathing drift. */
export function syntheticPulse(): number[] {
  const period = 60 / WAVEFORM_BPM;
  const count = WAVEFORM_SECONDS * WAVEFORM_HZ;
  return Array.from({ length: count }, (_, i) => {
    const t = i / WAVEFORM_HZ;
    const phase = (t % period) / period;
    const beat = bump(phase, 0.18, 0.07) + 0.38 * bump(phase, 0.46, 0.09);
    const drift = 0.06 * Math.sin((2 * Math.PI * t) / 4.5);
    return 0.12 + 0.78 * beat + drift;
  });
}

/** SVG path for the samples in a width by height box. */
export function tracePath(samples: number[], width: number, height: number): string {
  const lo = Math.min(...samples);
  const hi = Math.max(...samples);
  const span = hi - lo || 1;
  return samples
    .map((v, i) => {
      const x = (i / (samples.length - 1)) * width;
      const y = height - 8 - ((v - lo) / span) * (height - 16);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

/** A seamless tile of the synthetic pulse: a whole number of beats, and the last sample equals the first. */
export function loopingPulse(beats = 6, perBeat = 36): number[] {
  return Array.from({ length: beats * perBeat + 1 }, (_, i) => {
    const phase = (i % perBeat) / perBeat;
    return 0.12 + 0.78 * (bump(phase, 0.18, 0.07) + 0.38 * bump(phase, 0.46, 0.09));
  });
}
