---
description: "Task list for the beats behind the number"
---

# Tasks: The beats behind the number

**Input**: Design documents from `/specs/001-beats-behind-number/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/beat-view.md, quickstart.md

**Tests**: unit tests are included, because the constitution (principle VI) requires a unit test for new logic. No eval, threshold or fixture is edited.

**Organization**: grouped by user story. Story 1 alone is the thing a judge sees.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1, US2 or US3 from spec.md

## Phase 1: Setup

**Purpose**: confirm the starting point is green before anything changes.

- [ ] T001 Run `npm run evals` on the branch and note the scorecard, so any drop later is ours. No file changes.

---

## Phase 2: Foundational (blocks every story)

**Purpose**: the types, the arithmetic and the real data.

- [ ] T002 Write failing unit tests in `lib/beats.test.ts` for: variation of a run of gaps (RMSSD), picking a slice of 8 to 20 seconds with at least 8 beats, and rejecting a run with a break (data-model.md `RecordingStretch.seconds`, `RecordingStretch.beats`).
- [ ] T003 Write `lib/beats.ts`: the `RecordingStretch` and `NightPair` types from data-model.md, `stretchVariation` (data-model.md `RecordingStretch.stretchVariation`), slice picking, and the layout helper that turns beat offsets into x positions. Make T002 pass.
- [ ] T004 Write `scripts/prepare-beats.mjs`: takes the export zip path as its argument, reads the beat-to-beat file and the green pulse samples for the nights of December 1 and December 3, picks one 15 second slice per night from the candidates in research.md section 2, thins samples to about 25 per second and scales them 0 to 1 (data-model.md `RecordingStretch.hz`, `RecordingStretch.samples`), and writes `lib/beats-data.ts`. It must write no user id, no file path and no full device timestamp, only `night`, `label` and `clock` to the minute (data-model.md `RecordingStretch.night`, `RecordingStretch.label`, `RecordingStretch.clock`).
- [ ] T005 Run T004 once against the export outside the repository. Check that `git status` shows `lib/beats-data.ts` and nothing under `data/`, and that the file is under 20 KB.
- [ ] T006 Settle the open risk from research.md: compare the band's beat offsets with the peaks of the green samples in both stretches. Record the result in research.md as one of: on the peaks, constant lag of N ms, or not constant. Do not move any mark by hand.
- [ ] T007 Add a unit test in `lib/beats.test.ts` that the generated `lib/beats-data.ts` obeys the data model: both stretches 8 to 20 seconds, at least 8 beats each, every sample between 0 and 1, `stretchVariation` equal to the value recomputed from `beats`, a lower variation on the hard night than the normal night, and no string that looks like an id, an email or a path (data-model.md `NightPair.hard`, `NightPair.normal`, `NightPair.source`).

**Checkpoint**: real data is in the repository as one small file, and the arithmetic is tested.

---

## Phase 3: User Story 1 - See the real heartbeats behind the HRV number (Priority: P1) 🎯 MVP

**Goal**: tap the number, tap "See the beats" on the HRV row, see two real traces with beats marked and gaps in milliseconds.

**Independent Test**: quickstart.md step 3.

- [ ] T008 [US1] Write `components/beat-view.tsx`: a server component that takes a `NightPair` and draws, per stretch, the trace (reusing `tracePath` from `lib/waveform.ts`), a mark per beat, the gap per beat, the label, and "Variation in this stretch: N ms". Hard night first. Use every marker in contracts/beat-view.md. Marks follow the outcome of T006: on the trace if aligned or constant lag, otherwise a row of gaps under the trace.
- [ ] T009 [US1] Add the caption (`[data-beats-caption]`) and the source line (`[data-beats-source]`, from `NightPair.source`) to `components/beat-view.tsx`. Caption wording: a recording from the band, shown to explain the number, not a measure of disease. Check the wording against `evals/diagnostic-blocklist.txt` and the pattern list in `evals/suites/demo-e2e.ts` by reading them, without editing either.
- [ ] T010 [US1] Attach the `NightPair` from `lib/beats-data.ts` to the demo profile in `lib/profile.ts` as an optional field. Scoring code must not read it (spec FR-010).
- [ ] T011 [US1] In `components/how-made.tsx`, inside the HRV row, render a native `<details>` with summary "See the beats" (`[data-beats-open]`) containing the beat view, only when the profile has a `NightPair`. Leave the row's own HRV value and label unchanged (spec FR-007).
- [ ] T012 [US1] Style for a phone in `app/globals.css` or component classes: readable at 390 px wide, traces stacked, tap target at least 44 px, colors from existing tokens on the dark sheet. Respect reduced motion (no animation is needed).
- [ ] T013 [US1] Run the app locally, open `/demo`, and take phone-size and desktop screenshots of the open beat view. Check each acceptance scenario of story 1 by eye.

**Checkpoint**: story 1 works on its own and can be shown.

---

## Phase 4: User Story 2 - Honest fallback when there is no recording (Priority: P2)

**Goal**: nobody sees a trace that is not theirs or not real.

**Independent Test**: quickstart.md step 4.

- [ ] T014 [US2] Add a unit test (in `lib/beats.test.ts` or beside the profile tests) that a live participant profile carries no `NightPair`, and that only the fixture profile does.
- [ ] T015 [US2] Search the repository for any path that could show the synthetic pulse from `lib/waveform.ts` inside the sheet, and confirm there is none. The synthetic pulse stays on the landing page only, where it is decoration.
- [ ] T016 [US2] Open a participant-style page locally (a non-demo token from the local fixture) and confirm no `[data-beats-open]` and no `[data-beats]` in the page.

**Checkpoint**: stories 1 and 2 both hold.

---

## Phase 5: User Story 3 - The event page and the pitch say what is used (Priority: P3)

**Goal**: every public statement about raw data matches the app.

**Independent Test**: read the hackathon page and the pitch notes against the running app.

- [ ] T017 [P] [US3] Edit `app/hackathon/page.tsx`: "What it reads" adds the raw recording for one band (beat-to-beat intervals and pulse waveform, with the real beat count from `NightPair.source`). "What it does not use yet" keeps the SDK live stream and says raw recordings from other bands are not used.
- [ ] T018 [P] [US3] Edit `docs/context/slides-outline.md`: one sentence for section 3 (under 10 seconds, replacing rather than adding words so the script stays near 420), the new answer to "Did you use the SDK?", and a "Before you say it" line that the beat view must have been opened on the phone first. Follow `STYLE.md` and the `humanize` skill, facts fixed.
- [ ] T019 [P] [US3] Edit `docs/context/winning-plan.md`, `docs/context/score-plan.md` and `docs/product-spec.md` section 13 so they describe the beat view as built.

---

## Phase 6: Polish and the gate

- [ ] T020 Run `npx vitest run` and `npm run lint`. Fix anything this change caused.
- [ ] T021 Run `npm run evals`. Every blocking row must pass and none may drop against T001. Commit with `evals/scorecard.json`. Never commit `evals/screens/`.
- [ ] T022 Offline check from quickstart.md step 5.
- [ ] T023 Stop and show Adam the screenshots and the diff summary. Merging to `main`, pushing and the production deploy each need his go.
- [ ] T024 After the deploy, Adam opens the live site on a real phone (quickstart.md step 7). Until this is done the beat view stays out of the pitch.

---

## Dependencies

- T001 first.
- T002 then T003. T004 needs T003. T005 needs T004. T006 and T007 need T005.
- Story 1 (T008 to T013) needs phase 2. T008 needs T006. T011 needs T008, T009, T010.
- Story 2 (T014 to T016) needs T010 and T011.
- Story 3 (T017 to T019) needs T013, because the wording must match what is on screen. The three tasks touch different files and can run in parallel.
- T020 to T022 need everything above. T023 needs T021. T024 needs the deploy.

## Parallel example

After T013: T017, T018 and T019 together.

## Implementation strategy

1. Phase 2, then story 1. Stop and look at it on a phone-size screen.
2. Story 2 is small and protects the honest-zero rule, so it ships with story 1.
3. Story 3 last, only once story 1 is real.

Cut line (plan.md, Risks): if T013 is not done by Sunday, December 6, 9:00 AM Central Time, stop. The app ships as it is today and the wording keeps saying the raw recording is not used.
