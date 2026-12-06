// What the room board may show. k-anonymity: nothing about a group smaller than 5 bands.

import type { RoomBand } from "./fixtures";
import type { MetricId } from "./score";

export const K_ANON = 5;

export type RoomRow = { label: string; heartStrain: number; own: boolean; series?: number[] };
export type RoomView = {
  enough: boolean;
  total: number;
  rows: RoomRow[];
  /** Lever counts, only for levers shared by at least K_ANON bands. */
  tally: { metric: MetricId; count: number }[];
  hiddenLevers: number;
  spread: { min: number; p25: number; median: number; p75: number; max: number } | null;
};

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return Math.round(sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo));
}

export function roomView(bands: RoomBand[], own?: { heartStrain: number; topLever: MetricId; series?: number[] }): RoomView {
  const all = [
    ...bands.map((b) => ({ ...b, own: false })),
    ...(own ? [{ label: `Band ${bands.length + 1}`, ...own, own: true }] : []),
  ];
  const total = all.length;
  if (total < K_ANON) return { enough: false, total, rows: [], tally: [], hiddenLevers: 0, spread: null };

  const counts = new Map<MetricId, number>();
  for (const band of all) counts.set(band.topLever, (counts.get(band.topLever) ?? 0) + 1);
  const entries = [...counts.entries()].map(([metric, count]) => ({ metric, count }));
  const tally = entries.filter((e) => e.count >= K_ANON).sort((a, b) => b.count - a.count);

  const rows = all
    .map(({ label, heartStrain, own: isOwn, series }) => ({ label, heartStrain, own: isOwn, ...(series ? { series } : {}) }))
    .sort((a, b) => a.heartStrain - b.heartStrain);
  const strains = rows.map((r) => r.heartStrain);
  return {
    enough: true,
    total,
    rows,
    tally,
    hiddenLevers: entries.length - tally.length,
    spread: {
      min: strains[0],
      p25: quantile(strains, 0.25),
      median: quantile(strains, 0.5),
      p75: quantile(strains, 0.75),
      max: strains[strains.length - 1],
    },
  };
}
