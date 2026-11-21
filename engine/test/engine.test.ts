import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { dedupe, isSampleDigest, loadSeenIds, renderDigest } from "../src/digest.ts";
import { DeadlineReached, PoliteClient } from "../src/http.ts";
import { abstractFromInverted, parseOpenAlex } from "../src/openalex.ts";
import { parsePubmedXml } from "../src/pubmed.ts";
import { PUBMED_QUERIES, TRIAL_QUERIES } from "../src/queries.ts";
import { runDigest } from "../src/run.ts";
import { firstSentence } from "../src/text.ts";
import { parseTrials } from "../src/trials.ts";
import type { FetchLike } from "../src/types.ts";

const fixtureDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");

test("first sentence is copied from the source and adds no words", () => {
  const source = "Events were unchanged in the treated group. A second sentence stays out.";
  const sentence = firstSentence(source);
  assert.equal(sentence, "Events were unchanged in the treated group.");
  assert.equal(source.includes(sentence), true);
  const abbreviated = "Data come from large, diverse U.S. cohorts. The next sentence is separate.";
  const full = firstSentence(abbreviated);
  assert.equal(full, "Data come from large, diverse U.S. cohorts.");
  assert.equal(abbreviated.includes(full), true);
});

test("PubMed parser keeps the abstract sentence and flags retractions", async () => {
  const xml = await readFile(path.join(fixtureDir, "pubmed.xml"), "utf8");
  const items = parsePubmedXml(xml);
  assert.equal(items.length, 3);
  assert.equal(items[0].link, "https://doi.org/10.1000/example.111");
  assert.equal(items[0].date, "2026-11-18");
  assert.equal(items[0].summary, "Events were unchanged in the treated group.");
  assert.deepEqual(items[0].flags, []);
  assert.deepEqual(items[1].flags, ["Retracted publication"]);
  assert.equal(items[1].summary, "This record was withdrawn by the journal.");
  assert.deepEqual(items[2].flags, ["Retraction notice"]);
  assert.equal(items[2].link, "https://pubmed.ncbi.nlm.nih.gov/333/");
});

test("trial parser flags terminated and suspended records only", async () => {
  const payload = JSON.parse(await readFile(path.join(fixtureDir, "trials.json"), "utf8"));
  const items = parseTrials(payload);
  assert.equal(items[0].flags.length, 0);
  assert.equal(items[0].summary, "This study enrolls adults with heart failure.");
  assert.deepEqual(items[1].flags, ["Terminated"]);
  assert.deepEqual(items[2].flags, ["Suspended"]);
  assert.equal(items[2].link, "https://clinicaltrials.gov/study/NCT00000003");
});

test("OpenAlex abstract is rebuilt from the inverted index and retractions are flagged", async () => {
  assert.equal(abstractFromInverted({ were: [2], Levels: [1], "Lipoprotein(a)": [0] }), "Lipoprotein(a) Levels were");
  const payload = JSON.parse(await readFile(path.join(fixtureDir, "openalex.json"), "utf8"));
  const items = parseOpenAlex(payload);
  assert.equal(items[0].summary, "Lipoprotein(a) levels were described.");
  assert.equal(items[0].link, "https://doi.org/10.1000/openalex.100");
  assert.deepEqual(items[1].flags, ["Retracted"]);
  assert.equal(items[1].link, "https://openalex.org/W200");
});

test("dedupe skips ids already in a real digest and ignores sample files", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "digest-"));
  await writeFile(
    path.join(dir, "2026-11-20.md"),
    "### Already seen\n\n- Link: https://doi.org/10.1000/example.111\n\n<!-- pmid:111 doi:10.1000/example.111 -->\n",
  );
  await writeFile(
    path.join(dir, "SAMPLE-2026-11-19.md"),
    "SAMPLE\n\n<!-- pmid:999 -->\n",
  );
  assert.equal(isSampleDigest("SAMPLE-2026-11-19.md", ""), true);
  await writeFile(
    path.join(dir, "2026-11-21.md"),
    "### Same day\n\n<!-- pmid:333 -->\n",
  );
  const seen = await loadSeenIds(dir);
  assert.equal(seen.has("pmid:111"), true);
  assert.equal(seen.has("pmid:333"), true);
  assert.equal(seen.has("pmid:999"), false);
  const rerun = await loadSeenIds(dir, "2026-11-21.md");
  assert.equal(rerun.has("pmid:111"), true);
  assert.equal(rerun.has("pmid:333"), false);
  const items = parsePubmedXml(await readFile(path.join(fixtureDir, "pubmed.xml"), "utf8"));
  const kept = dedupe(items, seen);
  assert.deepEqual(kept.map((item) => item.ids[0]), ["pmid:222"]);
  const keptOnRerun = dedupe(items, rerun);
  assert.deepEqual(keptOnRerun.map((item) => item.ids[0]), ["pmid:222", "pmid:333"]);
});

