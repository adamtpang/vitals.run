// Suite i. An LLM judge scores screenshots of the landing page and the app screens.
// With no judge key the four rows skip. A skip is not an 8.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium, type Browser } from "playwright";
import { BASE } from "../server";
import type { Row } from "../types";

const AXES = [
  ["hierarchy", "visual hierarchy"],
  ["polish", "polish"],
  ["cta", "CTA clarity"],
  ["film", "would a VC film this"],
] as const;

const APP_SCREENS: [string, string][] = [
  ["score", "/demo"],
  ["experiment", "/demo/experiment"],
  ["coach", "/demo/coach"],
  ["room", "/room"],
  ["waveform", "/waveform"],
];

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
];

const MAX_LANDING_SLICES = 12;
const FEEDBACK = "evals/design-feedback.md";

/** Screenshots for the judge, written to evals/screens/. The landing page is sliced one viewport at a time. */
export async function captureDesignScreens(browser: Browser): Promise<string[]> {
  mkdirSync("evals/screens", { recursive: true });
  const files: string[] = [];
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
    const page = await context.newPage();
    await page.goto(`${BASE}/`);
    await page.waitForTimeout(1200);
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const slices = Math.min(MAX_LANDING_SLICES, Math.ceil(total / viewport.height));
    for (let i = 0; i < slices; i++) {
      await page.evaluate((y) => window.scrollTo(0, y), i * viewport.height);
      await page.waitForTimeout(500);
      const file = `evals/screens/design-landing-${viewport.name}-${String(i + 1).padStart(2, "0")}.jpg`;
      await page.screenshot({ path: file, type: "jpeg", quality: 72 });
      files.push(file);
    }
    for (const [name, path] of APP_SCREENS) {
      await page.goto(`${BASE}${path}`);
      await page.waitForTimeout(1200);
      const file = `evals/screens/design-${name}-${viewport.name}.jpg`;
      await page.screenshot({ path: file, type: "jpeg", quality: 72 });
      files.push(file);
    }
    await context.close();
  }
  return files;
}

const PROMPT = `You are a skeptical design director and VC judging a hackathon product called Vitals.
It is a wellness strain index for a wrist band, not a medical device. The bar is "looks like a funded
consumer health app" (Oura, WHOOP, Apple Fitness, Linear-level polish).

You get screenshots of the landing page (sliced top to bottom) and five app screens, on a phone and on a desktop.
Each image is preceded by its file name.

Score each axis from 1 to 10. Be strict. 8 means you would show it next to a funded product without apology.
- hierarchy: visual hierarchy. Is one thing clearly the loudest on each screen, and is the order right?
- polish: spacing, type, colour, alignment, finish, empty or broken areas.
- cta: is the next action obvious on every screen, and is the primary one unmistakable?
- film: would a VC film this for a demo reel?

Reply with JSON only, no prose around it:
{"hierarchy": n, "polish": n, "cta": n, "film": n, "critique": "what to fix first, concrete, by screen"}`;

type Verdict = { hierarchy: number; polish: number; cta: number; film: number; critique: string };

async function askJudge(key: string, model: string, files: string[]): Promise<Verdict> {
  const content: unknown[] = [{ type: "text", text: PROMPT }];
  for (const file of files) {
    content.push({ type: "text", text: file.replace("evals/screens/", "") });
    content.push({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${readFileSync(file).toString("base64")}` } });
  }
  const response = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ model, max_tokens: 1500, messages: [{ role: "user", content }] }),
  });
  if (!response.ok) throw new Error(`judge request failed with ${response.status}`);
  const body = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const text = body.choices?.[0]?.message?.content ?? "";
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("judge did not return JSON");
  const verdict = JSON.parse(text.slice(start, end + 1)) as Verdict;
  for (const [axis] of AXES) {
    const value = verdict[axis];
    if (typeof value !== "number" || value < 1 || value > 10) throw new Error(`judge score for ${axis} is not 1 to 10`);
  }
  return verdict;
}

function skipRows(details: string): Row[] {
  return AXES.map(([axis]) => ({ eval: `design-review.${axis}`, score: null, threshold: 8, pass: "skip" as const, blocking: false, details }));
}

export async function designReviewSuite(): Promise<Row[]> {
  const browser = await chromium.launch();
  let files: string[];
  try {
    files = await captureDesignScreens(browser);
  } finally {
    await browser.close();
  }

  const key = process.env.AI_GATEWAY_API_KEY;
  if (!key) {
    writeFileSync(FEEDBACK, `# Design feedback\n\nskipped: no judge key is set, so the design judge did not run. ${files.length} screenshots were captured to evals/screens/.\n`);
    return skipRows("no judge key");
  }

  const model = process.env.VITALS_JUDGE_MODEL || process.env.VITALS_COACH_MODEL || "anthropic/claude-sonnet-4.5";
  const verdict = await askJudge(key, model, files);
  const lines = AXES.map(([axis, label]) => `- ${label}: ${verdict[axis]} of 10`);
  writeFileSync(FEEDBACK, `# Design feedback\n\nJudge model: ${model}. Screens: ${files.length}.\n\n${lines.join("\n")}\n\n## Critique\n\n${String(verdict.critique).trim()}\n`);
  return AXES.map(([axis]) => ({
    eval: `design-review.${axis}`,
    score: verdict[axis],
    threshold: 8,
    pass: verdict[axis] >= 8 ? ("pass" as const) : ("fail" as const),
    blocking: true,
    details: verdict[axis] >= 8 ? "see evals/design-feedback.md" : `below 8. See evals/design-feedback.md`,
  }));
}
