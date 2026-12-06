# Implementation Plan: A what-if you can touch, and a cleaner Number screen

**Branch**: `002-number-screen-polish` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-number-screen-polish/spec.md`

## Summary

Each lever on the Number screen gets an "At my normal" switch. Turning one on makes the big ring count
from the real Heart Strain to the value with that signal at the person's normal (72 to 32 on the demo
night). The ring gets larger and carries a one-word state. The lower half of the screen is reordered.

Approach: the server works out the result for every combination of switches (at most 16) with the
arithmetic that already exists and is tested, and hands the small table to one new client component.
The client only looks values up and animates. The exact headline sentence the checks read is left
untouched and always shows the real number.

## Technical Context

**Language/Version**: TypeScript 5, React 19

**Primary Dependencies**: Next.js 16 App Router with `cacheComponents`, Tailwind v4. No new packages.

**Storage**: none. Switch state lives in memory on the screen.

**Testing**: vitest for the new pure functions. `npm run evals` as the gate, unedited.

**Target Platform**: phone browsers first, installed PWA, offline from the saved copy.

**Project Type**: web application (single Next.js project).

**Performance Goals**: number change visible within 100 ms of the tap, animation at most 600 ms, no drop in the performance or accessibility rows.

**Constraints**: the sentence "Heart Strain 72, higher than N% of other bands." and the three `[data-lever]` items with "Change this first" and "Try tonight" are read by blocking checks and must stay. No diagnostic wording. Words approved by Adam on 2026-12-05: Strained, Raised, Steady.

**Scale/Scope**: one screen, one new client component, three small edits to existing components.

## Constitution Check

*GATE: checked before research and again after design. Both passes: no violations.*

| Principle | Check | Result |
| --- | --- | --- |
| I. Judging criteria | Raises Polish (20) and Creativity (35). Answers "Does it solve a real user problem?" Seen in the first 15 seconds of the demo. | Pass |
| II. Honest zero | The imagined number uses the tested arithmetic, is labeled "arithmetic, not a promise", looks different from the real one, and the real number stays in the headline at all times. | Pass |
| III. Wellness only | Three state words, none medical. No promise of an outcome. Existing wording check stays the gate. | Pass |
| IV. Privacy and secrets | No new data leaves the device. Nothing is stored. | Pass |
| V. Read-only on Sensor Bio | No call to Sensor Bio is added. | Pass |
| VI. Evals are the gate | New unit tests. No eval, threshold or fixture edited. | Pass |
| VII. Smallest thing by the deadline | Stories ship in order and story 1 stands alone. No new package. Cut line below. | Pass |

## Project Structure

### Documentation (this feature)

```text
specs/002-number-screen-polish/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── number-screen.md
├── checklists/
│   └── requirements.md
└── tasks.md            (written by the tasks step)
```

### Source Code (repository root)

```text
lib/
├── forecast.ts              edited. Adds `whatIfTable(score)`: every combination of switchable signals and its strain.
├── forecast.test.ts         edited. Tests for the table.
├── score.ts                 edited. Adds `strainWord(score)`: Strained, Raised or Steady, from thresholds already there.
└── score.test.ts            edited. Tests for the word.
components/
├── what-if.tsx              new. Client. Holds which switches are on, shows the ring, the count, the label and the switches.
├── strain-ring.tsx          edited. Larger number, optional state word, optional "imagined" look.
├── how-drawer.tsx           edited. Optional `onOpen`, so opening the sheet turns the switches off.
└── score-home.tsx           edited. Uses the new pieces, moves the coach button up, groups the notes.
app/globals.css              edited. The switch and the imagined-number look, from existing tokens.
docs/context/slides-outline.md   edited. The forecast line becomes a tap.
```

**Structure Decision**: one client island (`what-if.tsx`) inside the existing server-rendered screen.
The sheet's content stays server-rendered and is passed through as children.

## Build order

1. `strainWord` and `whatIfTable` with their tests.
2. `what-if.tsx` with the switches and the count, wired into `score-home.tsx`. Story 1 done. Look at it on a phone-size screen.
3. Larger ring and state word in `strain-ring.tsx`. Story 2 done.
4. Reorder the lower half. Story 3 done.
5. Pitch notes.
6. `npm run evals`, screenshots, then stop for Adam.

## Risks

- **A blocking check reads this screen.** The headline sentence and the lever items are left in the server-rendered markup unchanged. The evals are run after each story, not only at the end.
- **Accessibility score.** The switch is a real button with `role="switch"` and `aria-checked`, and the number change is announced once through a polite live line.
- **Layout shift.** The ring keeps a fixed box, and the what-if line has reserved height, so nothing jumps when a switch is turned on.
- **Time.** Cut line: story 1 must be on a phone-size screenshot by Sunday, December 6, 9:00 AM Central Time. If stories 2 or 3 are not done by then, they are dropped.

## Complexity Tracking

No violations to justify.
