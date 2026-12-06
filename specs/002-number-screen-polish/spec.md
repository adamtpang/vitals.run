# Feature Specification: A what-if you can touch, and a cleaner Number screen

**Feature Branch**: `002-number-screen-polish`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "I love these mockups that we can learn from, let's incorporate them." Three patterns picked from a study of peer apps (WHOOP, Oura, Empirical Health, Gentler Streak): a what-if you can touch, a bigger ring with a one-word state, and a trimmed lower half of the Number screen.

## Why this exists (constitution check, principle I)

- **Devpost criterion raised**: Polish (20 points) and Creativity (35 points).
- **Judging question answered**: Innovative, "Does it solve a real user problem?" The user sees what one change is worth, on their own number.
- **Where a judge sees it**: the first 15 seconds of the demo. The presenter taps one lever and the big number moves from 72 to 32.
- **What is borrowed and what is not**: the ideas are rebuilt on Vitals's own colors, type and components. No asset, layout, wording or code from another product is used. Their code is not public, and the reference boards stay out of the repository.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tap a lever and watch the number move (Priority: P1)

Today the app says in a line of text that Heart Strain would go "from 72 to 32" if overnight HRV returned to normal. In this story the person taps a switch on that lever, "At my normal". The big number at the top counts from 72 down to 32 and the ring shrinks with it. A line under the number says which signal is being imagined at normal and that this is arithmetic, not a promise. Tapping the switch again brings back 72. Each lever below has its own switch, and switches add up: with HRV and breathing both on, the number shows what the night would have scored with both at normal.

**Why this priority**: it is the one change that turns the app's central idea into a moment a room can see. The arithmetic already exists and is tested, so this is presentation, not new science.

**Independent Test**: open the demo. Turn on the switch on the first lever. The number reads 32 and the ring is shorter. Turn it off. The number reads 72.

**Acceptance Scenarios**:

1. **Given** the demo Number screen showing 72, **When** the user turns on "At my normal" on the first lever, **Then** the number changes to the same value the text forecast shows for that lever (32), the ring changes to match, and a line names the signal and says it is arithmetic, not a promise.
2. **Given** one switch is on, **When** the user turns on a second lever's switch, **Then** the number shows the result with both signals at normal, and the line names both.
3. **Given** any switches are on, **When** the user turns them all off, **Then** the number, the ring and the headline return exactly to the real values.
4. **Given** a switch is on, **When** the user looks at the screen, **Then** it is impossible to mistake the imagined number for the real one: the label, and the look of the number, both change.
5. **Given** the device asks for reduced motion, **When** a switch is turned on, **Then** the number changes at once with no counting animation.
6. **Given** the user opens the sheet that explains the number or moves to another screen, **When** they come back, **Then** all switches are off and the real number shows.

---

### User Story 2 - The number owns the top of the screen (Priority: P2)

The ring and the number are larger and fill the top of the screen, with a one-word state under the number, so the result can be read from the back of a room. The state word comes from rules the app already uses to decide whether a night was a strained one.

**Why this priority**: every strong peer app gives the top third of the screen to one number and one word. It is a visual change with no new behavior, so it is second.

**Independent Test**: open the demo on a phone-size screen. The number is the largest thing on the screen, a state word sits with it, and the first lever card still starts on the first screen without scrolling.

**Acceptance Scenarios**:

1. **Given** the demo night, **When** the Number screen opens, **Then** the state word under the number reads "Strained".
2. **Given** a night the app does not count as strained, **When** the Number screen opens, **Then** the word is one of the calmer states and never "Strained".
3. **Given** a 390 by 844 screen, **When** the Number screen opens, **Then** the number, the state word, the headline and the top of the first lever card are all visible without scrolling.
4. **Given** a what-if switch is on (story 1), **When** the number changes, **Then** the state word is hidden or replaced by the what-if label, so a calm word is never shown for a night that was not calm.

---

### User Story 3 - Less under the fold (Priority: P3)

The lower half of the Number screen is quieter. The coach button moves up to sit directly under the levers. The three small notes (the hard-night line, the short-baseline note, and the alerts notice) are grouped into one quiet block under it, so they stop competing with the levers.

**Why this priority**: it is tidying. It helps Polish, and nothing else depends on it.

**Independent Test**: open the demo on a phone-size screen and scroll. After the last lever comes the coach button, then one block of small notes, then the footer.

**Acceptance Scenarios**:

1. **Given** the Number screen, **When** the user scrolls past the levers, **Then** "Ask the coach" is the next thing they see.
2. **Given** the notes block, **When** the user reads it, **Then** every note that shows today still shows, with the same wording and the same alerts control.

