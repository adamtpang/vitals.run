# Feature Specification: Fewer words, light and dark mode, and one decided palette

**Feature Branch**: `003-theme-and-palette`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "I want a dark mode and light mode for the app, it should be just as good as the mockups you gave me, and we should decide on a color palette, maybe show health rings in green yellow or red depending on what people's scores are, and then sensorbio is black white and orange? we should copy their colors."

## Why this exists (constitution check, principle I)

- **Polish, 20 points.** Every peer app studied (WHOOP, Oura, Ultrahuman, Bevel) ships a dark screen. A demo in a dim room on a dark phone reads as a finished product.
- **Creativity, 35 points.** No change. This is presentation only.
- **Principle VII, smallest thing by the deadline.** The app already uses Sensor Bio's colours (cream, ink, ember orange, navy), measured from their site on Dec 5. This spec does not pick a new brand. It adds a dark set of the same colours and gives status its own three colours.
- **Risk.** About 25 colours are written directly into `app/globals.css`. Each needs a dark value. Feature freeze is Sunday 12:00 PM CT. If this is not passing evals by Sunday 9:00 AM CT, it does not merge.

## The palette (the decision this spec asks Adam to make)

Mocked on the real screens on Dec 5. The pictures are in the chat, not in the repo.

**Brand: black, white, orange, echoing Sensor Bio.**

| Job | Light mode | Dark mode |
| --- | --- | --- |
| Background | cream `#f7f3f0` | near black `#141312` |
| Text | ink `#1c1b1a` | cream `#f7f3f0` |
| Quiet text | `#615244` | `#b5a899` |
| Action and brand accent | deep orange `#b84a1f` | bright orange `#ff7140` |

**Status: green, yellow, red. Used only for a Heart Strain number, its ring, its word and its chip.**

| Band | Word | Light mode | Dark mode |
| --- | --- | --- | --- |
| under 34 | Steady | green `#1b7a47` | green `#4fd58a` |
| 34 to 66 | Raised | gold `#8f6400` | yellow `#f2c14b` |
| 67 and up | Strained | red `#bf2a2a` | red `#ff6257` |

Two honest notes on these values:

- In light mode the "yellow" is a dark gold. A true yellow cannot be read as text on cream. In dark mode it is a real yellow.
- Orange stops meaning "strained". Today the orange accent doubles as the strained colour. After this spec, orange only means "tap here" or "this is yours" (buttons, the small labels above cards, your row on Others). Red means strained.

Colour is never the only signal. The word (Steady, Raised, Strained) always sits with it, so the screens still read for someone who cannot tell red from green.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Fewer words on every screen (Priority: P1, built first)

Added Dec 5 after Adam compared the app with the peer boards: "its too text heavy, the mockups are much more clean." Measured at phone size on `main`: the Number screen shows 80 words before scrolling and 220 in all. Peer score screens show roughly 30 to 45 (an estimate from their App Store screenshots). A mock of the trim, made in a test browser, came to 62 and 128.

**Why this priority**: it is the biggest visible gap to the peers, it carries the least risk, and it leaves less to restyle for dark mode.

**Independent Test**: open the demo on a phone-size screen. Without scrolling you can see the ring, one short line, and the first lever with its action and its switch. No paragraph is visible anywhere on the Number screen.

**The Number screen, before and after**

