# Feature Specification: The beats behind the number

**Feature Branch**: `001-beats-behind-number`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "A raw-data feature that uses the band's raw recording (pulse waveform and beat-to-beat intervals), because the Devpost row 'SDK and biometric data' (25 points) is the weakest one for Vitals, and Creativity (35 points) would rise with it."

## Why this exists (constitution check, principle I)

- **Devpost criterion raised**: SDK and biometric data (25 points). Second: Creativity (35 points).
- **Judging question answered**: Inventive, "Is it something new?"
- **Where a judge sees it**: one tap on the HRV row inside the sheet that already opens when the number is tapped. One sentence in the pitch, and one answer in Q&A to "Did you use the SDK or the raw data?"
- **The weak spot it closes**: today the app reads daily summaries only. A judge who asks about raw data gets "no".

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the real heartbeats behind the HRV number (Priority: P1)

A person looking at their Heart Strain taps the number, and the sheet shows how it was made. On the HRV row they tap "See the beats". They see a short stretch of that night's real pulse recording with each heartbeat marked, and the time between beats written in milliseconds. Next to it is the same view from a normal night. On the hard night the gaps between beats are nearly the same. On the normal night they vary more. One plain sentence says so, and says that HRV is exactly this: how much the gap between beats changes.

**Why this priority**: it is the whole feature. It turns "HRV 25" from a number the user has to trust into something they can see in the band's own recording, and it is the only part a judge needs to see to score raw data use.

**Independent Test**: open the demo, tap the number, tap "See the beats" on the HRV row. Two traces appear, each labeled with its night, with beat marks and gaps in milliseconds, and the HRV shown for each matches the HRV on the sheet.

**Acceptance Scenarios**:

1. **Given** the demo profile with a recorded hard night and a recorded normal night, **When** the user taps "See the beats" on the HRV row, **Then** two pulse traces appear, each labeled with the night it came from, each with every beat marked and the gap to the next beat in milliseconds.
2. **Given** the two traces are showing, **When** the user reads the summary line, **Then** it states the variation between beats for each night in plain words and numbers, and those numbers agree with the HRV values the sheet already shows for the same nights.
3. **Given** the traces are showing, **When** the user looks for a caveat, **Then** a caption is always visible that says this is a recording from the band shown to explain the number, and that it is not a measure of disease.
4. **Given** a phone held at arm's length, **When** the traces are showing, **Then** the beat marks and the two variation numbers are readable without zooming.

---

### User Story 2 - Honest fallback when there is no recording (Priority: P2)

A person whose band has no raw recording available (every paired participant today, and the demo if the file is missing) opens the same sheet. They never see a made-up or sample waveform presented as theirs. Either the "See the beats" control is absent, or it shows the demo recording clearly labeled as an example from another band.

**Why this priority**: the waveform screen was removed on December 5 because there was no real file to show. Showing a synthetic trace as if it were a recording would break the honest-zero rule and would be worse than showing nothing.

**Independent Test**: open a participant link whose band has no recording. The sheet works exactly as it does today, and nothing on it claims to be that person's pulse.

**Acceptance Scenarios**:

1. **Given** a profile with no recording, **When** the user opens the sheet, **Then** no trace is presented as that person's own.
2. **Given** the recording for the demo profile is missing, **When** the demo is opened, **Then** the sheet works as it does today and no synthetic trace is shown as a recording.

---

### User Story 3 - The event page and the pitch say what is used (Priority: P3)

A judge reading the hackathon page, or asking in Q&A, gets a true and specific answer about raw data: what the app reads from the band's raw recording, from how many bands and nights, and what it still does not use.

**Why this priority**: the points for raw data are only earned if the judges notice it. It is last because it is wording, and it must wait until story 1 is real.

**Independent Test**: read the "What Vitals uses" section of the hackathon page and the SDK answer in the pitch notes. Each statement matches what the app actually shows.

**Acceptance Scenarios**:

1. **Given** story 1 is live, **When** a visitor reads the hackathon page, **Then** it says the app shows beat-to-beat intervals and pulse waveform from the band's raw recording for one band, and still says what is not used.
2. **Given** story 1 is not live, **When** a visitor reads the hackathon page, **Then** the page still says the raw recording is not used.

---

### Edge Cases

