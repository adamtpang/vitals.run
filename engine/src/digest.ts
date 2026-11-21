import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import type { DigestItem, SourceNote } from "./types.ts";

const ID_PATTERN = /\b(pmid:\d+|nct:NCT\d+|doi:\S+|openalex:W\d+)\b/gi;

export function isSampleDigest(filename: string, markdown: string): boolean {
  if (/sample/i.test(filename)) return true;
  return /^sample:\s*true\s*$/im.test(markdown.split("\n").slice(0, 30).join("\n"));
}

export function idsInMarkdown(markdown: string): string[] {
  const found = markdown.match(ID_PATTERN) ?? [];
  return found.map((id) => id.toLowerCase().replace(/^doi:/i, "doi:"));
}

export async function loadSeenIds(digestDir: string, excludeFilename?: string): Promise<Set<string>> {
  const seen = new Set<string>();
  let names: string[] = [];
  try {
    names = await readdir(digestDir);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return seen;
    throw error;
  }
  for (const name of names) {
    if (!/^\d{4}-\d{2}-\d{2}\.md$/.test(name)) continue;
    if (excludeFilename && name === excludeFilename) continue;
    const markdown = await readFile(path.join(digestDir, name), "utf8");
    if (isSampleDigest(name, markdown)) continue;
    for (const id of idsInMarkdown(markdown)) seen.add(id);
  }
  return seen;
}

export function dedupe(items: DigestItem[], seen: Set<string>): DigestItem[] {
  const kept: DigestItem[] = [];
  const local = new Set(seen);
  for (const item of items) {
    const keys = item.ids.map((id) => id.toLowerCase());
    if (keys.some((id) => local.has(id))) continue;
    kept.push(item);
    for (const id of keys) local.add(id);
  }
  return kept;
}

export function renderDigest(input: {
  runDate: string;
  sample: boolean;
  items: DigestItem[];
  notes: SourceNote[];
  window: { pubmedDays: number; trialsSince: string; openalexFrom: string };
}): string {
  const lines: string[] = [];
  lines.push(input.sample ? "# Heart disease literature digest (SAMPLE)" : "# Heart disease literature digest");
  lines.push("");
  if (input.sample) {
    lines.push("SAMPLE. This file is one real network run, kept as an example. It is not a scheduled daily digest, and later runs do not treat its ids as already seen.");
    lines.push("");
  }
  lines.push(`- Run date: ${input.runDate}`);
  lines.push(`- PubMed window: publication dates in the last ${input.window.pubmedDays} days, as NCBI defines reldate.`);
  lines.push(`- ClinicalTrials.gov window: LastUpdatePostDate on or after ${input.window.trialsSince}.`);
  lines.push(`- OpenAlex window: publication date on or after ${input.window.openalexFrom}, and only when OPENALEX_API_KEY is set.`);
  lines.push("- Summaries are the first sentence of the abstract or registry text. Nothing is added.");
  lines.push("");
  if (input.notes.length) {
    lines.push("## Run notes");
    lines.push("");
    for (const note of input.notes) lines.push(`- ${note.source}: ${note.message}`);
    lines.push("");
  }
  if (!input.items.length) {
    lines.push("No new records in this window.");
    lines.push("");
    return lines.join("\n");
  }
  lines.push(`## Records (${input.items.length})`);
  lines.push("");
  for (const item of input.items) {
    lines.push(`### ${item.title}`);
    lines.push("");
    lines.push(`- Source: ${item.source}`);
    lines.push(`- Date: ${item.date || "not stated in the record"}`);
    lines.push(`- Link: ${item.link}`);
    if (item.flags.length) lines.push(`- Flags: ${item.flags.join("; ")}`);
    lines.push(`- Summary: ${item.summary}`);
    lines.push("");
    lines.push(`<!-- ${item.ids.join(" ")} -->`);
    lines.push("");
  }
  return lines.join("\n");
}
