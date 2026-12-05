// Suite e. Scans the repo and the built client bundle, then checks room k-anonymity.

import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RoomBoard } from "../../components/room-board";
import type { RoomBand } from "../../lib/fixtures";
import { roomView } from "../../lib/room";
import { check, percentRow, type Check, type Row } from "../types";

const BINARY = /\.(png|jpe?g|gif|ico|webp|woff2?|ttf|zip|pdf|map)$/i;
const SOURCE_DIRS = ["app", "components", "lib", "public", "scripts", "evals/fixtures"];
const BUNDLE_DIR = ".next/static";

// Key prefix followed by a letter or digit, or the header scheme followed by a real-looking token.
const KEY_PATTERNS = [/sb[as]k_[A-Za-z0-9]/, /APIKey\s+[A-Za-z0-9_-]{16,}/];
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/;
const PHONE = /\(\d{3}\)\s?\d{3}-\d{4}|\b\d{3}-\d{3}-\d{4}\b|\+1\d{10}\b/;
const UUID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b/i;
const PERSON_FIELD = /"(email|e_mail|first_?name|last_?name|full_?name|firstName|lastName|fullName)"\s*:|"name"\s*:\s*"[A-Z][a-z]+ [A-Z][a-z]+"/;

type Hit = { file: string; line: number };

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const norm = (file: string) => file.split(path.sep).join("/");

function scan(files: string[], patterns: RegExp[]): Hit[] {
  const hits: Hit[] = [];
  for (const file of files) {
    if (BINARY.test(file) || !existsSync(file)) continue;
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((text, i) => {
      if (patterns.some((p) => p.test(text))) hits.push({ file: norm(file), line: i + 1 });
    });
  }
  return hits;
}

/** The one allowed key hit: the fake key inside the test that asserts the client does not echo it. */
function allowedKeyHit(hit: Hit): boolean {
  if (hit.file !== "tests/unit/test_sensorbio.py") return false;
  const lines = readFileSync(hit.file, "utf8").split("\n");
  const start = lines.findIndex((l) => l.startsWith("def test_error_does_not_echo_the_key"));
  if (start < 0) return false;
  const next = lines.findIndex((l, i) => i > start && /^(def|class) /.test(l));
  return hit.line - 1 > start && (next < 0 || hit.line - 1 < next);
}

const show = (hits: Hit[]) => hits.slice(0, 5).map((h) => `${h.file}:${h.line}`).join(", ");
const clean = (hits: Hit[]) => hits.length === 0 || show(hits);

export function privacySuite(): Row {
  const checks: Check[] = [];
  const repo = execSync("git ls-files --cached --others --exclude-standard", { encoding: "utf8" }).split("\n").filter(Boolean);
  const source = SOURCE_DIRS.flatMap(walk);
  const bundle = walk(BUNDLE_DIR);

  checks.push(check("client bundle is built", () => bundle.length > 0 || "run next build first"));
  checks.push(check("no key material in the repo", () => clean(scan(repo, KEY_PATTERNS).filter((h) => !allowedKeyHit(h)))));
  checks.push(check("no key material in the bundle", () => clean(scan(bundle, KEY_PATTERNS))));
  checks.push(check("no email addresses in app source or fixtures", () => clean(scan(source, [EMAIL]))));
  checks.push(check("no email addresses in the bundle", () => clean(scan(bundle, [EMAIL]))));
  checks.push(check("no phone numbers in source or bundle", () => clean(scan([...source, ...bundle], [PHONE]))));
  checks.push(check("no UUID user ids in source or bundle", () => clean(scan([...source, ...bundle], [UUID]))));
  checks.push(check("no name or email fields on a person", () => clean(scan([...source, ...bundle], [PERSON_FIELD]))));
  checks.push(check("no vendor address or repo URL in the bundle", () => clean(scan(bundle, [/support@sensorbio\.com/, /github\.com\/adamtpang\//]))));

  const rooms = JSON.parse(readFileSync("evals/fixtures/room/rooms.json", "utf8")) as { small: RoomBand[]; full: RoomBand[] };
  const html = (bands: RoomBand[]) => renderToStaticMarkup(createElement(RoomBoard, { view: roomView(bands) }));
  const full = html(rooms.full);
  const small = html(rooms.small);
  checks.push(check("a lever tally of 4 is not in the document", () => !full.includes('data-tally="steps"') && !full.includes("4 of 10") && !full.includes("Steps")));
  checks.push(check("a lever tally of 5 is shown", () => full.includes('data-tally="hrv"') && full.includes("5 of 10")));
  checks.push(check("a lever tally of 1 is not in the document", () => !full.includes('data-tally="rhr"')));
  checks.push(check("fewer than 5 bands renders no rows", () => !small.includes("data-band-row") && !small.includes("data-tally") && !/Band \d/.test(small)));
  checks.push(check("fewer than 5 bands says there are not enough", () => /not enough bands/i.test(small)));
  checks.push(
    check("every shown row is labeled Band N", () => {
      const view = roomView(rooms.full, { heartStrain: 72, topLever: "hrv" });
      return view.rows.length === 11 && view.rows.every((r) => /^Band \d+$/.test(r.label)) && (full.match(/data-band-row/g) ?? []).length === 10;
    }),
  );

  return percentRow("privacy", checks);
}
