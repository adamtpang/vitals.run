// Suite j. The landing page has the eleven sections of docs/design-brief.md, in order. Playwright. No judge key.

import { chromium, type Browser, type Page } from "playwright";
import { BASE } from "../server";
import { percentRow, type Check, type Row } from "../types";

export const SECTIONS = ["top-bar", "hero", "proof", "how", "experiment", "science", "room", "alerts", "sensor-bio", "final-cta", "footer"];

type Layout = {
  sections: { name: string; top: number; bottom: number; height: number; hasContent: boolean }[];
  visibleCtas: number;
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
    return {
      sections,
      visibleCtas: [...document.querySelectorAll("[data-cta]")].filter(shown).length,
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
    checks.push({ name: `${label}-six-ctas`, ok: layout.visibleCtas >= 6, note: `${layout.visibleCtas} visible` });
    checks.push(bandCheck(`${label}-no-empty-band`, layout));
    checks.push({
      name: `${label}-hero-mockup`,
      ok: layout.mockup && /Heart Strain/.test(layout.mockupText),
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
    checks.push({ name: `${label}-waveform-moves`, ok: layout.wave && first !== "" && first !== second, note: layout.wave ? "geometry did not change across two frames" : "no hero waveform" });

    if (width <= 400) {
      checks.push({ name: `${label}-no-sideways-scroll`, ok: layout.scrollWidth === layout.clientWidth, note: `scrollWidth ${layout.scrollWidth}, clientWidth ${layout.clientWidth}` });
      const hero = layout.sections.find((s) => s.name === "hero");
      await page.evaluate((y) => window.scrollTo(0, y), (hero?.bottom ?? height) + 200);
      await page.waitForTimeout(700);
      const sticky = await page.evaluate(() => {
        const bar = document.querySelector<HTMLElement>("[data-sticky-cta]");
        if (!bar) return null;
        const box = bar.getBoundingClientRect();
        const style = getComputedStyle(bar);
        return {
          text: bar.innerText,
          fixed: style.position === "fixed" || style.position === "sticky",
          shown: style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) > 0.5 && box.height > 0,
          inView: box.top >= 0 && box.bottom <= window.innerHeight + 1 && box.top > window.innerHeight / 2,
        };
      });
      const ok = sticky !== null && sticky.fixed && sticky.shown && sticky.inView && sticky.text.includes("See your heart score");
      checks.push({ name: `${label}-sticky-cta-after-hero`, ok, note: sticky ? JSON.stringify(sticky) : "no sticky bar" });
    }
  } catch (error) {
    checks.push({ name: `${label}-loads`, ok: false, note: String(error).split("\n")[0] });
  }
  await context.close();
  return checks;
}

/** Reduced motion may freeze the waveform. The mockup and the waveform must still be there. */
async function reducedMotionCheck(browser: Browser): Promise<Check> {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  // tsx wraps named functions in a helper that does not exist inside the page.
  await context.addInitScript("window.__name = (fn) => fn");
  const page = await context.newPage();
  try {
    await page.goto(`${BASE}/`);
    const layout = await readLayout(page);
    return { name: "reduced-motion-keeps-hero-visuals", ok: layout.mockup && layout.wave, note: `mockup ${layout.mockup}, waveform ${layout.wave}` };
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
