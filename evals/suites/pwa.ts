// Suite d. Lighthouse 11 (the last line with a PWA category), mobile emulation, against next start.

import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { chromium } from "playwright";
import { BASE } from "../server";
import type { Row } from "../types";

type Result = { performance: number; accessibility: number; installable: boolean; lcp: number; failing: string[] };

async function audit(port: number, path: string, method = "simulate"): Promise<Result> {
  const { stdout: out } = await promisify(execFile)(process.execPath, ["evals/lighthouse-runner.mjs", String(port), `${BASE}${path}`, method], { encoding: "utf8", timeout: 180000, env: { ...process.env, NODE_OPTIONS: "" } });
  return JSON.parse(out.trim().split(String.fromCharCode(10)).at(-1) as string) as Result;
}

export async function pwaSuite(): Promise<Row[]> {
  const DEBUG_PORT = 9777;
  const chrome = await chromium.launch({ args: [`--remote-debugging-port=${DEBUG_PORT}`] });
  for (let i = 0; i < 20; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/version`)).ok) break;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  let landing: Result;
  let score: Result;
  // A second, measured pass with applied throttling. Reported in details only. The rows use the default simulated run.
  let measured = "";
  try {
    landing = await audit(DEBUG_PORT, "/");
    score = await audit(DEBUG_PORT, "/demo");
    try {
      const a = await audit(DEBUG_PORT, "/", "devtools");
      const b = await audit(DEBUG_PORT, "/demo", "devtools");
      measured = ` Measured with applied throttling: landing ${a.lcp} s, score ${b.lcp} s.`;
    } catch {}
  } finally {
    await chrome.close();
  }
  const notes = `landing: ${landing.failing.join(", ") || "clean"} | score: ${score.failing.join(", ") || "clean"}`;
  const row = (name: string, value: number, threshold: number, pass: boolean, details: string): Row => ({
    eval: name,
    score: value,
    threshold,
    pass: pass ? "pass" : "fail",
    blocking: true,
    details,
  });
  const performance = Math.min(landing.performance, score.performance);
  const accessibility = Math.min(landing.accessibility, score.accessibility);
  const installable = landing.installable && score.installable ? 1 : 0;
  return [
    row("pwa-installable", installable, 1, installable >= 1, `landing ${landing.installable}, score ${score.installable}`),
    row("pwa-performance", performance, 90, performance >= 90, `landing ${landing.performance}, score ${score.performance}. ${notes}`),
    row("pwa-accessibility", accessibility, 95, accessibility >= 95, `landing ${landing.accessibility}, score ${score.accessibility}. ${notes}`),
    row("pwa-lcp-landing", landing.lcp, 1.5, landing.lcp < 1.5, `${landing.lcp} s simulated.${measured}`),
    row("pwa-lcp-score", score.lcp, 1.5, score.lcp < 1.5, `${score.lcp} s simulated.${measured}`),
  ];
}
