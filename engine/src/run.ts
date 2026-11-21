import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { dedupe, loadSeenIds, renderDigest } from "./digest.ts";
import { DeadlineReached, PoliteClient } from "./http.ts";
import { openAlexUrl, parseOpenAlex } from "./openalex.ts";
import { pubmedFetchUrl, pubmedSearchUrl, parsePubmedXml } from "./pubmed.ts";
import { OPENALEX_SEARCH, PUBMED_QUERIES, TRIAL_QUERIES } from "./queries.ts";
import { daysBefore } from "./text.ts";
import { parseTrials, trialsUrl } from "./trials.ts";
import { DEFAULT_LIMITS, type DigestItem, type FetchLike, type RunLimits, type SourceNote } from "./types.ts";

export interface RunInput {
  runDate: string;
  digestDir: string;
  sample: boolean;
  fetchImpl: FetchLike;
  limits?: Partial<RunLimits>;
  openAlexApiKey?: string;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  seen?: Set<string>;
}

export interface RunResult {
  markdown: string;
  items: DigestItem[];
  notes: SourceNote[];
  outputPath: string | null;
}

function searchIds(payload: { esearchresult?: { idlist?: string[] } }): string[] {
  return payload.esearchresult?.idlist ?? [];
}

export async function runDigest(input: RunInput): Promise<RunResult> {
  const limits = { ...DEFAULT_LIMITS, ...input.limits };
  const notes: SourceNote[] = [];
  const collected: DigestItem[] = [];
  const started = (input.now ?? Date.now)();
  const client = new PoliteClient(
    input.fetchImpl,
    limits.minIntervalMs,
    limits.deadlineMs,
    input.now ?? Date.now,
    input.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms))),
    started,
  );
  const trialsSince = daysBefore(input.runDate, limits.trialsLookbackDays);
  const openalexFrom = daysBefore(input.runDate, limits.pubmedReldateDays);

  try {
    const pmids: string[] = [];
    for (const term of PUBMED_QUERIES) {
      const raw = await client.getText(pubmedSearchUrl(term, limits.retmax, limits.pubmedReldateDays));
      for (const id of searchIds(JSON.parse(raw) as { esearchresult?: { idlist?: string[] } })) {
        if (!pmids.includes(id)) pmids.push(id);
      }
    }
    if (pmids.length) {
      const xml = await client.getText(pubmedFetchUrl(pmids.slice(0, limits.retmax * PUBMED_QUERIES.length)));
      collected.push(...parsePubmedXml(xml));
    } else {
      notes.push({ source: "PubMed", message: "No PubMed ids in this window." });
    }
  } catch (error) {
    notes.push({ source: "PubMed", message: error instanceof DeadlineReached ? "Stopped at the runtime deadline." : `Request failed: ${(error as Error).message}` });
  }

  try {
    for (const query of TRIAL_QUERIES) {
      const raw = await client.getText(trialsUrl(query.params, limits.retmax, trialsSince));
      collected.push(...parseTrials(JSON.parse(raw) as { studies?: [] }));
    }
  } catch (error) {
    notes.push({
      source: "ClinicalTrials.gov",
      message: error instanceof DeadlineReached ? "Stopped at the runtime deadline." : `Request failed: ${(error as Error).message}`,
    });
  }

  const apiKey = (input.openAlexApiKey ?? "").trim();
  if (!apiKey) {
    notes.push({ source: "OpenAlex", message: "Skipped. OPENALEX_API_KEY is not set." });
  } else {
    try {
      const raw = await client.getText(openAlexUrl(OPENALEX_SEARCH, openalexFrom, limits.retmax, apiKey));
      collected.push(...parseOpenAlex(JSON.parse(raw) as { results?: [] }));
    } catch (error) {
      notes.push({
        source: "OpenAlex",
        message: error instanceof DeadlineReached ? "Stopped at the runtime deadline." : `Request failed: ${(error as Error).message}`,
      });
    }
  }

  const filename = digestFilename(input.runDate, input.sample);
  const seen = input.seen ?? await loadSeenIds(input.digestDir, filename);
  const items = dedupe(collected, seen);
  const dropped = collected.length - items.length;
  if (dropped > 0) notes.push({ source: "run", message: `Dropped ${dropped} record(s) already present in an earlier digest.` });

  const markdown = renderDigest({
    runDate: input.runDate,
    sample: input.sample,
    items,
    notes,
    window: { pubmedDays: limits.pubmedReldateDays, trialsSince, openalexFrom },
  });
  return { markdown, items, notes, outputPath: null };
}

export function digestFilename(runDate: string, sample: boolean): string {
  return sample ? `SAMPLE-${runDate}.md` : `${runDate}.md`;
}

export async function writeDigest(result: RunResult, digestDir: string, filename: string): Promise<string> {
  await mkdir(digestDir, { recursive: true });
  const outputPath = path.join(digestDir, filename);
  await writeFile(outputPath, result.markdown, "utf8");
  return outputPath;
}