---

### Edge Cases

- A profile where only one signal is on the wrong side of normal: one switch only.
- A profile where no signal is on the wrong side: no switches, and the screen says the night was at or better than normal, as it does today.
- A participant's live profile: switches work from that person's own numbers, never the demo's.
- All switches on: the number never goes below what the arithmetic gives, and never shows a negative value.
- The user turns a switch on and then taps the number to open the sheet: the sheet explains the real number, not the imagined one.
- No connection: switches still work, because the arithmetic runs on the device from numbers already on the page.
- A screen reader: each switch announces its name and state, and the change of the number is announced once, not on every step of the count.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each lever shown on the Number screen that has a forecast MUST offer a two-state switch labeled "At my normal".
- **FR-002**: With one or more switches on, the big number and the ring MUST show Heart Strain recomputed with those signals at the person's own normal, using the same arithmetic as the existing text forecast.
- **FR-003**: The value shown with exactly one switch on MUST equal the "to" value in that lever's text forecast.
- **FR-004**: While any switch is on, a line by the number MUST name the signals imagined at normal and say that this is arithmetic on this night, not a promise.
- **FR-005**: While any switch is on, the number MUST look different from the real number (for example a different weight or outline) and MUST NOT be labeled as today's Heart Strain.
- **FR-006**: Turning all switches off MUST restore the real number, ring, state word and headline exactly.
- **FR-007**: Switches MUST reset to off when the person leaves the screen or opens the explain sheet.
- **FR-008**: The change of number MAY animate for up to 600 ms. With reduced motion requested it MUST change at once.
- **FR-009**: The what-if MUST NOT change any stored score, the Others comparison, the Proof screen, the coach's facts or any alert. It is display only.
- **FR-010**: The ring and number MUST be the largest element on the Number screen at phone width, and the first lever card MUST still begin within the first screen at 390 by 844.
- **FR-011**: A one-word state MUST sit with the number. It MUST be chosen by the rule the app already uses to mark a night as strained, plus the existing calm threshold. Words: "Strained", "Raised", "Steady". No word may name or suggest a medical condition.
- **FR-012**: "Ask the coach" MUST come directly after the lever list.
- **FR-013**: The hard-night line, the short-baseline note and the alerts notice MUST be grouped into one block after the coach button, with their wording and the alerts control unchanged.
- **FR-014**: Every existing blocking check MUST still pass without any check, threshold or fixture being edited. Text and markers that the existing checks read MUST stay.
- **FR-015**: Switches MUST be reachable and operable by keyboard and screen reader, with a tap target of at least 44 by 44 points.
- **FR-016**: No wording added by this feature may claim detection, diagnosis, treatment or prevention of any condition, or promise an outcome.

### Key Entities

- **What-if selection**: the set of signals the person has switched to "at my normal". Lives only on the screen. Never saved.
- **Imagined strain**: Heart Strain for the same night with the selected signals at normal. Worked out on the device from numbers already on the page.
- **State word**: one of three words chosen from the night's real score. Never worked out from the imagined strain.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From opening the demo, a person can make the number move with one tap, and sees the new number in under 1 second.
- **SC-002**: With one switch on, the number matches the text forecast for that lever in 100% of cases across the demo profile's levers.
- **SC-003**: A first-time viewer shown the screen with a switch on can say, without prompting, that the number is a "what if" and not today's score.
- **SC-004**: At 390 by 844, the number is readable from 3 meters on a phone held up to a room (the digits are at least twice their current height).
- **SC-005**: The presenter can show the what-if inside the pitch in under 5 seconds, and the pitch still fits 3 minutes when timed.
- **SC-006**: All existing blocking checks pass, and accessibility stays at or above its current score.
- **SC-007**: The feature is live and opened on a real phone before Sunday, December 6, 2026, 12:00 PM Central Time. Otherwise it stays out of the pitch.

## Assumptions

- Stories ship in order. If time runs out, story 1 alone is worth shipping, and stories 2 and 3 are dropped without harm.
- The three state words and their rule are an agent's proposal built on thresholds already in the scoring code. Adam approved these three words on 2026-12-05.
- The arithmetic for the what-if already exists and is unit tested. This feature adds no new formula.
- The Number screen keeps its warm light look. Dark themes, multiple rings and any "cut your risk" wording seen in peer apps are deliberately not adopted.
- Reference boards of peer apps are a private study copy outside the repository and are never published.
- The Proof and Others screens are not changed by this feature.