test("rendered digest carries title, source, date, link, and summary", () => {
  const markdown = renderDigest({
    runDate: "2026-11-21",
    sample: true,
    items: [
      {
        ids: ["pmid:111"],
        title: "Example atherosclerosis paper.",
        source: "PubMed",
        date: "2026-11-18",
        link: "https://doi.org/10.1000/example.111",
        summary: "Events were unchanged in the treated group.",
        flags: [],
      },
    ],
    notes: [{ source: "OpenAlex", message: "Skipped. OPENALEX_API_KEY is not set." }],
    window: { pubmedDays: 7, trialsSince: "2026-11-07", openalexFrom: "2026-11-14" },
  });
  assert.match(markdown, /SAMPLE/);
  assert.match(markdown, /Example atherosclerosis paper\./);
  assert.match(markdown, /Source: PubMed/);
  assert.match(markdown, /Date: 2026-11-18/);
  assert.match(markdown, /Link: https:\/\/doi\.org\/10\.1000\/example\.111/);
  assert.match(markdown, /Summary: Events were unchanged in the treated group\./);
  assert.equal(markdown.includes("OPENALEX_API_KEY is not set"), true);
});

test("queries cover Lp(a), atherosclerosis, heart failure, and cardiovascular", () => {
  const blob = [...PUBMED_QUERIES, ...TRIAL_QUERIES.flatMap((query) => Object.values(query.params))].join(" ").toLowerCase();
  assert.match(blob, /lipoprotein\(a\)/);
  assert.match(blob, /atherosclerosis/);
  assert.match(blob, /heart failure/);
  assert.match(blob, /cardiovascular/);
  const agentQuery = TRIAL_QUERIES[0]?.params["query.intr"] ?? "";
  assert.match(agentQuery, /olpasiran/);
  assert.match(agentQuery, /lepodisiran/);
  assert.match(agentQuery, /muvalaplin/);
  assert.match(agentQuery, /pelacarsen/);
  assert.match(agentQuery, /ziltivekimab/);
  assert.equal(agentQuery.includes("("), false);
});

test("a full run uses fixtures, skips OpenAlex without a key, and does not call the network", async () => {
  const pubmedXml = await readFile(path.join(fixtureDir, "pubmed.xml"), "utf8");
  const trials = await readFile(path.join(fixtureDir, "trials.json"), "utf8");
  const calls: string[] = [];
  const fetchImpl: FetchLike = async (url) => {
    calls.push(url);
    if (url.startsWith("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi")) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ esearchresult: { idlist: ["111"] } }) };
    }
    if (url.startsWith("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi")) {
      return { ok: true, status: 200, text: async () => pubmedXml };
    }
    if (url.startsWith("https://clinicaltrials.gov/api/v2/studies")) {
      return { ok: true, status: 200, text: async () => trials };
    }
    if (url.startsWith("https://api.openalex.org/")) {
      throw new Error("OpenAlex should not be called without a key");
    }
    throw new Error(`unexpected url ${url}`);
  };
  const result = await runDigest({
    runDate: "2026-11-21",
    digestDir: path.join(fixtureDir, "missing-digests"),
    sample: false,
    fetchImpl,
    openAlexApiKey: "",
    limits: { minIntervalMs: 0, deadlineMs: 60_000, retmax: 5 },
    seen: new Set(),
  });
  assert.equal(calls.some((url) => url.includes("openalex.org")), false);
  assert.equal(result.markdown.includes("OPENALEX_API_KEY is not set"), true);
  assert.equal(result.items.some((item) => item.flags.includes("Terminated")), true);
  assert.equal(result.items.some((item) => item.flags.includes("Retracted publication")), true);
  assert.equal(result.markdown.includes("api_key="), false);
});

test("the client stops at the deadline instead of issuing another request", async () => {
  let ticks = 0;
  const now = () => ticks;
  const calls: string[] = [];
  const client = new PoliteClient(
    async (url) => {
      calls.push(url);
      return { ok: true, status: 200, text: async () => "ok" };
    },
    100,
    50,
    now,
    async (ms) => {
      ticks += ms;
    },
    0,
  );
  assert.equal(await client.getText("https://example.test/first"), "ok");
  await assert.rejects(() => client.getText("https://example.test/second"), DeadlineReached);
  assert.deepEqual(calls, ["https://example.test/first"]);
});
