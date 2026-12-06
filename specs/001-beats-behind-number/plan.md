# Implementation Plan: The beats behind the number

**Branch**: `001-beats-behind-number` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-beats-behind-number/spec.md`

## Summary

On the sheet that explains Heart Strain, the HRV row gets a "See the beats" control. It opens two
short real pulse traces from the builder's band, the hard night (December 3) and a normal night
(December 1), each with every heartbeat marked and the gap between beats in milliseconds.

Approach: a one-off script, run by hand, reads the raw export that sits outside the repository and
writes one small data file with two 15 second stretches. The app draws them as plain SVG on the
server. No raw file enters the repository, nothing is read at run time, and no new dependency is
added.

The manual version was done first (constitution VII). See [research.md](research.md): both nights
have clean stretches where the pulse trace and the band's own beat-to-beat values overlap.

## Technical Context

**Language/Version**: TypeScript 5, Node 24, React 19

**Primary Dependencies**: Next.js 16 App Router with `cacheComponents`, Tailwind v4. No new packages.

**Storage**: none. One committed data file, `lib/beats-data.ts`, about 10 KB.

**Testing**: vitest unit tests for the new library code. `npm run evals` as the gate (existing suites, unedited).

**Target Platform**: phone browsers first, installed PWA, offline from the saved copy.

**Project Type**: web application (single Next.js project).

**Performance Goals**: the beat view opens with no network request and no client JavaScript of its own.

**Constraints**: no diagnostic wording; no synthetic trace shown as real; raw export never committed; evals, thresholds and fixtures not edited; one production deploy, by hand, with Adam's go.

**Scale/Scope**: one band, two nights, two stretches, one sheet, one page of wording.

## Constitution Check

*GATE: checked before research and again after design. Both passes: no violations.*

| Principle | Check | Result |
| --- | --- | --- |
| I. Judging criteria | Raises "SDK and biometric data" (25) and Creativity (35). Answers "Is it something new?" Seen in one tap on the HRV row, one pitch sentence, one Q&A answer. | Pass |
| II. Honest zero | Only real samples and the band's own beat gaps are shown. A number from the stretch is labeled as for this stretch. The whole-night HRV on the sheet is not replaced. | Pass |
| III. Wellness only | Caption always visible. No blood pressure, stiffness or disease wording. The existing blocklist check stays the gate. | Pass |
| IV. Privacy and secrets | Builder's own band, with his agreement. The data file has no user id, no name and no file path. The export stays outside the repository. | Pass |
| V. Read-only on Sensor Bio | No call to Sensor Bio at all. The export was already downloaded. | Pass |
| VI. Evals are the gate | New unit tests. No eval, threshold or fixture edited. `evals/scorecard.json` committed with the change. | Pass |
| VII. Smallest thing by the deadline | One sheet, no new screen, no new package. Manual pass done first. Cut line: if not on a real phone by Sunday noon, it stays out of the pitch. | Pass |

## Project Structure

### Documentation (this feature)

```text
specs/001-beats-behind-number/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── beat-view.md
├── checklists/
│   └── requirements.md
└── tasks.md            (written by the tasks step, not this one)
```

### Source Code (repository root)

```text
scripts/
└── prepare-beats.mjs        new. One-off, run by hand. Reads the export path given as an argument.
lib/
├── beats.ts                 new. Types and small pure helpers (variation of a run of gaps, layout).
├── beats.test.ts            new. Unit tests.
├── beats-data.ts            new. Generated: two stretches. Committed.
└── waveform.ts              existing. `tracePath` is reused. The synthetic pulse stays for the landing page only.
components/
├── beat-view.tsx            new. Server component, plain SVG, inside a native <details>.
└── how-made.tsx             edited. HRV row shows the control when the profile has beats.
app/hackathon/page.tsx       edited. "What it reads" and "What it does not use yet" wording.
docs/context/
├── slides-outline.md        edited. One pitch sentence and the SDK answer in Q&A.
├── winning-plan.md          edited.
└── score-plan.md            edited once it is live.
```

**Structure Decision**: single Next.js project, same layout as the rest of the app. The beat view is a
server component with no client state, so it needs no hydration and is saved by the service worker
with the page it sits on.

## Build order

1. `lib/beats.ts` and its tests (types, variation of a run of gaps, picking a 15 second slice).
2. `scripts/prepare-beats.mjs`, run once against the export, writing `lib/beats-data.ts`. Check by
   eye that the band's beat times line up with the peaks of the trace (see research, open risk).
3. `components/beat-view.tsx`, then the control in `components/how-made.tsx`, demo profile only.
4. Fallback check: a participant link shows no control and no trace.
5. Wording: hackathon page, pitch notes, Q&A answer.
6. `npm run evals`, phone-size screenshots, then stop for Adam before any merge or deploy.

## Risks

- **Beat marks may not sit on the peaks.** The band's beat timestamps could lag the optical peak by a
  fixed amount. If the shift is constant, the marks are drawn with that shift and the caption says the
  marks are the band's own beat times. If it is not constant, the marks are dropped and the gaps are
  shown as a row under the trace. No mark is ever moved by hand.
- **Stretch value differs from the nightly HRV.** Expected: the stretch is seconds, the nightly value
  is the platform's own. The two carry different labels and sit in different places.
- **Time.** If step 3 is not done by Sunday 9:00 AM Central Time, stop and ship steps 5 wording only
  as "not used yet", unchanged from today.

## Complexity Tracking

No violations to justify.
