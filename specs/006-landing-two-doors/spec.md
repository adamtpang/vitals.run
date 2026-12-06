# Feature Specification: A landing page with two doors

**Feature Branch**: `006-landing-two-doors`

**Created**: 2026-12-05

**Status**: Built on Dec 5.

**Input**: User description: "fix the landing page, two buttons like you said" and "its not yet a super clear app"

## Why this exists (constitution check, principle I)

- **The problem.** The landing page is already one screen, but its headline is one 31-word sentence, and it has one button, "See your heart score", which opens someone else's score (the demo). The way to open your own band is a small "I have a link" in the top bar. A judge or a band wearer cannot tell in five seconds what the app is or what to press.
- **Polish, 20 points.** The first screen a judge sees should say one thing and offer two clear moves.
- **SDK and biometric data, 25 points.** "Open your band" on the first screen shows this is an app for every band at the event, not a one-person demo.
- **Working demo, 20 points.** Both doors already work. This spec only makes them visible.
- **Risk.** Small: one page, one form page, one eval file. Feature freeze is Sunday 12:00 PM CT. **If it is not passing evals by Sunday 9:00 AM CT, it does not ship.**

## What this does not do (honest limit)

There is still no self-serve pairing. "Open your band" needs one of the private links Adam sends. The page says so in plain words. It never says "connect" or "pair", because a visitor without a link cannot do either. Sensor Bio sign-in for the public is a later spec.

## User Scenarios

### Story 1: Five-second read (P1)

A person lands on vitals.run on a phone and knows what it is before scrolling.

- A label above the headline names the problem: "Heart disease is the world's #1 killer" (WHO fact sheet, linked on the Why page).
- The headline is short and puts heart disease first: **"Heart disease takes years. Start tonight."** (Adam's pick over "Heart disease is silent. Your heart isn't.") (Dec 5, after Adam asked for heart disease in the headline itself and pointed at ramp.com's two-beat line as the bar. The earlier pick was "It builds in silence. See what is straining your heart." "See your heart disease risk" was turned down: the app is not a risk score.)
- One line under it: "Vitals reads your Sensor Bio band and weighs each signal by published heart disease studies. Then it gives you a plan."
- Under the buttons: "Built on the Sensor Bio band", linking to sensorbio.com, with "Not affiliated with Sensor Bio."
- The long sentence used today moves to the page description (metadata), not the screen.
- No diagnostic wording. "Straining your heart" refers to the Heart Strain index, as it does today.

### Story 2: Two doors (P1)

- **Primary button: "See the demo"**, to `/demo`. Caption: "One real week from one band. No sign-up."
- **Secondary button: "Open your band"**, to `/link`. Caption: "Have a private link from the event? Open your own numbers."
- Both are on the first screen at 390 by 844 and at 1440 by 900, primary first.
- The top bar keeps only the Vitals mark. "Hackathon" and "I have a link" leave the top bar. Hackathon stays in the footer.

### Story 3: The link page explains itself (P1)

A person presses "Open your band" without knowing what a private link is.

- Title: "Open your band". One line: "Paste the private link you were sent. It opens your own numbers, and nobody else can see them."
- A line for people with no link: "Wearing a Sensor Bio band at the event and have no link? Ask the Vitals team for yours." No name, email or phone number on the page.
- A quiet link back: "See the demo".
- The form and the "That link is not active" message work as they do today.

### Story 4: The phone preview matches the app (P2)

The score card in the hero uses the same open gauge, band colour and word as the real Number screen, so the preview is not an older design. Skip if time is short.

## Requirements

- **FR-001**: Exactly two buttons carry `data-cta` on the landing page, "See the demo" then "Open your band".
- **FR-002**: The landing `h1` is the short headline. It contains no number that is not read from data.
- **FR-003**: The page stays one screen plus "How it works": no new sections.
- **FR-004**: The words "connect", "pair" and "sign in" do not appear on the landing or link pages.
- **FR-005**: The diagnostic blocklist eval passes unchanged.

## Eval changes that need Adam's OK

| File | Change |
| --- | --- |
| `evals/suites/landing-structure.ts` | `SENTENCE` becomes the short headline. The "one-button" check becomes "two buttons, See the demo then Open your band". "Button on first screen" checks both. |
| `evals/suites/demo-e2e.ts` | Only if it presses "See your heart score" on the landing page. Then the name changes to "See the demo". |

## Out of scope

- Self-serve pairing or any Sensor Bio sign-in.
- Removing the Why, Hackathon or doctor pages. They stay, reachable from the footer.
- A new hero image or illustration.

## Success Criteria

- **SC-001**: A cold reader, shown only the first phone screen, can say what the app does and name both buttons.
- **SC-002**: All blocking evals pass after the approved edits.
- **SC-003**: The headline is 12 words or fewer.

---

## The rest of the road to a top score (not part of this build)

Ranked by points at stake. "Adam" means only Adam can do it.

### Creativity, 35 points
1. **Start the plan for real (Adam).** Tick what you actually do tonight and tomorrow on your own private link, and sync the band Sunday morning. An effect needs two synced nights after the first tick, so it will likely read "Needs two synced nights" at demo time. Say that plainly.
2. **Decide what the demo shows once Sunday's night syncs (Adam's call).** Without a pin to Dec 3, the pulse backdrop and beat view disappear.

### SDK and biometric data, 25 points
3. **Send the 50 private links (Adam).** This is the multi-person proof and the only way anyone else opens their own band.
4. **State the data use plainly** in Devpost and the pitch: read API for every band, one raw pulse export, no live SDK stream.
5. **Signal Studio alert rule:** verify it exists or drop it from the pitch (Adam, in the Sensor Bio portal).

### Working demo, 20 points
6. **Real phone pass (Adam):** Number, Plan, Others, the beat view, on the live site.
7. **A private-link band on the new Plan screen:** not yet tested against the real check-in store.
8. **Venue Wi-Fi run** at 5:30 PM.

### Polish, 20 points
9. **This spec.**
10. **Dark mode accessibility pass** and a desktop look at `/why` and the Plan screen.
11. **Pitch timed out loud twice (Adam).**
12. **Small leftovers:** "One weekend, n=1." under the effect (needs an eval OK), dead file `components/checklist.tsx`.

### The gate
13. **Devpost (Adam):** description with the new plan wording, team number, GitHub link, by Sunday 4:00 PM CT.
14. **Ask an organizer which rubric the judges use (Adam).**
