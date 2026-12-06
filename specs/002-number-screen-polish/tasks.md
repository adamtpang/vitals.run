---
description: "Task list for the touchable what-if and Number screen polish"
---

# Tasks: A what-if you can touch, and a cleaner Number screen

**Input**: Design documents from `/specs/002-number-screen-polish/`

**Tests**: unit tests for new logic (constitution VI). No eval, threshold or fixture is edited.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Foundational

- [x] T001 Add `strainWord(score)` to `lib/score.ts` (data-model.md `StateWord`) with tests in `lib/score.test.ts`: the demo night is "Strained", a calm night is "Steady", a middle night is "Raised".
- [x] T002 Add `whatIfTable(score)` to `lib/forecast.ts` (data-model.md `WhatIfTable.real`, `WhatIfTable.signals`, `WhatIfTable.results`) with tests in `lib/forecast.test.ts`: the empty key equals the real strain, each single key equals that lever's text forecast, no value is above the real strain, and the demo night gives 72, 32, 53, 58.

## Phase 2: User Story 1 - Tap a lever and watch the number move (P1) 🎯 MVP

- [x] T003 [US1] Write `components/what-if.tsx` (client): a provider holding the selection (data-model.md `WhatIfSelection.on`), the ring area with `[data-whatif]`, `[data-whatif-value]` and `[data-whatif-line]`, the counting animation with a reduced-motion path, and the `[data-whatif-switch]` button with `role="switch"`.
- [x] T004 [US1] Add an optional `onOpen` to `components/how-drawer.tsx` and use it to turn the switches off when the sheet opens.
- [x] T005 [US1] Add `display`, `imagined` and `word` props to `components/strain-ring.tsx`, keeping the landing page's use unchanged.
- [x] T006 [US1] Wire it into `components/score-home.tsx`: provider around the screen, the new ring area in place of the old ring, one switch in the first lever and one in each next lever that has a forecast. Leave the `h1` sentence, the lever markers and the text forecasts as they are.
- [x] T007 [US1] Styles in `app/globals.css`: the arc moves with a transition, the switch track and thumb, the imagined look. Reduced motion turns the transitions off.
- [x] T008 [US1] Run `npm run evals`. Take phone and desktop screenshots with a switch off, one on, and two on.

## Phase 3: User Story 2 - The number owns the top of the screen (P2)

- [x] T009 [US2] Larger ring and digits in `components/strain-ring.tsx` and `components/score-home.tsx`, with the state word under the number. Check at 390 by 844 that the first lever card still starts on the first screen.

## Phase 4: User Story 3 - Less under the fold (P3)

- [x] T010 [US3] In `components/score-home.tsx`, move the coach button directly under the levers and group the streak line, the short-baseline note and the alerts button in one `[data-notes]` block after it, wording unchanged.

## Phase 5: Wording and the gate

- [x] T011 [P] Edit `docs/context/slides-outline.md`: the forecast line in section 3 becomes a tap on the switch. Edit `docs/context/winning-plan.md` and `docs/context/score-plan.md` to match.
- [x] T012 Run `npx vitest run`, `npm run lint` and `npm run evals`. Every blocking row passes and none drops. Commit with `evals/scorecard.json`.
- [ ] T013 Stop and show Adam the screenshots. Merge, push and deploy each need his go.
- [ ] T014 After the deploy, Adam tries the switch on a real phone on the live site.

## Dependencies

T001 and T002 first. T003 to T007 need them. T009 needs T005. T010 is independent of T009. T011 after T008. T012 after everything.

## Cut line

Story 1 on a phone-size screenshot by Sunday, December 6, 9:00 AM Central Time. Stories 2 and 3 are dropped if they are not done by then.