| Part | Now | After |
| --- | --- | --- |
| Under the ring | "Heart Strain 72, higher than 80% of other bands." in large type | "Higher than 80% of other bands" in small quiet type. The full sentence stays in the page for screen readers and the eval. |
| Sample note | "Your numbers are real. The other 20 bands are samples for now." | Removed here. The header chip already says "Real data, one band", and Others keeps its "Sample bands" label. |
| First lever, why | a 23-word paragraph | one line of the reading: "25 ms · your normal 45". The paragraph moves into the "how it was made" sheet. |
| First lever, forecast | a 21-word sentence | on the switch row: "At my normal" and "would be 32". "Arithmetic on this night, not a promise" still shows under the ring whenever a switch is on. |
| Source on each lever | "Hillebrand 2013 · First CVD event RR 1.35, lowest vs highest HRV" | "Hillebrand 2013 · RR 1.35". Still a link to the paper. The full line stays in the sheet. |
| Levers 2 and 3 | "72 to 53 at your normal" beside the name | the reading beside the name ("15.3 a min"), and "would be 53" on the switch row |
| Notes | a 15-word baseline note and an 18-word alerts note | one short line each |

**Acceptance Scenarios**:

1. **Given** the demo on a 390 by 844 screen, **When** it opens, **Then** the first lever's action and switch are visible without scrolling.
2. **Given** the Number screen, **When** its visible words are counted, **Then** the first screen has 65 or fewer and the whole page 135 or fewer.
3. **Given** a screen reader or the demo eval, **When** it reads the heading, **Then** it still gets "Heart Strain 72, higher than 80% of other bands."
4. **Given** any lever, **When** its source tag is tapped, **Then** it opens the paper, and the tag still shows a year and a ratio.
5. **Given** the "how it was made" sheet, **When** it opens, **Then** each signal's row carries the sentence that left the card.
6. **Given** a switch that is off, **When** its row shows "would be 32", **Then** turning it on shows the "not a promise" line under the ring.

**Proof and Others (same story, done after the Number screen)**

- Proof: the 34-word definition of small, medium and large moves behind a tap. The 16-word chart legend becomes one short line.
- Others: the 19-word intro becomes one line. The 17-word statistics sentence goes, because the strip above it already draws the middle half and the median.

**What does not change**: the words the evals read, the honesty lines (shortened or moved, never dropped), the citations as links, and the footer disclaimer.

### User Story 2 - The app follows the phone, light or dark (Priority: P1)

A person with a dark phone opens their link and every app screen is dark: Number, Proof, Others, the "how it was made" sheet and the coach. A person with a light phone sees today's cream screens.

**Why this priority**: it is the request, and it is what a judge sees first on a dark phone.

**Independent Test**: set the phone or browser to dark. Open the demo and visit all three tabs and both sheets. Nothing is cream, nothing is unreadable. Set it to light. The screens match today's.

**Acceptance Scenarios**:

1. **Given** a device set to dark, **When** the Number screen opens, **Then** the background is near black, the text is cream, and cards are a lifted dark glass.
2. **Given** a device set to light, **When** any app screen opens, **Then** it looks as it does today apart from the status colours in story 3.
3. **Given** either mode, **When** any text or control is measured, **Then** it meets the same contrast bar the accessibility eval already enforces.
4. **Given** a dark device, **When** the page first loads, **Then** it is dark from the first paint, with no flash of cream.

### User Story 3 - Green, yellow, red for the number (Priority: P1)

The ring, the number's word, the number in the sentence, and the chips on Others are green when steady, yellow when raised, red when strained. The what-if follows it: flip a switch and a red 72 becomes a yellow 32, then a green 14.

**Why this priority**: it makes the what-if moment land harder (the colour changes with the number), and it is the second half of the request.

**Independent Test**: open the demo. The ring is red and says Strained. Flip "At my normal" on HRV: the ring is green or yellow to match the new number. Open Others: chips are green, yellow, red by band.

**Acceptance Scenarios**:

1. **Given** Heart Strain 72, **When** the Number screen shows, **Then** the ring and the word are red in both modes.
2. **Given** the what-if lands on 14, **When** the count finishes, **Then** the ring and number are green.
3. **Given** the Others screen, **When** a band is under 34, 34 to 66, or 67 and up, **Then** its chip is green, yellow or red with the matching word.
4. **Given** any orange element, **When** it is inspected, **Then** it is an action or a "this is yours" mark, never a status.

