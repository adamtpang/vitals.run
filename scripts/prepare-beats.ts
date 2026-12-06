// One-off, run by hand: npx tsx scripts/prepare-beats.ts <path to the raw export zip>
// Reads the builder's raw export (which stays outside this repository) and writes lib/beats-data.ts:
// two 15 second stretches of real pulse samples with the band's own beat-to-beat values.
// It writes no user id, no file path and no device timestamp. Needs `unzip` on the PATH.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { sliceBeats, unitScale, variation, type NightPair, type RecordingStretch } from "../lib/beats";

const zip = process.argv[2];
if (!zip) {
  console.error("Give the path to the raw export zip.");
  process.exit(1);
}

const SECONDS = 15;
const KEEP_EVERY = 2; // 50 samples a second in the export, 25 kept
const CENTRAL_OFFSET_MS = -6 * 3600 * 1000;

// Chosen by hand on December 5, 2026 (specs/001-beats-behind-number/research.md, section 2).
// Each is a pulse window that overlaps an unbroken run of beats, close to that night's median variation.
const TARGETS = [
  { key: "hard", night: "2026-12-03", label: "The hard night, Dec 3", windowStart: Date.UTC(2026, 11, 3, 10, 46, 2) },
  { key: "normal", night: "2026-12-01", label: "A normal night, Dec 1", windowStart: Date.UTC(2026, 11, 1, 10, 2, 2) },
] as const;
// Start the slice 20 seconds into the window, clear of its edges.
const LEAD_MS = 20_000;

function member(pattern: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn("unzip", ["-Z1", zip]);
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.on("error", reject);
    child.on("close", () => {
      const name = out.split(/\r?\n/).find((n) => n.includes(pattern) && n.endsWith(".csv"));
      if (name) resolve(name);
      else reject(new Error(`No ${pattern} file in the export.`));
    });
  });
}

/** Calls onRow for each data row of one file in the zip. Return false from onRow to stop early. */
async function rows(name: string, onRow: (cells: string[], index: Record<string, number>) => boolean | void): Promise<void> {
  const child = spawn("unzip", ["-p", zip, name]);
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  let index: Record<string, number> | null = null;
  for await (const line of lines) {
    const cells = line.split(",");
    if (!index) {
      index = Object.fromEntries(cells.map((c, i) => [c, i]));
      continue;
    }
    if (onRow(cells, index) === false) break;
  }
  child.kill();
}

const toMs = (ns: string) => Number(ns.slice(0, -6));

/** Takes out the slow rise and fall (breathing, skin contact) by subtracting a one second moving mean, so each pulse is visible. */
function withoutDrift(values: number[], perSecond: number): number[] {
  const half = Math.round(perSecond / 2);
  return values.map((v, i) => {
    const from = Math.max(0, i - half);
    const to = Math.min(values.length, i + half + 1);
    let sum = 0;
    for (let j = from; j < to; j++) sum += values[j];
    return v - sum / (to - from);
  });
}

async function main() {
  const beatFile = await member("raw_bbi_temperature");
  const pulseFile = await member("raw_imu_ppg");

  const all: { t: number; gap: number }[] = [];
  await rows(beatFile, (c, i) => {
    const gap = Number(c[i["bbiVal"]]);
    if (gap > 0) all.push({ t: toMs(c[i["ts(ns)"]]), gap });
  });

  const picks = TARGETS.map((target) => {
    const start = target.windowStart + LEAD_MS;
    const beats = sliceBeats(all, start, SECONDS);
    if (!beats) throw new Error(`No unbroken run of beats for ${target.night}.`);
    return { target, start, end: start + SECONDS * 1000, beats, raw: [] as number[] };
  });

  const lastEnd = Math.max(...picks.map((p) => p.end));
  await rows(pulseFile, (c, i) => {
    const green = c[i["ppg_green"]];
    if (!green) return;
    const t = toMs(c[i["ts(ns)"]]);
    if (t > lastEnd) return false;
    for (const p of picks) if (t >= p.start && t <= p.end) p.raw.push(Number(green));
  });

  const stretch = (p: (typeof picks)[number]): RecordingStretch => {
    const expected = SECONDS * 50;
    if (p.raw.length < expected * 0.95) throw new Error(`Pulse samples missing for ${p.target.night}: ${p.raw.length} of ${expected}.`);
    const thinned: number[] = [];
    for (let k = 0; k + KEEP_EVERY <= p.raw.length; k += KEEP_EVERY) {
      let sum = 0;
      for (let j = 0; j < KEEP_EVERY; j++) sum += p.raw[k + j];
      thinned.push(sum / KEEP_EVERY);
    }
    const local = new Date(p.start + CENTRAL_OFFSET_MS);
    const hour = local.getUTCHours();
    const clock = `${hour % 12 || 12}:${String(local.getUTCMinutes()).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
    return {
      night: p.target.night,
      label: p.target.label,
      clock,
      seconds: SECONDS,
      hz: 50 / KEEP_EVERY,
      samples: unitScale(withoutDrift(thinned, 50 / KEEP_EVERY)),
      beats: p.beats,
      stretchVariation: variation(p.beats.map((b) => b.gap)),
    };
  };

  const hard = stretch(picks[0]);
  const normal = stretch(picks[1]);
  const pair: NightPair = {
    hard,
    normal,
    source: `Read from the raw recording of one Sensr band, November 29 to December 4, 2026: ${all.length.toLocaleString("en-US")} heartbeats in all. These two stretches are ${hard.seconds} seconds each, with the slow drift taken out so each pulse shows.`,
  };

  const file = `// Generated by scripts/prepare-beats.ts from the builder's raw export. Do not edit by hand.
// Real samples and the band's own beat-to-beat values. No id, no name, no device timestamps.
import type { NightPair } from "./beats";

export const PRESENTER_BEATS: NightPair = ${JSON.stringify(pair)};
`;
  writeFileSync(new URL("../lib/beats-data.ts", import.meta.url), file);
  for (const s of [hard, normal]) {
    console.log(`${s.label}, ${s.clock} Central: ${s.beats.length} beats, ${s.samples.length} samples, variation ${s.stretchVariation} ms`);
  }
  console.log(`Beats in the whole export: ${all.length}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
