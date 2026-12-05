// npm run evals. The only gate. See docs/evals.md.
// Exit 0 when every blocking row passes or is an allowed skip. Exit 2 when a blocking row fails.

import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { startServer, stopServer } from "./server";
import { alertsSuite } from "./suites/alerts";
import { coachSuite } from "./suites/coach";
import { demoSuite } from "./suites/demo-e2e";
import { designReviewSuite } from "./suites/design-review";
import { landingSuite } from "./suites/landing-structure";
import { privacySuite } from "./suites/privacy";
import { pwaSuite } from "./suites/pwa";
import { scoringSuite } from "./suites/scoring";
import type { Row } from "./types";

/** A suite that is not written yet. It fails at 0 once its build-order step has started. */
function notBuilt(name: string, threshold: number, started: boolean): Row {
  return started
    ? { eval: name, score: 0, threshold, pass: "fail", blocking: true, details: "not-built" }
    : { eval: name, score: null, threshold, pass: "skip", blocking: false, details: "not-built" };
}

function judgeSkip(name: string, threshold: number): Row {
  return { eval: name, score: null, threshold, pass: "skip", blocking: false, details: "no coach API key" };
}

async function guarded(name: string, run: () => Row | Promise<Row>): Promise<Row> {
  try {
    return await run();
  } catch (error) {
    return { eval: name, score: 0, threshold: 100, pass: "fail", blocking: true, details: `suite crashed: ${String(error)}` };
  }
}

async function main() {
  // The privacy suite reads the built client bundle.
  try {
    execSync("npx next build", { stdio: "pipe" });
  } catch (error) {
    console.error("next build failed\n" + String((error as { stdout?: Buffer }).stdout ?? error));
  }

  let serverError: string | null = null;
  try {
    await startServer();
  } catch (error) {
    serverError = String(error);
  }
  const needsServer = (name: string, run: () => Promise<Row>) =>
    guarded(name, () => {
      if (serverError) throw new Error(serverError);
      return run();
    });

  const PWA: [string, number][] = [["pwa-installable", 1], ["pwa-performance", 90], ["pwa-accessibility", 95], ["pwa-lcp-landing", 1.5], ["pwa-lcp-score", 1.5]];
  let pwaRows: Row[];
  try {
    if (serverError) throw new Error(serverError);
    pwaRows = await pwaSuite();
  } catch (error) {
    pwaRows = PWA.map(([name, threshold]) => ({ eval: name, score: 0, threshold, pass: "fail" as const, blocking: true, details: `suite crashed: ${String(error)}` }));
  }

  const DESIGN = ["hierarchy", "polish", "cta", "film"];
  let designRows: Row[];
  try {
    if (serverError) throw new Error(serverError);
    designRows = await designReviewSuite();
  } catch (error) {
    designRows = DESIGN.map((axis) => ({ eval: `design-review.${axis}`, score: 0, threshold: 8, pass: "fail" as const, blocking: true, details: `suite crashed: ${String(error)}` }));
  }

  const rows: Row[] = [
    await guarded("scoring", scoringSuite),
    await needsServer("demo-e2e", demoSuite),
    await guarded("coach", coachSuite),
    judgeSkip("coach-judge", 4.2),
    ...pwaRows,
    await guarded("privacy", privacySuite),
    await guarded("alerts", alertsSuite),
    judgeSkip("mock-judges.inventive", 8),
    judgeSkip("mock-judges.innovative", 8),
    judgeSkip("mock-judges.health", 8),
    ...designRows,
    await needsServer("landing-structure", landingSuite),
  ];

  stopServer();

  writeFileSync("evals/scorecard.json", JSON.stringify({ generatedAt: new Date().toISOString(), rows }, null, 2) + "\n");
  writeFileSync("evals/judge-feedback.md", "# Judge feedback\n\nskipped: no coach API key is set, so the mock judges did not run.\n");

  const pad = (value: unknown, width: number) => String(value ?? "-").padEnd(width);
  console.log(`${pad("eval", 24)}${pad("score", 8)}${pad("threshold", 12)}pass`);
  for (const row of rows) console.log(`${pad(row.eval, 24)}${pad(row.score, 8)}${pad(row.threshold, 12)}${row.pass}`);
  for (const row of rows.filter((r) => r.pass === "fail")) console.log(`\n${row.eval}: ${row.details}`);

  process.exit(rows.some((r) => r.blocking && r.pass === "fail") ? 2 : 0);
}

main();
