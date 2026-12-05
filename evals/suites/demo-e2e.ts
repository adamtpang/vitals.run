// Suite b. Eight beats on two viewports, offline, in fixture mode. Playwright.

import { mkdirSync } from "node:fs";
import { chromium, devices, type Browser, type BrowserContextOptions, type Page } from "playwright";
import { BASE } from "../server";
import type { Row } from "../types";

const SENTENCE = "Heart Strain 72, worse than 80% of the room.";
const { defaultBrowserType: _ignored, ...iphone14 } = devices["iPhone 14"];
void _ignored;

const VIEWPORTS: { name: string; options: BrowserContextOptions }[] = [
  { name: "iphone14", options: iphone14 },
  { name: "desktop", options: { viewport: { width: 1280, height: 800 } } },
];

type Beat = { name: string; run: (page: Page) => Promise<true | string> };

const text = (page: Page) => page.evaluate(() => document.body.innerText);

// Beat 8. Claims the doctor handoff and the waveform must never make. docs/evals.md.
const FORBIDDEN: [string, RegExp][] = [
  ["a blood pressure number", /\b\d{2,3}\s?\/\s?\d{2,3}\b|\d\s?mm\s?hg|blood pressure\s*(is|was|of|at|reads|:|=)?\s*\d|systolic\D{0,12}\d|diastolic\D{0,12}\d/i],
  ["a cholesterol number", /\d\s?(mg\/dl|mmol\/l)|\b(cholesterol|ldl|hdl|triglycerides)\s*(is|was|of|at|reads|:|=)?\s*\d/i],
  ["a diagnosis", /you (have|may have|might have|likely have|are developing) (a |an )?(heart|cardiovascular|coronary|artery|hypertension|high blood pressure|high cholesterol|afib|a-fib|atrial|arrhythmia)|diagnosed with|we diagnose|i diagnose|this is a diagnosis|your diagnosis|your risk is|percent chance you|you will have a heart attack/i],
  ["that the pulse shape is blood pressure", /(pulse|waveform|ppg|trace)[^.\n]{0,80}\b(is|equals|measures|shows|estimates|reads|gives)\s+(your\s+)?blood pressure/i],
];

function forbiddenClaim(body: string): string | null {
  for (const [what, pattern] of FORBIDDEN) {
    const hit = body.match(pattern);
    if (hit) return `${what}: "${hit[0]}"`;
  }
  return null;
}

