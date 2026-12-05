// Mints participant links. Spec section 12.
//   node scripts/mint-tokens.mjs          one link for the presenter series, no network
//   node scripts/mint-tokens.mjs --live   also one link per org user, read from Sensor Bio (read-only GET)
// Writes data/tokens.json (the only join between a link and a user id) and data/links.local.csv
// (who gets which link). Both are git-ignored. It prints counts only, never names, emails or ids.
// Running it again keeps every link already minted.

import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import http2 from "node:http2";
import path from "node:path";

const live = process.argv.includes("--live");
const dataDir = path.join(process.cwd(), "data");
const tokensFile = path.join(dataDir, "tokens.json");
const linksFile = path.join(dataDir, "links.local.csv");
const site = process.env.VITALS_SITE_URL || "https://vitals.run";

function get(base, key, pathAndQuery) {
  return new Promise((resolve, reject) => {
    const session = http2.connect(base);
    const timer = setTimeout(() => { session.destroy(); reject(new Error("Timed out")); }, 15000);
    session.on("error", (error) => { clearTimeout(timer); reject(error); });
    const request = session.request({ ":method": "GET", ":path": pathAndQuery, authorization: `APIKey ${key}`, accept: "application/json" });
    let status = 0;
    let body = "";
    request.on("response", (headers) => { status = Number(headers[":status"]); });
    request.setEncoding("utf8");
    request.on("data", (chunk) => { body += chunk; });
    request.on("end", () => {
      clearTimeout(timer);
      session.close();
      if (status !== 200) return reject(new Error(`Sensor Bio answered ${status}`));
      try { resolve(JSON.parse(body)); } catch { reject(new Error("Not JSON")); }
    });
    request.end();
  });
}

async function orgUsers() {
  const key = process.env.SENSORBIO_API_KEY?.trim();
  if (!key) throw new Error("Set SENSORBIO_API_KEY to mint live links.");
  const base = process.env.SENSORBIO_BASE_URL?.trim() || "https://api.sensorbio.com";
  const users = [];
  for (let page = 1; page <= 20; page++) {
    const body = await get(base, key, `/v1/organizations/users?page=${page}&items_per_page=100`);
    for (const user of body.users ?? []) if (user?.id) users.push({ id: String(user.id), email: typeof user.email === "string" ? user.email : "" });
    if (page >= (body.pagination?.available_pages ?? 1)) break;
  }
  return users;
}

const existing = existsSync(tokensFile) ? JSON.parse(readFileSync(tokensFile, "utf8")) : [];
const byKey = new Map(existing.map((row) => [row.participantKey, row.token]));
const mint = (key) => {
  if (!byKey.has(key)) byKey.set(key, randomBytes(32).toString("hex"));
  return byKey.get(key);
};

mint("presenter");
const lines = ["who,link", `presenter series,${site}/p/${byKey.get("presenter")}`];
let people = 0;
if (live) {
  for (const user of await orgUsers()) {
    lines.push(`${user.email.replace(/,/g, " ")},${site}/p/${mint(user.id)}`);
    people += 1;
  }
}

mkdirSync(dataDir, { recursive: true });
writeFileSync(tokensFile, JSON.stringify([...byKey].map(([participantKey, token]) => ({ token, participantKey })), null, 2));
writeFileSync(linksFile, lines.join("\n") + "\n");
console.log(`Links: ${byKey.size} in data/tokens.json (${existing.length} kept, ${byKey.size - existing.length} new). ${live ? `${people} org users read.` : "No network."} Who gets which link: data/links.local.csv`);
