# Heart disease literature engine

A bounded daily pass over public literature and trial records. It writes a markdown digest. It does not give medical advice, and it does not call a model to rewrite abstracts.

## What one run does

Three PubMed searches, through NCBI E-utilities, limited to the last 7 publication days and 5 ids each:

- lipoprotein(a) and cardiovascular disease
- atherosclerosis, with inflammation, colchicine, or ziltivekimab
- heart failure

Three ClinicalTrials.gov API v2 searches, limited to records whose LastUpdatePostDate is in the last 14 days and 5 records each:

- intervention names olpasiran, lepodisiran, muvalaplin, pelacarsen, and ziltivekimab. The phrase lipoprotein(a) is not sent here: the registry treats parentheses as grouping, so an unquoted lipoprotein(a) matches the word "a"
- atherosclerosis
- heart failure

OpenAlex is included only when `OPENALEX_API_KEY` is set. If the variable is missing or empty, the run says so in the digest and does not call OpenAlex. This repo does not create that key. OpenAlex has required a key for production use since 13 February 2026.

Requests are at least 400 ms apart. The NCBI tool name sent with each E-utilities call is `vitals-heart-engine`. There is no email address in the request. A run stops after 20 minutes, which is under the one-hour cap. Defaults are 5 records per query, so a normal run is a handful of requests, not an hour.

Each digest line is the first sentence of the abstract or the registry brief summary. The sentence is copied. Flags:

- PubMed publication type `Retracted Publication` or a retraction notice
- OpenAlex `is_retracted`
- ClinicalTrials.gov overall status `TERMINATED` or `SUSPENDED`

Ids already present in an earlier `research/digests/YYYY-MM-DD.md` are dropped. The file about to be written is not part of that history, so a second run on the same UTC date replaces the file with the full current window instead of deleting the first run's rows. Files whose names contain `SAMPLE` are examples and are not part of that history.

## Run it

From the repository root, with Node 22:

```bash
npm run test:engine
node --experimental-strip-types engine/src/cli.ts
```

The second command writes `research/digests/YYYY-MM-DD.md` using today's UTC date. Add `--sample` to write `research/digests/SAMPLE-YYYY-MM-DD.md` instead.

Set the key in the shell only if you already have one. Do not commit it.

```bash
OPENALEX_API_KEY=... node --experimental-strip-types engine/src/cli.ts
```

## Tests

`npm run test:engine` uses local fixtures. Those tests do not open a network connection.

## GitHub Actions

`.github/workflows/heart-literature-digest.yml` is committed with `workflow_dispatch` only. It does not run on a schedule. It will not run until someone starts it by hand, and a hand start still skips OpenAlex when the secret is absent.

To turn on the daily run after the key exists:

1. Create the OpenAlex key in an OpenAlex account you control. This repository does not do that step.
2. In the GitHub repo, add an Actions secret named `OPENALEX_API_KEY`. Do not put the key in a file.
3. Edit `.github/workflows/heart-literature-digest.yml` and add a schedule next to `workflow_dispatch`:

```yaml
on:
  workflow_dispatch:
  schedule:
    - cron: "0 12 * * *"
```

The workflow already passes `secrets.OPENALEX_API_KEY` into the process. Until that secret exists, leave the schedule off. The workflow writes the digest in the runner and uploads it as an artifact. It does not commit back to the repo and it does not deploy the site.