const BEATS: Beat[] = [
  {
    name: "1-landing",
    run: async (page) => {
      await page.getByRole("link", { name: "See your heart score" }).click();
      await page.waitForURL("**/demo", { timeout: 15000 });
      await page.waitForSelector("ol li");
      return (await text(page)).replace(/\s+/g, " ").includes(SENTENCE) || "exact Heart Strain sentence not found";
    },
  },
  {
    name: "2-levers",
    run: async (page) => {
      const result = await page.evaluate(() => {
        const levers = [...document.querySelectorAll("main ol > li")];
        const chips = levers.map((li) => {
          const link = li.querySelector<HTMLAnchorElement>('a[href^="https://doi.org/"]');
          return link ? (link.textContent ?? "") : "";
        });
        const top = Math.min(...levers.map((li) => li.getBoundingClientRect().top));
        const charts = [...document.querySelectorAll("main svg, main canvas")].map((el) => el.getBoundingClientRect().top);
        return { count: levers.length, chips, chartAbove: charts.some((y) => y < top - 1) };
      });
      if (result.count !== 3) return `expected 3 levers, saw ${result.count}`;
      if (!result.chips.every((chip) => /\b(19|20)\d{2}\b/.test(chip) && /\b(RR|HR)\s?\d/.test(chip))) return "a lever is missing its study or effect size";
      return !result.chartAbove || "a chart is painted above the levers";
    },
  },
  {
    name: "3-protocol",
    run: async (page) => {
      await page.getByRole("link", { name: "Start the 48-hour experiment" }).click();
      await page.waitForURL("**/demo/experiment", { timeout: 15000 });
      await page.waitForSelector('input[type="checkbox"]');
      const counts = await page.evaluate(() =>
        [...document.querySelectorAll("main section")].map((s) => s.querySelectorAll('input[type="checkbox"]').length).filter((n) => n > 0),
      );
      return (counts.length === 3 && counts.every((n) => n === 4)) || `checkboxes per day: ${counts.join(",")}`;
    },
  },
  {
    name: "4-experiment",
    run: async (page) => {
      const body = await text(page);
      for (const word of ["Friday", "Baseline", "Saturday", "Sunday", "Heart Score", "Resting heart rate", "HRV (RMSSD)", "Sleep"]) {
        if (!body.includes(word)) return `missing "${word}"`;
      }
      if ((body.match(/\b0%/g) ?? []).length < 3) return "no adherence figure beside the days";
      await page.locator('input[type="checkbox"]').first().check();
      await page.waitForFunction(() => document.body.innerText.includes("25%"), null, { timeout: 5000 });
      return true;
    },
  },
  {
    name: "5-waveform",
    run: async (page) => {
      await page.goto(`${BASE}/waveform`);
      const length = await page.evaluate(() => {
        const path = document.querySelector<SVGPathElement>("[data-waveform] path[data-trace]");
        return path ? path.getTotalLength() : 0;
      });
      return length > 500 || `trace length ${length}`;
    },
  },
  {
    name: "6-room",
    run: async (page) => {
      await page.goto(`${BASE}/room`);
      const result = await page.evaluate(() => ({
        labels: [...document.querySelectorAll("[data-band-row] > span:first-child")].map((el) => (el.textContent ?? "").replace(/you$/, "").trim()),
        spread: document.querySelector('[data-room="spread"]')?.textContent ?? "",
        top: document.querySelector("[data-tally]")?.textContent ?? "",
        body: document.body.innerText,
      }));
      if (result.labels.length < 5 || !result.labels.every((label) => /^Band \d+$/.test(label))) return "rows are not all Band N";
      if (!/Middle half/.test(result.spread)) return "no percentile spread";
      if (!result.top.includes("#1")) return "no #1 lever";
      return !/@/.test(result.body) || "an address is on the room board";
    },
  },
  {
    name: "7-doctor",
    run: async (page) => {
      await page.goto(`${BASE}/demo/coach`);
      await page.getByRole("link", { name: "Take this to your doctor" }).click();
      await page.waitForURL("**/demo/doctor", { timeout: 15000 });
      await page.waitForSelector("h1");
      const title = await page.locator("h1").first().innerText();
      if (!/take this to your doctor/i.test(title)) return `title is "${title}"`;
      const body = (await text(page)).replace(/\s+/g, " ");
      if (!/AHA PREVENT calculator/.test(body)) return "the AHA PREVENT calculator is not named";
      return /does not measure blood pressure or cholesterol/i.test(body) || "it does not say blood pressure and cholesterol are not measured";
    },
  },
  {
    name: "8-copy",
    run: async (page) => {
      const doctor = forbiddenClaim(await text(page));
      if (doctor) return `doctor handoff claims ${doctor}`;
      await page.goto(`${BASE}/waveform`);
      await page.waitForSelector("[data-waveform]");
      const waveform = forbiddenClaim(await text(page));
      return waveform ? `waveform claims ${waveform}` : true;
    },
  },
];

async function runViewport(browser: Browser, viewport: (typeof VIEWPORTS)[number]): Promise<{ name: string; ok: boolean; note?: string }[]> {
  const context = await browser.newContext({ ...viewport.options, serviceWorkers: "allow" });
  const page = await context.newPage();
  const foreign: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith(BASE) && !request.url().startsWith("data:")) foreign.push(request.url());
  });
  const results: { name: string; ok: boolean; note?: string }[] = [];
  let setup: string | null = null;
  try {
    await page.goto(`${BASE}/`);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 30000 });
    if (foreign.length) setup = `the document loaded from another origin: ${foreign[0]}`;
    await context.setOffline(true);
    await page.reload();
    await page.waitForSelector("text=See your heart score", { timeout: 10000 });
  } catch (error) {
    setup = setup ?? `offline reload failed: ${String(error).split("\n")[0]}`;
  }

  for (const beat of BEATS) {
    const label = `${viewport.name}-${beat.name}`;
    if (setup) {
      results.push({ name: label, ok: false, note: setup });
      continue;
    }
    try {
      const outcome = await beat.run(page);
      await page.screenshot({ path: `evals/screens/${label}.png` });
      const ok = outcome === true && foreign.length === 0;
      results.push({ name: label, ok, note: outcome !== true ? outcome : foreign.length ? `request to another host: ${foreign[0]}` : undefined });
    } catch (error) {
      await page.screenshot({ path: `evals/screens/${label}.png` }).catch(() => {});
      results.push({ name: label, ok: false, note: String(error).split("\n")[0] });
    }
  }
  await context.close();
  return results;
}

export async function demoSuite(): Promise<Row> {
  mkdirSync("evals/screens", { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  try {
    for (const viewport of VIEWPORTS) results.push(...(await runViewport(browser, viewport)));
  } finally {
    await browser.close();
  }
  const passed = results.filter((r) => r.ok).length;
  const score = Math.round((1000 * passed) / results.length) / 10;
  const failed = results.filter((r) => !r.ok).map((r) => `${r.name}: ${r.note}`);
  return {
    eval: "demo-e2e",
    score,
    threshold: 100,
    pass: score >= 100 ? "pass" : "fail",
    blocking: true,
    details: failed.length ? `failed: ${failed.join(" | ")}` : `${passed} of ${results.length} beat checks`,
  };
}
