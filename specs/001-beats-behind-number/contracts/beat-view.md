# UI contract: the beat view

What tests and the pitch can rely on. Markers follow the `data-*` style already used on the sheet.

## Where

Inside the sheet opened by tapping the number, in the HRV row (`[data-how-row="hrv"]`).

## Elements

| Marker | What it is | Present when |
| --- | --- | --- |
| `[data-beats-open]` | The control, text "See the beats" | The profile has a NightPair |
| `[data-beats]` | The view | Same |
| `[data-beats-trace="hard"]` | Trace for the scored night, with its label | Always inside the view |
| `[data-beats-trace="normal"]` | Trace for the comparison night | When that stretch exists |
| `[data-beats-mark]` | One per heartbeat on a trace | Count equals the number of beats in the stretch |
| `[data-beats-gap]` | The gap in ms next to or under a mark | One per gap |
| `[data-beats-variation="hard" or "normal"]` | "Variation in this stretch: N ms" | One per trace |
| `[data-beats-caption]` | The caveat | Always visible while the view is open |
| `[data-beats-source]` | Whose band, which dates, how many beats were read | Always inside the view |

## Rules

- No profile without a NightPair renders any of these markers.
- The nightly HRV elsewhere on the sheet is unchanged in value and label.
- The caption says the trace is a recording from the band shown to explain the number, and that it
  does not measure disease. It must pass the existing diagnostic wording check.
- The view needs no network request and no script to open.
- At 390 px wide, marks and the two variation numbers are readable, and traces stack with the hard
  night first.
