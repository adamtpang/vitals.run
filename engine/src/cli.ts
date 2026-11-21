import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { digestFilename, runDigest, writeDigest } from "./run.ts";
import { utcDate } from "./text.ts";

const DIGEST_DIR = "research/digests";

export async function main(): Promise<void> {
  const sample = process.argv.includes("--sample");
  const runDate = utcDate();
  const result = await runDigest({
    runDate,
    digestDir: DIGEST_DIR,
    sample,
    fetchImpl: (url, init) => fetch(url, init),
    openAlexApiKey: process.env.OPENALEX_API_KEY,
  });
  const outputPath = await writeDigest(result, DIGEST_DIR, digestFilename(runDate, sample));
  console.log(`Wrote ${outputPath} (${result.items.length} records)`);
  for (const note of result.notes) console.log(`${note.source}: ${note.message}`);
}

function invokedDirectly(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return import.meta.url === pathToFileURL(realpathSync(entry)).href;
}

if (invokedDirectly()) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exitCode = 1;
  });
}
