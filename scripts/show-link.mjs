// Shows a QR code on this laptop for someone at the demo to scan.
//   node scripts/show-link.mjs <part of their email>   one wearer's private link, after checking their band has a score
//   node scripts/show-link.mjs --demo                  the public demo, for anyone in the room
//   node scripts/show-link.mjs --ready                 which wearers have a score right now (masked), so you know who to invite
//   add --no-open to write the page without opening the browser, --no-check to skip the score check
// Reads data/links.local.csv and writes data/qr.local.html. Both are git-ignored and stay on this machine.
// The QR is drawn locally. The score check opens the wearer's own page on the live site, the same request their phone makes.
// The terminal only ever shows a masked version of who matched.

import { exec } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import QRCode from "qrcode";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const search = args.find((a) => !a.startsWith("--"))?.trim().toLowerCase();
const site = process.env.VITALS_SITE_URL || "https://vitals.run";
const dataDir = path.join(process.cwd(), "data");
const linksFile = path.join(dataDir, "links.local.csv");
const outFile = path.join(dataDir, "qr.local.html");

/** "joh***@school.edu" for an email, "joh***" for anything else. Enough to confirm the person, not enough to leak them. */
function mask(who) {
  const [local, domain] = who.split("@");
  return `${local.slice(0, 3)}***${domain ? `@${domain}` : ""}`;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function readRows() {
  if (!existsSync(linksFile)) fail("data/links.local.csv is missing. Run: node scripts/mint-tokens.mjs --live");
  return readFileSync(linksFile, "utf8")
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const cut = line.lastIndexOf(",");
      return { who: line.slice(0, cut).trim(), link: line.slice(cut + 1).trim() };
    })
    .filter((row) => /^https:\/\/[^/]+\/p\/[a-f0-9]{64}$/.test(row.link));
}

/** What the wearer's own page shows right now: "ready" (a score), "nights" (too few synced nights), "inactive", or "unknown". */
async function bandStatus(link) {
  try {
    const response = await fetch(link, { signal: AbortSignal.timeout(30000), headers: { accept: "text/html" } });
    const html = await response.text();
    if (html.includes('data-empty="nights"')) return "nights";
    if (html.includes('data-empty="link"')) return "inactive";
    if (html.includes("data-morning-title")) return "ready";
    return "unknown";
  } catch {
    return "unknown";
  }
}

async function writePage({ target, title, line, note }) {
  const svg = await QRCode.toString(target, { type: "svg", errorCorrectionLevel: "M", margin: 2, color: { dark: "#121110", light: "#ffffff" } });
  const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>${title}</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f7f3f0; color: #121110; font: 18px/1.4 system-ui, sans-serif; text-align: center; }
  main { padding: 32px; }
  h1 { margin: 0 0 8px; font-size: 40px; letter-spacing: -0.02em; }
  p { margin: 0 0 24px; color: #6b625a; }
  .qr { width: min(70vh, 80vw); margin: 0 auto; border-radius: 24px; overflow: hidden; box-shadow: 0 8px 40px #1211101f; }
  .qr svg { display: block; width: 100%; height: auto; }
  small { display: block; margin-top: 20px; color: #6b625a; }
</style>
<main>
  <h1>${title}</h1>
  <p>${line}</p>
  <div class="qr">${svg}</div>
  <small>${note}</small>
</main>
</html>
`;
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(outFile, html);
  if (flag("--no-open")) return;
  const command = process.platform === "win32" ? `start "" "${outFile}"` : process.platform === "darwin" ? `open "${outFile}"` : `xdg-open "${outFile}"`;
  exec(command, (error) => {
    if (error) console.error("Could not open the browser. Open data/qr.local.html yourself.");
  });
}

if (flag("--demo")) {
  await writePage({
    target: `${site}/demo`,
    title: "Scan to try Vitals",
    line: "Point your phone camera here. It opens the demo: one real week from one band, no sign-up.",
    note: "vitals.run/demo. Anyone can open this one.",
  });
  console.log("Demo QR ready: data/qr.local.html");
} else if (flag("--ready")) {
  const rows = readRows();
  console.log(`Checking ${rows.length} bands on ${site}. This takes a minute.`);
  const ready = [];
  let unknown = 0;
  for (const row of rows) {
    const status = await bandStatus(row.link);
    if (status === "ready") ready.push(row.who);
    if (status === "unknown") unknown += 1;
  }
  console.log(`${ready.length} of ${rows.length} bands have a score right now:`);
  for (const who of ready) console.log(`  ${mask(who)}`);
  if (unknown > 0) console.log(`${unknown} could not be checked. Try again.`);
} else {
  if (!search) fail("Say who: node scripts/show-link.mjs <part of their email>   (or --demo, or --ready)");
  const rows = readRows();
  const exact = rows.filter((row) => row.who.toLowerCase() === search);
  const matches = exact.length > 0 ? exact : rows.filter((row) => row.who.toLowerCase().includes(search));
  if (matches.length === 0) fail(`No wearer matches "${search}". Their band may not be in the hackathon organization. For anyone, use --demo.`);
  if (matches.length > 1) {
    console.error(`${matches.length} wearers match. Type more of the email:`);
    for (const row of matches.slice(0, 10)) console.error(`  ${mask(row.who)}`);
    process.exit(1);
  }
  const [{ who, link }] = matches;
  if (!flag("--no-check")) {
    const status = await bandStatus(link);
    if (status === "ready") console.log("This band has a score. They will see their own number.");
    else if (status === "nights") console.log("This band has no score yet: it needs four synced nights. The QR still works and shows them the steps.");
    else if (status === "inactive") console.log("The live site does not know this link. The link list may be newer than the last deploy.");
    else console.log("Could not check this band's score. The QR is ready anyway.");
  }
  await writePage({
    target: link,
    title: "Scan to open your band",
    line: "Point your phone camera here. It opens your own Heart Strain on vitals.run.",
    note: `For ${mask(who)}. This link is private to that band. Close this tab when done.`,
  });
  console.log(`QR ready for ${mask(who)}: data/qr.local.html`);
}
