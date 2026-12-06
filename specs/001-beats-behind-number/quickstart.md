# Quickstart: checking the beat view works

See [contracts/beat-view.md](contracts/beat-view.md) for the markers and [data-model.md](data-model.md)
for the data.

## Before you start

- The raw export is on this computer, outside the repository. It is only needed to regenerate the
  data file, not to run the app.
- `npm install` has been run.

## 1. Regenerate the data file (only if the stretches change)

```text
npx tsx scripts/prepare-beats.ts <path to the raw export zip>
```

Expected: it prints the two chosen stretches (night, clock time, beats, variation) and rewrites
`lib/beats-data.ts`. `git diff --stat` shows that one file and nothing under `data/`.

## 2. Unit tests

```text
npx vitest run lib/beats.test.ts
```

Expected: all pass.

## 3. See it

Start the app, open `/demo`, tap the number, then tap "See the beats" on the HRV row.

Expected:

- Two traces, hard night first, each labeled with its night.
- A mark on every heartbeat and a gap in milliseconds for each.
- "Variation in this stretch" under each trace, lower on the hard night.
- The caption is visible.
- The HRV value on the row itself has not changed.

## 4. Fallback

Open a participant link. Expected: the sheet looks as it did before and there is no "See the beats".

## 5. Offline

Open `/demo` once, turn the network off, reload, open the beat view. Expected: it still opens.

## 6. The gate

```text
npm run evals
```

Expected: every blocking row passes, the same as before the change.

## 7. On a real phone

Open the live site on a phone after the deploy. Expected: marks and both variation numbers are
readable at arm's length. This step is Adam's, and the feature stays out of the pitch until it is done.
