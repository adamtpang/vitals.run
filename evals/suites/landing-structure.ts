// Suite j. The landing page is one screen: the headline, a score, two buttons, then how it works. Playwright. No judge key.
// Rewritten on Dec 5 with Adam's OK for the one-screen landing.

import { chromium, type Browser, type Page } from "playwright";
import { BASE } from "../server";
import { percentRow, type Check, type Row } from "../types";

export const SECTIONS = ["top-bar", "hero", "how", "footer"];
export const SENTENCE = "Heart disease is the #1 killer of humans. Start your prevention today.";
export const BUTTONS = ["See the demo", "Open your band"];

type Layout = {
  sections: { name: string; top: number; bottom: number; height: number; hasContent: boolean }[];
  visibleCtas: number;
  ctaText: string;
  ctaBottom: number;
  h1: string;
  mockBottom: number;
  pageHeight: number;
  viewport: number;
  scrollWidth: number;
  clientWidth: number;
  mockup: boolean;
  mockupText: string;
  wave: boolean;
};

function readLayout(page: Page): Promise<Layout> {
  return page.evaluate(() => {
    const shown = (el: Element) => {
      const box = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return box.width > 0 && box.height > 0 && style.visibility !== "hidden" && style.display !== "none";
    };
    const sections = [...document.querySelectorAll<HTMLElement>("[data-section]")].map((el) => {
      const box = el.getBoundingClientRect();
      return {
        name: el.dataset.section ?? "",
        top: box.top + window.scrollY,
        bottom: box.bottom + window.scrollY,
        height: box.height,
        hasContent: (el.textContent ?? "").trim().length > 0 || el.querySelector("svg, canvas, img") !== null,
      };
    });
    const mock = document.querySelector<HTMLElement>('[data-section="hero"] [data-phone-mock]');
    const wave = document.querySelector('[data-section="hero"] [data-hero-wave] path, [data-section="hero"] canvas[data-hero-wave]');
    const ctas = [...document.querySelectorAll<HTMLElement>("[data-cta]")].filter(shown);
    return {
      sections,
      visibleCtas: ctas.length,
      ctaText: ctas.map((cta) => cta.innerText.trim()).join(", "),
      ctaBottom: ctas.length ? Math.max(...ctas.map((cta) => cta.getBoundingClientRect().bottom)) : Infinity,
      h1: (document.querySelector("h1")?.textContent ?? "").replace(/\s+/g, " ").trim(),
      mockBottom: mock?.getBoundingClientRect().bottom ?? Infinity,
      pageHeight: document.documentElement.scrollHeight,
      viewport: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      mockup: mock !== null && shown(mock),
      mockupText: mock?.innerText ?? "",
      wave: wave !== null,
    };
  });
}

/** A fingerprint of the hero waveform: path data plus where it is painted, or the canvas pixels. */
function waveGeometry(page: Page): Promise<string> {
  return page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-section="hero"] canvas[data-hero-wave]');
    if (canvas) return canvas.toDataURL();
    const path = document.querySelector<SVGPathElement>('[data-section="hero"] [data-hero-wave] path');
    if (!path) return "";
    const box = path.getBoundingClientRect();
    return `${path.getAttribute("d")}|${box.x.toFixed(2)}|${box.y.toFixed(2)}|${box.width.toFixed(2)}`;
  });
}

function orderCheck(name: string, layout: Layout): Check {
  const names = layout.sections.map((s) => s.name);
  const missing = SECTIONS.filter((s) => !names.includes(s));
  if (missing.length) return { name, ok: false, note: `missing ${missing.join(", ")}` };
  const sorted = [...layout.sections].filter((s) => SECTIONS.includes(s.name)).sort((a, b) => a.top - b.top || a.bottom - b.bottom).map((s) => s.name);
  const ok = SECTIONS.every((s, i) => sorted[i] === s);
  return { name, ok, note: ok ? undefined : `order is ${sorted.join(", ")}` };
}

function bandCheck(name: string, layout: Layout): Check {
  const limit = 0.4 * layout.viewport;
  const ordered = [...layout.sections].filter((s) => SECTIONS.includes(s.name)).sort((a, b) => a.top - b.top);
  for (const s of ordered) {
    if (s.height <= 0) return { name, ok: false, note: `${s.name} has no height` };
    if (!s.hasContent) return { name, ok: false, note: `${s.name} is empty` };
  }
  // The top bar is sticky, so it overlaps the hero. Gaps are measured from the hero down.
  for (let i = 2; i < ordered.length; i++) {
    const gap = ordered[i].top - ordered[i - 1].bottom;
    if (gap >= limit) return { name, ok: false, note: `empty band of ${Math.round(gap)}px before ${ordered[i].name}` };
  }
  return { name, ok: true };
}