- The recording has gaps (the band records pulse in short bursts, not continuously): only a stretch with an unbroken run of beats is shown.
- A stretch has missed or doubled beats (movement): it is not chosen for display.
- The HRV worked out from the displayed beats differs from the nightly HRV on the sheet, because the nightly value covers the whole night and the trace covers seconds: the summary line states which value is the whole night and which is this stretch, and never shows two different numbers under the same label.
- Only one of the two nights has a usable stretch: show that one alone and say the other is not available.
- No connection: the view opens from the last saved copy, like the rest of the app.
- Small screen: the two traces stack, hard night first.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On the sheet that explains the number, the HRV row MUST offer one control that opens the beat view, for profiles that have a recording.
- **FR-002**: The beat view MUST show a pulse trace from the band's real recording for the night being scored, between 8 and 20 seconds long, with each heartbeat marked.
- **FR-003**: The beat view MUST show the gap between consecutive beats in milliseconds, using the band's own beat-to-beat values.
- **FR-004**: The beat view MUST show a second trace from a night close to the person's normal, in the same form, so the two can be compared at a glance.
- **FR-005**: Each trace MUST be labeled with the night it came from.
- **FR-006**: The beat view MUST state, in one or two plain sentences, how much the gap between beats varied on each night and that HRV is this variation.
- **FR-007**: Any number in the beat view that shares a label with a number elsewhere on the sheet MUST have the same value. A number worked out from the short stretch MUST carry a label that says it is for this stretch.
- **FR-008**: A caption MUST always be visible: the trace is a recording from the band, shown to explain the number, and is not a measure of disease, blood pressure or artery health.
- **FR-009**: The beat view MUST NOT show a synthetic or sample trace as a recording. If no real recording is available for a profile, the control is absent or the view is labeled as an example from another band.
- **FR-010**: The beat view MUST NOT change the Heart Strain score or any weight. It explains one input and adds nothing to the scoring.
- **FR-011**: The published app MUST contain only the short stretches that are displayed, with no name, email or user id. The full raw recording MUST NOT be published, committed or sent to any outside service.
- **FR-012**: The recording shown on the public demo MUST be from a wearer who has agreed to it being shown. Answered by Adam on 2026-12-05: the demo recording is his own band, and he agreed to it being the demo example. No other person's recording is shown.
- **FR-013**: The hackathon page and the pitch notes MUST describe raw data use truthfully for the state of the app at the time: what is shown, from how many bands, and what is not used.
- **FR-014**: The beat view MUST open and be readable on a phone, and MUST work from the saved copy with no connection.
- **FR-015**: The feature depends on the raw recording being available to build from. Answered on 2026-12-05: Adam's 7-day raw export (November 28 to December 4, pulse waveform and beat-to-beat file) is on this computer, outside the repository. It stays outside the repository. Only the short displayed stretches are copied in.

### Key Entities

- **Recording stretch**: a few seconds of one band's pulse signal on one night. Has the night, the signal values, and where each beat falls. Carries no identity.
- **Beat gap**: the time in milliseconds between one heartbeat and the next, as reported by the band.
- **Night pair**: the scored night and a comparison night close to the person's normal, each with one recording stretch and its beat gaps.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From the Number screen, a person reaches the real beats behind their HRV in 2 taps and under 5 seconds.
- **SC-002**: A first-time viewer can say which of the two nights was the harder one after looking at the beat view for 10 seconds, without reading the numbers.
- **SC-003**: Every number in the beat view can be traced to the band's recording or to a value already on the sheet. Zero invented or sample values are shown as real.
- **SC-004**: The answer to "Did you use the raw data?" in Q&A becomes a true "yes" with a specific count: the number of beats, bands and nights actually read.
- **SC-005**: The beat view adds no more than 10 seconds to the 3 minute pitch, and the pitch still fits in 3 minutes when timed out loud.
- **SC-006**: All existing blocking checks still pass, and no wording check for diagnostic claims fails.
- **SC-007**: The feature is live and has been opened on a real phone before Sunday, December 6, 2026, 12:00 PM Central Time. If it is not, it is left out of the pitch.

## Assumptions

- The beat view lives inside the existing sheet. The separate waveform screen that was removed on December 5 does not come back, and the app stays at three screens.
- Recordings exist for one band only (the builder's, about Nov 29 to Dec 4). Paired participants do not get their own beat view this weekend. That is stated, not hidden.
- The band's own beat-to-beat values are used for every gap and every variation number. Beats are not re-detected from the waveform for any number that is displayed, because an earlier check showed home-made detection gives a wrong HRV.
- A live stream from the band on stage is out of scope. The band's SDK is for native phone apps and Vitals is a web app.
- The stretches are prepared ahead of time from the export and saved as small fixed data. The app does not read the raw export while running.
- Event data rules apply: raw files are never posted publicly, names and emails are removed, and downloaded data is deleted by December 13, 2026.
- Out of scope here, asked for by Adam on 2026-12-05 and kept for its own spec: any Sensor Bio user pairing their own band to Vitals, and people opting in to see a score from their own data. Participants in the hackathon group can already open their own score from a private link.
- "A night close to the person's normal" means the night in the recording whose HRV is nearest the person's baseline, chosen once when the stretches are prepared.
