// Suite a. Golden numbers come from evals/fixtures/scoring/golden.json, written by hand.
// lib/score.ts is imported only as the code under test.

import { readFileSync } from "node:fs";
import { CITATIONS, citation } from "../../lib/citations";
import {
  METRICS,
  METRIC_IDS,
  heartScoreFromStrain,
  heartStrain,
  scoreNight,
  scoreSeries,
  weights,
  zScore,
  type Baseline,
  type MetricId,
  type Night,
  type NightValues,
} from "../../lib/score";
import { check, percentRow, type Check, type Row } from "../types";

type Golden = {
  baselines: Record<string, { center?: number; spread?: number; centerMs?: number; spreadLog?: number; d: number }>;
  zVectors: { case: string; z: number; heartScore: number; heartStrain: number }[];
  pastCap: { S: number; heartScore: number; heartStrain: number };
  weights: { metric: MetricId; hr: number; q: number; rounded: number }[];
  nightSeries: { priorNights: number; night: NightValues; heartScore: number; heartStrain: number };
};

const golden = JSON.parse(readFileSync("evals/fixtures/scoring/golden.json", "utf8")) as Golden;

const baselines: Partial<Record<MetricId, Baseline>> = {};
for (const id of METRIC_IDS) {
  const g = golden.baselines[id];
  baselines[id] = id === "hrv" ? { b: Math.log(g.centerMs as number), s: g.spreadLog as number } : { b: g.center as number, s: g.spread as number };
}

/** Values k spreads on the adverse side of the fixture baseline for every metric. */
function valuesAt(k: number): NightValues {
  const out: NightValues = {};
  for (const id of METRIC_IDS) {
    const g = golden.baselines[id];
    out[id] = id === "hrv" ? Math.exp(Math.log(g.centerMs as number) + g.d * k * (g.spreadLog as number)) : (g.center as number) + g.d * k * (g.spread as number);
  }
  return out;
}

function strainAt(values: NightValues): number {
  const score = scoreNight(values, baselines);
  if (!score) throw new Error("no score");
  return score.heartStrain;
}

function neverDrops(make: (step: number) => NightValues, steps: number): boolean {
  let last = -1;
  for (let i = 0; i <= steps; i++) {
    const strain = strainAt(make(i));
    if (strain < last) return false;
    last = strain;
  }
  return true;
}

export function scoringSuite(): Row {
  const checks: Check[] = [];
  const calm = valuesAt(0);

  for (const g of golden.zVectors) {
    checks.push(
      check(`golden ${g.case}`, () => {
        const score = scoreNight(valuesAt(g.z), baselines);
        if (!score) return "no score";
        const ok = score.heartScore === g.heartScore && score.heartStrain === g.heartStrain && Number.isInteger(score.heartScore);
        return ok || `got ${score.heartScore}/${score.heartStrain}`;
      }),
    );
  }
  checks.push(
    check("golden past-cap", () => {
      const hs = heartScoreFromStrain(golden.pastCap.S);
      return (hs === golden.pastCap.heartScore && heartStrain(hs) === golden.pastCap.heartStrain && heartScoreFromStrain(2.5) === 0) || `got ${hs}`;
    }),
  );

  checks.push(
    check("night series at baseline", () => {
      const night = golden.nightSeries.night;
      const nights: Night[] = Array.from({ length: golden.nightSeries.priorNights + 1 }, (_, i) => ({ date: `n${i}`, values: { ...night } }));
      const last = scoreSeries(nights).at(-1);
      return (last?.heartScore === golden.nightSeries.heartScore && last?.heartStrain === golden.nightSeries.heartStrain) || `got ${last?.heartScore}`;
    }),
  );
  checks.push(check("fewer than 4 metrics gives no score", () => scoreNight({ rhr: 70, hrv: 30, resp: 15 }, baselines) === null));
  checks.push(
    check("fewer than 3 prior nights gives no score", () => {
      const nights: Night[] = [0, 1, 2].map((i) => ({ date: `n${i}`, values: { ...golden.nightSeries.night } }));
      return scoreSeries(nights).every((s) => s === null);
    }),
  );
  checks.push(
    check("favorable shift does not raise strain", () => strainAt({ ...calm, rhr: 50, hrv: 80, sleepDuration: 540 }) === strainAt(calm)),
  );

  checks.push(check("raising resting HR never lowers strain", () => neverDrops((i) => ({ ...calm, rhr: 50 + i }), 40)));
  checks.push(check("lowering HRV never lowers strain", () => neverDrops((i) => ({ ...calm, hrv: 80 - i * 2 }), 35)));
  checks.push(check("shortening sleep never lowers strain", () => neverDrops((i) => ({ ...calm, sleepDuration: 540 - i * 5 }), 60)));
  checks.push(
    check("raw z below 0 clips to 0", () => METRIC_IDS.filter((id) => id !== "sleepRegularity").every((id) => zScore(id, valuesAt(-2)[id] as number, baselines[id] as Baseline) === 0)),
  );
  checks.push(check("10 SD adverse clips to z = 3", () => METRIC_IDS.every((id) => zScore(id, valuesAt(10)[id] as number, baselines[id] as Baseline) === 3)));

  const raw = golden.weights.map((w) => ({ ...w, raw: Math.log(w.hr < 1 ? 1 / w.hr : w.hr) * w.q }));
  const total = raw.reduce((sum, w) => sum + w.raw, 0);
  const app = weights();
  checks.push(check("weights match the recomputed table within 1e-6", () => raw.every((w) => Math.abs((app[w.metric] as number) - w.raw / total) < 1e-6)));
  checks.push(check("weights match the rounded column within 0.002", () => raw.every((w) => Math.abs((app[w.metric] as number) - w.rounded) < 0.002)));
  checks.push(check("weights sum to 1", () => Math.abs(Object.values(app).reduce((a, b) => a + (b as number), 0) - 1) < 1e-9));
  checks.push(check("exactly the 8 table levers carry weight", () => Object.keys(app).length === 8 && golden.weights.every((w) => w.metric in app)));

  checks.push(
    check("every lever has a complete citation", () =>
      golden.weights.every((w) => {
        const c = citation(METRICS[w.metric].citationId);
        return Boolean(c.id && c.authors && c.year && c.doi) && c.href.startsWith("https://doi.org/") && CITATIONS.filter((x) => x.id === c.id).length === 1;
      }),
    ),
  );
  checks.push(
    check("context-only studies are not levers", () => {
      const leverCitations = new Set(METRIC_IDS.map((id) => METRICS[id].citationId));
      return CITATIONS.filter((c) => c.q === 0).every((c) => !leverCitations.has(c.id)) && CITATIONS.some((c) => c.metric === "waveform" && c.q === 0);
    }),
  );

  return percentRow("scoring", checks);
}