async function viewportChecks(browser: Browser, label: string, width: number, height: number): Promise<Check[]> {
  const context = await browser.newContext({ viewport: { width, height } });
  // tsx wraps named functions in a helper that does not exist inside the page.
  await context.addInitScript("window.__name = (fn) => fn");
  const page = await context.newPage();
  const checks: Check[] = [];
  try {
    await page.goto(`${BASE}/`);
    await page.waitForSelector('[data-section="hero"]', { timeout: 10000 });
    const layout = await readLayout(page);
    checks.push(orderCheck(`${label}-sections-in-order`, layout));
    checks.push({ name: `${label}-two-buttons`, ok: layout.visibleCtas === 2 && layout.ctaText === BUTTONS.join(", "), note: `${layout.visibleCtas} visible, "${layout.ctaText}"` });
    checks.push({ name: `${label}-the-sentence`, ok: layout.h1 === SENTENCE, note: `h1 is "${layout.h1}"` });
    checks.push({
      name: `${label}-buttons-on-first-screen`,
      ok: layout.ctaBottom <= layout.viewport,
      note: `button bottom ${Math.round(layout.ctaBottom)}, screen ${layout.viewport}`,
    });
    if (width > 400) {
      checks.push({
        name: `${label}-score-on-first-screen`,
        ok: layout.mockBottom <= layout.viewport,
        note: `score card bottom ${Math.round(layout.mockBottom)}, screen ${layout.viewport}`,
      });
    }
    checks.push({
      name: `${label}-page-is-short`,
      ok: layout.pageHeight <= 2.5 * layout.viewport,
      note: `page is ${layout.pageHeight}px, the limit is ${Math.round(2.5 * layout.viewport)}px`,
    });
    checks.push(bandCheck(`${label}-no-empty-band`, layout));
    checks.push({
      name: `${label}-hero-mockup`,
      ok: layout.mockup && /Heart Recovery/.test(layout.mockupText),
      note: layout.mockup ? "mockup does not show the score screen" : "no visible phone mockup in the hero",
    });
    // A freshly launched browser can take about a second to show its first frame, and a CSS animation
    // does not start until then. Wait for the start, then sample. A wave that never moves still fails.
    await page
      .waitForFunction(
        () =>
          [...document.querySelectorAll('[data-section="hero"] [data-hero-wave], [data-section="hero"] [data-hero-wave] *')]
            .flatMap((el) => el.getAnimations())
            .every((animation) => !animation.pending),
        undefined,
        { timeout: 5000 },
      )
      .catch(() => {});
    const first = await waveGeometry(page);
    await page.waitForTimeout(450);
    const second = await waveGeometry(page);
    // The hero waveform was removed on Dec 6. The hero must stay still: no waveform, nothing moving.
    checks.push({ name: `${label}-waveform-moves`, ok: !layout.wave && first === second, note: layout.wave ? "the hero waveform is back" : "hero geometry changed across two frames" });

    if (width <= 400) {
      checks.push({ name: `${label}-no-sideways-scroll`, ok: layout.scrollWidth === layout.clientWidth, note: `scrollWidth ${layout.scrollWidth}, clientWidth ${layout.clientWidth}` });
      // The coach and waveform screens were removed. Their old addresses must land on the number, not on an error.
      for (const old of ["/demo/coach", "/waveform"]) {
        await page.goto(`${BASE}${old}`);
        await page.waitForSelector("[data-lever]", { timeout: 10000 }).catch(() => {});
        const landed = new URL(page.url()).pathname;
        checks.push({ name: `${label}-old-address${old.replace(/\//g, "-")}`, ok: landed === "/demo", note: `landed on ${landed}` });
      }
    }
  } catch (error) {
    checks.push({ name: `${label}-loads`, ok: false, note: String(error).split("\n")[0] });
  }
  await context.close();
  return checks;
}

/** Under reduced motion the mockup must still be there. */
async function reducedMotionCheck(browser: Browser): Promise<Check> {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  // tsx wraps named functions in a helper that does not exist inside the page.
  await context.addInitScript("window.__name = (fn) => fn");
  const page = await context.newPage();
  try {
    await page.goto(`${BASE}/`);
    const layout = await readLayout(page);
    return { name: "reduced-motion-keeps-hero-visuals", ok: layout.mockup, note: `mockup ${layout.mockup}` };
  } catch (error) {
    return { name: "reduced-motion-keeps-hero-visuals", ok: false, note: String(error).split("\n")[0] };
  } finally {
    await context.close();
  }
}

export async function landingSuite(): Promise<Row> {
  const browser = await chromium.launch();
  const checks: Check[] = [];
  try {
    checks.push(...(await viewportChecks(browser, "phone", 390, 844)));
    checks.push(...(await viewportChecks(browser, "desktop", 1440, 900)));
    checks.push(await reducedMotionCheck(browser));
  } finally {
    await browser.close();
  }
  return percentRow("landing-structure", checks.map((c) => (c.ok ? { name: c.name, ok: true } : c)));
}
