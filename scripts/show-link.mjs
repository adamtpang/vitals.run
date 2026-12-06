// Shows one wearer's private link as a big QR code, so they can scan it and land on their own number.
//   node scripts/show-link.mjs <part of their email or name>
//   node scripts/show-link.mjs <search> --no-open     write the page, do not open the browser
// Reads data/links.local.csv and writes data/qr.local.html. Both are git-ignored and stay on this machine.
// Nothing is sent anywhere: the QR is drawn locally. The terminal only ever shows a masked version of who matched.

import { exec } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import QRCode from "qrcode";

const args = process.argv.slice(2);
const open = !args.includes("--no-open");
const search = args.find((a) => !a.startsWith("--"))?.trim().toLowerCase();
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

if (!search) fail("Say who: node scripts/show-link.mjs <part of their email or name>");
if (!existsSync(linksFile)) fail("data/links.local.csv is missing. Run: node scripts/mint-tokens.mjs --live");

const rows = readFileSync(linksFile, "utf8")
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => {
    const cut = line.lastIndexOf(",");
    return { who: line.slice(0, cut).trim(), link: line.slice(cut + 1).trim() };
  })
  .filter((row) => /^https:\/\/[^/]+\/p\/[a-f0-9]{64}$/.test(row.link));

const exact = rows.filter((row) => row.who.toLowerCase() === search);
const matches = exact.length > 0 ? exact : rows.filter((row) => row.who.toLowerCase().includes(search));

if (matches.length === 0) fail(`No wearer matches "${search}". Their band may not be in the hackathon organization.`);
if (matches.length > 1) {
  console.error(`${matches.length} wearers match. Type more of the email:`);
  for (const row of matches.slice(0, 10)) console.error(`  ${mask(row.who)}`);
  process.exit(1);
}

const [{ who, link }] = matches;
const svg = await QRCode.toString(link, { type: "svg", errorCorrectionLevel: "M", margin: 2, color: { dark: "#121110", light: "#ffffff" } });
const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>Scan to open your band</title>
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
  <h1>Scan to open your band</h1>
  <p>Point your phone camera here. It opens your own Heart Strain on vitals.run.</p>
  <div class="qr">${svg}</div>
  <small>For ${mask(who)}. This link is private to that band. Close this tab when done.</small>
</main>
</html>
`;
writeFileSync(outFile, html);
console.log(`QR ready for ${mask(who)}: data/qr.local.html`);
if (open) {
  const command = process.platform === "win32" ? `start "" "${outFile}"` : process.platform === "darwin" ? `open "${outFile}"` : `xdg-open "${outFile}"`;
  exec(command, (error) => {
    if (error) console.error("Could not open the browser. Open data/qr.local.html yourself.");
  });
}
