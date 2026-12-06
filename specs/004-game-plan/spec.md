# Feature Specification: A date-free game plan in place of the 48-hour experiment

**Feature Branch**: `004-game-plan`

**Created**: 2026-12-05

**Status**: Built on Dec 5. All blocking evals pass.

**Input**: User description: "it shouldnt be a '48 hour experiment' it should be a date agnostic game plan to better people's heart score based on first principles"

## Why this exists (constitution check, principle I)

- **The problem.** The Proof screen is tied to three calendar days: Friday Dec 4, Saturday Dec 5, Sunday Dec 6 (`EXPERIMENT_DAYS` in `lib/fixtures.ts`). Anyone who opens it late sees three days at 0%. On Monday it is a dead screen. The presenter's own screen shows 0 of 4 on all three days.
- **Creativity, 35 points.** "A plan built from your own number, that starts whenever you start" is a product. "A 48-hour test" is a weekend stunt, and ours is empty.
- **Working demo, 20 points.** The screen stops depending on a sync that has not happened and on boxes that were not ticked.
- **Health outcome (kickoff rubric).** A plan someone can follow next week is closer to "could it improve lives" than a fixed weekend.
- **Risk.** This renames a tab, rewrites one screen, and changes copy in about 20 files and 4 eval files. Feature freeze is Sunday 12:00 PM CT. **If it is not passing evals by Sunday 9:00 AM CT, it does not ship and the current screen stays.**

## What "first principles" means here

The plan is derived, not prescribed. Every line on the screen follows the same chain, and the screen shows the chain:

1. **Your number** is arithmetic over a few signals, each compared with your own normal.
2. **The signal furthest off** is where most of the number comes from. The app already computes how many points each signal is worth (the what-if table: 72 would be 32 with HRV at normal).
3. **One habit per signal**, picked from a fixed list (`lib/protocol.ts`, already built).
4. **Your own nights** show whether the signal moved.

So each plan item reads: the habit, the signal it is aimed at, the points that signal is worth tonight, and the study behind the signal's weight.

**Honest limit, to be shown on the screen:** the studies link the *signal* to heart outcomes in large groups. They do not prove that the *habit* moves the signal in you. That is what the nights are for. The app never says a habit lowers heart disease risk.

## User Scenarios

### Story 1: The plan, ranked (P1)

A person opens the Plan tab on any day and sees up to four habits, ordered by how many points of Heart Strain the signal behind each is worth.

- **Given** the demo profile (72, HRV furthest off), **then** the first item is "Lights out by 10:00 PM", marked as aimed at Overnight HRV, with "worth up to 40 points tonight" (72 to 32, read from the what-if table, never typed in).
- **Given** a band with nothing off its normal, **then** the screen shows the four basics and says nothing is off.
- Each item opens to one line of why (the existing `LEVER_WHY` text) and the study link.
- No item names a calendar date.

### Story 2: Today's check-in (P1)

The checklist is for today, whatever today is.

- **Given** any date, **then** the checklist shows "Today" with the four items, and a strip of the last 7 days with each day's share done.
- **Given** no ticks ever, **then** the strip is empty and the screen says "Starts the day you tick your first item". No 0% tiles.
- Ticks save the same way as now (server for participants, phone for the demo).
- The words "Baseline day", "Experiment, day 1", "Friday", "Saturday", "Sunday" are gone.

### Story 3: Is it working (P1)

The result compares the nights after the person's first tick with their normal before it.

- **Given** fewer than two synced nights after the first tick, **then** "Needs two nights after you start" and no effect size.
- **Given** two or more, **then** the existing effect rows (resting heart rate, HRV) with the existing small, medium, large labels and the existing "not proof" note.
- **Given** no ticks at all, **then** the trend charts still show the last 7 nights against the person's normal, with no effect claimed.
- The "hard nights against your baseline" block stays as it is for the presenter.

### Story 4: The words everywhere else (P2)

- The tab "Proof" becomes "Plan". The page title becomes "Game plan".
- "proves in 48 hours whether changing it worked" becomes "gives you a plan to bring it down, and your own nights show whether it is working" on the landing page, metadata, `/why` and the README.
- Buttons "Start the 48-hour experiment" become "See your game plan".
- Coach text and coach prompt say "your plan", not "the next 48 hours".
- The hackathon page keeps "48 hours to build". That one is true.

## Requirements

- **FR-001**: No screen, button or metadata line names a fixed date or "48 hours" for the plan.
- **FR-002**: Points per item come from `whatIfTable`, never from copy.
- **FR-003**: The check-in window is the last 7 days ending today, in the viewer's local time.
- **FR-004**: The start date is the first day with any tick. No ticks means no start date and no effect size.
- **FR-005**: No diagnostic wording. The blocklist eval still passes unchanged.
- **FR-006**: The route stays `/demo/experiment` and `/p/[token]/experiment`, so the 50 private links and saved check-ins keep working.

## Eval changes that need Adam's OK

| File | Change |
| --- | --- |
| `evals/suites/demo-e2e.ts` | Tabs "Number,Plan,Others". Link name "See your game plan". The Proof beat stops looking for "Friday", "Baseline", "Saturday", "Sunday" and looks for "Today" and "Game plan". "Effect so far" stays. |
| `evals/suites/landing-structure.ts` | The one-sentence pitch changes to the new line. |
| `evals/coach-cases.jsonl` | Two prompts keep working as questions ("what is the 48 hour protocol?", "how does the experiment work?"). No edit unless they fail. |
| `evals/diagnostic-blocklist.txt` | No change. |

## Out of scope

- Reminders, streak rewards, multi-week programs, new habits beyond the six in `lib/protocol.ts`.
- New citations for habits. Not adding claims we cannot source tonight.
- Renaming the route.

## What this does to the pitch

- The presenter has ticked nothing, so the demo will show the plan and the trend, and "Starts the day you tick your first item". That is honest, and it is no longer a row of zeros.
- The real nights already on the chart: 72 on Dec 3, then 27 and 32. The pitch may point at them, and must say the plan was not followed, so nothing is credited to it.
- Slides outline section 4 and the Devpost draft need the new words.

## Success Criteria

- **SC-001**: Opened on any future date, the Plan screen shows no stale day and no 0% tile.
- **SC-002**: All blocking evals pass after the approved edits. 98 unit tests pass, plus new ones for the start date and the 7-day window.
- **SC-003**: A search for "48-hour" in `app`, `components` and `lib` returns only the hackathon page.