### User Story 4 - A switch to choose the mode (Priority: P2)

A small control lets a person pick Light, Dark or Auto. The choice is kept on that device only.

**Why this priority**: Adam needs to pick the mode on stage without changing phone settings. It is second because story 2 already works without it.

**Independent Test**: tap the control and choose Dark on a light device. The app turns dark and stays dark after a reload. Choose Auto. It follows the device again.

**Acceptance Scenarios**:

1. **Given** Auto, **When** the device mode changes, **Then** the app follows.
2. **Given** a chosen mode, **When** the page reloads, **Then** the choice holds and there is no flash of the other mode.
3. **Given** the choice, **When** storage is checked, **Then** it is on the device only. Nothing is sent anywhere.

### User Story 5 - The landing and hackathon pages in dark (Priority: P3)

The public pages at `/` and `/hackathon` also get a dark version.

**Why this priority**: they carry the most hand-set colours (glows, the phone frame, the hero light). They are the first thing cut if time runs short. If cut, they stay light in both modes and say nothing about it.

**Independent Test**: on a dark device, open `/`. It is dark, the one button is orange, and the landing-structure eval still passes.

### Edge Cases

- A device with no stated preference gets light, as today.
- The "how it was made" sheet is dark today on a light page. It stays dark in both modes.
- Charts on Proof: the line, the dots and the pink and grey day bands need dark values that keep the crash band readable.
- The installed app's status-bar colour should match the mode.
- Printing uses light.
- Screens shown on a projector wash out reds. The word carries the meaning there.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-000**: The Number screen MUST show no paragraph. Explanations live in the sheet that opens from the number. Every claim that leaves a card MUST still be reachable in one tap.
- **FR-001**: Every app screen (Number, Proof, Others, both sheets, the link form, the coach) MUST render in a light and a dark set of colours.
- **FR-002**: With no choice made, the mode MUST follow the device setting.
- **FR-003**: A dark device MUST get a dark first paint.
- **FR-004**: Heart Strain status MUST use green, yellow and red by the bands in `lib/strain-bands.ts`, on the ring, the state word, the number in the headline sentence, the what-if number, and the chips on Others.
- **FR-005**: Status colour MUST always be paired with its word.
- **FR-006**: Orange MUST be used only for actions and "this is yours" marks.
- **FR-007**: A control MUST let the person choose Light, Dark or Auto, stored on the device only.
- **FR-008**: No colour value may be written inside a component. Components use the named colours.
- **FR-009**: The words the evals read (the headline sentence, the three lever markers, tab names, Steady, Raised, Strained) MUST NOT change.
- **FR-010**: No wording may suggest a diagnosis. Red means a strained night on this index, nothing more (principle III).

### Key Entities

- **Mode**: light, dark or auto. Lives on the device.
- **Status colour**: one of three, picked by the same bands that pick the word.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All blocking evals pass in light mode with no score lower than on `main` today, allowing for the performance noise seen on Dec 5.
- **SC-002**: The accessibility audit scores 95 or more on the Number screen in dark mode as well as light.
- **SC-003**: On a dark device, all three tabs and both sheets show no cream surface and no text under the contrast bar.
- **SC-004**: Adam, holding the dark Number screen next to the peer boards in `docs/reference/peers/`, says it belongs with them.
- **SC-005**: Flipping to a what-if changes the ring's colour when the new number is in a different band.

## Assumptions

- "Copy their colors" means keep echoing Sensor Bio's black, cream and orange, which the app already does. It does not mean their logo, type files, images or layout. The footer keeps saying the app is not affiliated with Sensor Bio.
- Green, yellow, red are new to the palette and are not Sensor Bio colours. They are kept to status so the brand still reads as black, white and orange.
- The exact hex values above may shift by a few points during the build to pass contrast. The hue of each stays.
- No eval file needs to change. If one does, that is Adam's call first.
- A real phone check is Adam's, after a deploy.
