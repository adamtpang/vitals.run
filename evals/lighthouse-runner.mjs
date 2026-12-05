// Runs one Lighthouse audit in plain Node and prints a small JSON result.
// It is a separate process because the TypeScript runner rewrites functions Lighthouse injects into the page.
// Usage: node evals/lighthouse-runner.mjs <debug port> <url> [devtools]
// The optional third argument applies real network and CPU throttling instead of the simulated estimate.

import lighthouse from "lighthouse";

const [port, url, method] = process.argv.slice(2);
const run = await lighthouse(url, {
  port: Number(port),
  output: "json",
  logLevel: "silent",
  onlyCategories: ["performance", "accessibility", "pwa"],
  ...(method === "devtools" ? { throttlingMethod: "devtools" } : {}),
});
const { categories, audits } = run.lhr;
const failing = Object.values(audits)
  .filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== "informative" && a.scoreDisplayMode !== "manual")
  .map((a) => `${a.id}=${a.score}`);

console.log(
  JSON.stringify({
    performance: Math.round((categories.performance.score ?? 0) * 100),
    accessibility: Math.round((categories.accessibility.score ?? 0) * 100),
    installable: audits["installable-manifest"]?.score === 1,
    lcp: Math.round((audits["largest-contentful-paint"]?.numericValue ?? 99000) / 10) / 100,
    failing,
  }),
);
