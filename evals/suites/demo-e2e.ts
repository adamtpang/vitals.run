// Suite b. Eight beats on two viewports, offline, in fixture mode. Playwright.
// Rewritten on Dec 5 with Adam's OK for the three-screen app: the number, the proof, the room.

import { mkdirSync } from "node:fs";
import { chromium, devices, type Browser, type BrowserContextOptions, type Page } from "playwright";
import { BASE } from "../server";
import type { Row } from "../types";

// Changed on Dec 6 with Adam's OK: the number is shown as Heart Recovery (100 minus strain), so higher is better.
const SENTENCE = "Heart Recovery 28, lower than 80% of other bands.";
const { defaultBrowserType: _ignored, ...iphone14 } = devices["iPhone 14"];
void _ignored;

const VIEWPORTS: { name: string; options: BrowserContextOptions }[] = [
  { name: "iphone14", options: iphone14 },
  { name: "desktop", options: { viewport: { width: 1280, height: 800 } } },
];

type Beat = { name: string; run: (page: Page) => Promise<true | string> };

const text = (page: Page) => page.evaluate(() => document.body.innerText);

// Beat 8. Claims the doctor handoff and the "how this was made" sheet must never make. docs/evals.md.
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
      await page.getByRole("link", { name: "See the demo" }).click();
      await page.waitForURL("**/demo", { timeout: 15000 });
      await page.waitForSelector("[data-lever]");
      return (await text(page)).replace(/\s+/g, " ").includes(SENTENCE) || "exact Heart Recovery sentence not found";
    },
  },
  {
    name: "2-number",
    run: async (page) => {
      const result = await page.evaluate(() => {
        const levers = [...document.querySelectorAll("main [data-lever]")];
        const chips = levers.map((li) => {
          const link = li.querySelector<HTMLAnchorElement>('a[href^="https://doi.org/"]');
          return link ? (link.textContent ?? "") : "";
        });
        return {
          count: levers.length,
          chips,
          first: levers[0]?.textContent ?? "",
          tabs: [...document.querySelectorAll("[data-tabbar] a")].map((a) => (a.textContent ?? "").trim()),
        };
      });
      if (result.count !== 3) return `expected 3 levers, saw ${result.count}`;
      if (!result.chips.every((chip) => /\b(19|20)\d{2}\b/.test(chip) && /\b(RR|HR)\s?\d/.test(chip))) return "a lever is missing its study or effect size";
      if (!/Change this first/i.test(result.first) || !/Try tonight/i.test(result.first)) return "the first lever has no single action";
      return result.tabs.join(",") === "Number,Plan,Others" || `tabs are ${result.tabs.join(",")}`;
    },
  },
  {
    name: "3-how-made",
    run: async (page) => {
      await page.locator("[data-how-open]").click();
      await page.waitForFunction(() => document.querySelector<HTMLDialogElement>("dialog[data-how]")?.open === true, null, { timeout: 5000 });
      const result = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("dialog[data-how] [data-how-row]")];
        return {
          rows: rows.length,
          cited: rows.every((row) => row.querySelector('a[href^="https://doi.org/"]') !== null),
          normal: rows.every((row) => /your normal/i.test(row.textContent ?? "") && /counts \d+%/.test(row.textContent ?? "")),
          source: document.querySelector("dialog[data-how] [data-how-source]")?.textContent ?? "",
        };
      });
      if (result.rows < 4) return `expected at least 4 signals, saw ${result.rows}`;
      if (!result.cited) return "a signal has no study link";
      if (!result.normal) return "a signal does not show the band's own normal and its weight";
      if (!/Sensor Bio/.test(result.source)) return "the sheet does not say the data comes from Sensor Bio";
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => document.querySelector<HTMLDialogElement>("dialog[data-how]")?.open === false, null, { timeout: 5000 });
      return true;
    },
  },
  {
    name: "4-protocol",
    run: async (page) => {
      await page.getByRole("link", { name: "See your game plan" }).click();
      await page.waitForURL("**/demo/experiment", { timeout: 15000 });
      await page.waitForSelector('input[type="checkbox"]');
      const counts = await page.evaluate(() =>
        [...document.querySelectorAll("main section")].map((s) => s.querySelectorAll('input[type="checkbox"]').length).filter((n) => n > 0),
      );
      return (counts.length === 1 && counts[0] === 4) || `checkboxes on the plan: ${counts.join(",")}`;
    },
  },
  {
    name: "5-proof",
    run: async (page) => {
      const body = await text(page);
      for (const word of ["Game plan", "Today", "0 of 4 done", "Starts the day you tick your first item", "Heart Recovery", "Resting heart rate", "HRV (RMSSD)", "Sleep", "Effect so far"]) {
        if (!body.includes(word)) return `missing "${word}"`;
      }
      for (const word of ["Friday", "Saturday", "Sunday", "48-hour", "Experiment"]) {
        if (body.includes(word)) return `the plan still names "${word}"`;
      }
      await page.locator('input[type="checkbox"]').first().check();
      await page.waitForFunction(() => document.body.innerText.includes("1 of 4 done") && document.querySelector("[data-plan-week]") !== null, null, { timeout: 5000 });
      return true;
    },
  },
  {
    name: "6-room",
    run: async (page) => {
      await page.goto(`${BASE}/room`);
      const result = await page.evaluate(() => ({
        labels: [...document.querySelectorAll("[data-band-row] > span:first-child")].map((el) => (el.textContent ?? "").trim()),
        statuses: [...document.querySelectorAll("[data-band-row] [data-status]")].map((el) => (el.textContent ?? "").trim()),
        own: document.querySelectorAll("[data-band-row][data-own]").length,
        spread: document.querySelector('[data-room="spread"]')?.textContent ?? "",
        top: document.querySelector("[data-tally]")?.textContent ?? "",
        source: document.querySelector<HTMLElement>("[data-room-source]")?.dataset.roomSource ?? "",
        sourceText: document.querySelector("[data-room-source]")?.textContent ?? "",
        body: document.body.innerText,
      }));
      if (result.labels.length < 5 || !result.labels.every((label) => /^Band \d+$/.test(label))) return "rows are not all Band N";
      if (result.statuses.length !== result.labels.length || !result.statuses.every((s) => /^(Strong|Fair|Low)$/.test(s))) return "a row has no status";
      if (result.own !== 1) return `expected one own row, saw ${result.own}`;
      if (!/Middle half/.test(result.spread)) return "no percentile spread";
      if (!result.top.includes("#1")) return "no #1 lever";
      // Fixture mode has no real bands to compare with. It must say so.
      if (result.source !== "sample" || !/Sample bands/.test(result.sourceText)) return "the sample bands are not labeled as samples";
      return !/@/.test(result.body) || "an address is on the room board";
    },
  },
  {
    name: "7-doctor",
    run: async (page) => {
      await page.goto(`${BASE}/demo/experiment`);
      await page.getByRole("link", { name: "Take this to your doctor" }).click();
      await page.waitForURL("**/demo/doctor", { timeout: 15000 });
      await page.waitForSelector("h1");
      const title = await page.locator("h1").first().innerText();
      if (!/take this to your doctor/i.test(title)) return `title is "${title}"`;
      const body = (await text(page)).replace(/\s+/g, " ");
      if (!/AHA PREVENT calculator/.test(body)) return "the AHA PREVENT calculator is not named";
      if ((await page.locator("[data-share]").count()) !== 1) return "no share button";
      return /does not measure blood pressure or cholesterol/i.test(body) || "it does not say blood pressure and cholesterol are not measured";
    },
  },
  {
    name: "8-copy",
    run: async (page) => {
      const doctor = forbiddenClaim(await text(page));
      if (doctor) return `doctor handoff claims ${doctor}`;
      await page.goto(`${BASE}/demo`);
      await page.waitForSelector("[data-lever]");
      // textContent, so the closed sheet is read too.
      const number = forbiddenClaim(await page.evaluate(() => document.querySelector("main")?.textContent ?? ""));
      return number ? `number screen claims ${number}` : true;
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
    await page.waitForSelector("text=See the demo", { timeout: 10000 });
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
