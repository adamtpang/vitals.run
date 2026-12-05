# Ideas to tinker with

Brought into this repo from adamtpang/helium-harness PR #1 (branch cursor/shp-sensorbio-hackathon-2b7f).

Ranked for this build weekend before the rubric exists. Sort is the total of four
scores, then 48-hour feasibility. Each score is 1–5.

| | Live demo | Raw signal | 48 h | Founder / VC | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1. Signal-quality gate | 4 | 4 | 5 | 5 | 18 |
| 2. Raw-PPG workbench | 3 | 5 | 5 | 4 | 17 |
| 3. Live ease vs strain | 5 | 5 | 3 | 4 | 17 |
| 4. Sports-drill readiness | 4 | 3 | 4 | 4 | 15 |
| 5. 10 PM onset and morning readiness | 2 | 3 | 5 | 4 | 14 |
| 6. Five-night recovery check | 2 | 2 | 5 | 4 | 13 |
| 7. Flow-state experiment | 4 | 3 | 3 | 2 | 12 |

Build 1 and 2 first. They run on an export if the band will not pair, and
they are the fallback inside idea 3. Idea 6 is a Friday-night check even if
the demo is something else: the recovery score may not exist yet.

The fixture in `sensorbio/fixtures/` is synthetic. Do not put it on a slide
as Adam's wrist.

Wellness wording only. Sensor Bio V2 is not FDA cleared. See
[event.md](event.md).

## 1. Signal-quality gate

**Pitch.** A metric does not appear until the window is clean enough to trust.

**Data.** Raw PPG (`green`, `ir`, `red`) and raw accel (`x`, `y`, `z`) from
a dashboard export, or the SDK streams `ppg`, `snr`, and motion during a
live session. SNR in dB is on every spot check. Accel is the motion
reference the raw-data page tells you to join on time.

**48 h.** Load the export with `load_export`. Flag a second when accel
magnitude jumps and the green amplitude stops looking pulsatile. Print three
numbers for that window: fraction of seconds flagged, SNR if a spot check
exists, and one custom metric computed only on the clean seconds (mean
peak-to-peak of green, in arbitrary units, labeled as AU). Keep the rule in
one function so the live path can call it later.

**Demo.** Hold the band still, then shake the wrist. The trace goes from
"counted" to "rejected" on the same screen. Say the number was not computed
on the shaken seconds.

**Risks.** SNR is an SDK spot-check field, not a REST field. Raw capture is
off unless the org enabled it. Arbitrary units are not a blood-volume unit.
Do not call a flagged window an arrhythmia.

## 2. Raw-PPG workbench

**Pitch.** The waveform behind the score, with motion called out and one
number you defined on the clean part.

**Data.** Raw PPG at 25, 50, or 100 Hz (default 50) and raw accel at 50 Hz.
Columns `ts`, `green`, `ir`, `red` and `x`, `y`, `z`. REST biometrics are
the comparison trace (bpm about every 5 minutes awake), not the waveform.
Beat-to-beat intervals if the SDK stream or the `bbi` device-packet CSV is
in the download.

**48 h.** One screen: green PPG, accel magnitude on a second axis, flags
from idea 1, and the custom AU metric. Decode `ts` with the loader, because
PPG nanoseconds and accel milliseconds disagree across Sensor Bio's own
pages. If red and infrared columns are empty, say the org profile never
turned them on. Offer a 10-second zoom. Replay a real export if one exists
by Friday; otherwise stop and pair the band rather than showing the
synthetic zip.

**Demo.** Play 20 seconds that include one motion burst. Point at the score
or the bpm sample that landed inside the burst and at the waveform that
explains it.

**Risks.** The public export is CSV or JSON, 1–7 days, 3 jobs at a time, and
raw is opt-in. A ZIP wrapper is not confirmed. Five PPG channel names exist
on the SDK packet export and are not published; parse the header. V2 has no
gyroscope, even though the SDK enum lists `gyro`.

## 3. Live ease vs strain

**Pitch.** A still spot check, then an Alexander Technique scan or a guitar
warmup, with the waveform and the signal quality changing while the room
watches.

**Data.** SDK live streams: `ppg`, `hr`, `hrv`, `snr`, `bbi`, and motion.
Spot check (at least 3 minutes, wearer still) adds rMSSD, SDNN, mean RR,
respiratory rate, LF, HF, LF/HF, Poincaré SD1 and SD2, and SNR. REST catches
up only after a sync, so it is the archive, not the stage plot.

**48 h.** Phone runs the SDK session. Laptop plots the stream the phone
forwards, or the phone is the demo if forwarding slips. Screen 1 is 60
seconds still. Screen 2 is the scan or the warmup. Same axes. The quality
gate from idea 1 sits on both. If pairing fails, the workbench replays the
last real export and the script says the live path did not connect.

**Demo.** Adam sits. Trace and SNR settle. He plays or he does the scan.
The trace gets noisier or cleaner, and the gate agrees. One sentence on
what changed. No sentence about a medical state.

**Risks.** SDK 4.0.0 is in guided rollout. The SDK key (`sbsk_…`) has to be
minted on a backend as `sbst_…`; it does not ship in the app. Raw and live
PPG need an active session, not the 45-second-every-5-minutes duty cycle.
Respiratory rate is listed as both streamed and not streamed on Sensor Bio
pages. Alexander Technique and guitar skill are not Sensor Bio metrics.
"Ease" here means a cleaner optical signal, nothing more.

## 4. Sports-drill readiness

**Pitch.** A one-minute drill, and a before/after that uses this band's
heart rate, HRV, and motion rather than a training platform's score.

**Data.** A spot check or the live `hr` / `hrv` / `bbi` streams for the
minutes around the drill. Accel for rep timing. `GET /v1/biometrics` and
`GET /v1/activities` after the band syncs, as the record. Recovery and
activity scores only if idea 6 says they exist.

**48 h.** Pick a drill that fits the room (step-ups or a short guitar-free
movement set, about 60 seconds). Log start and stop on the laptop clock.
Plot HR and the quality gate across the drill. If the SDK session is up,
the plot is live. If it is not, run the drill, sync, and pull
`get_biometrics` before the demo slot. Show cadence from accel zero-crossings
or peaks so the slide uses a raw channel even when the score does not.

**Demo.** Resting 30 seconds, drill, 30 seconds still. Call the peak HR and
whether the optical gate trusted the peak. Compare to the last night's
resting HR if `/v1/sleep` or `/v1/scores` has it.

**Risks.** REST will not move on stage until a sync finishes. Wrist PPG
during a drill is full of motion artifact; the gate has to be visible or
the peak is theater. This is not a VO2 or injury screen.

## 5. 10 PM onset and morning readiness

**Pitch.** What the wrist was doing at 22:00, and what the next morning's
numbers were, with the papers next to the plot.

**Data.** Sleep sessions from `GET /v1/sleep` and stages from
`GET /v1/sleep/details/day` (nights since Nov 29). Skin temperature if the
export or `getSkinTemperature` has it: min, max, average, deviation from
baseline, about once a minute. It is not on the REST reference. Morning
resting HR and resting HRV from the sleep or scores payload. Raw PPG only
if a raw job covering that evening exists (1–7 day window).

**48 h.** For each night, mark 22:00 local and the session `start`. Plot
skin-temperature deviation for the hour before start when the export has
it, and resting HR / HRV the next morning from the API. Five to seven
nights is the whole series. Keep the axes labeled wellness.

**Demo.** One night where onset was near 22:00 and one where it was not.
Read the citation, then read the two mornings. Stop.

**Research to put on the slide.**

- Kräuchi, Cajochen, Werth, and Wirz-Justice, "Warm feet promote the rapid
  onset of sleep," *Nature* 401, 36–37 (1999), doi:10.1038/43366. In that
  sample the distal-to-proximal skin-temperature gradient from 22:30 to
  24:00 was the only predictor that stayed in the model for sleep-onset
  latency. Greater distal vasodilation, shorter latency. Heart rate was
  not a significant predictor. Lights-out in the protocol was 24:00. The
  gradient was measured on the hands and feet against proximal sites, not
  on the wrist.
- Sensor Bio's wrist skin temperature is a different site. Use it as a
  temperature trace beside onset, and do not call it the distal-proximal
  gradient from that paper.

**Risks.** Wrist temperature can move because the room or the blanket
changed. Sleep `start_timestamp` has been observed in seconds while other
routes use milliseconds; use the scaffold parser and spot-check one night
against the dashboard. Staging needs enough PPG; otherwise the night is
light, deep, and wake, with no REM. Do not prescribe a bedtime.

## 6. Five-night recovery check

**Pitch.** The product's own readiness number, and whether five nights were
enough for it to appear.

**Data.** `GET /v1/scores` for each local date from Nov 29 through the
latest sync: `recovery`, `activity`, `sleep`, plus nested resting HR,
resting HRV, and SpO2. `GET /v1/sleep` for the minutes and the score on the
session. `GET /v1/scores/recovery/details` if it returns a body worth
showing. Steps from `GET /v1/step/details` as context, not as the story.

**48 h.** A table, one row per night: sleep minutes, sleep score, resting
HR, resting HRV, recovery value or "absent." Call `get_scores` and
`get_sleep` in the client. If recovery is null on night 4 and present on
night 5, that is the demo. If it is still absent Sunday, show the gap and
the sleep series anyway.

**Demo.** "The score is defined to show up after five nights. Here is night
5." Then one sentence on what moved, using the fields above. If the score
is missing, say it is missing.

**Risks.** A missed night or a missed sync resets the story. The recovery
`stage` string is not documented. SpO2 is a wellness trend and needs red
and infrared enabled. Do not rank Adam against a population.

## 7. Flow-state experiment

**Pitch.** A gaming or coding block where HR, HRV, and motion are visible,
and a hypothesis meter that can say "not enough signal."

**Data.** Live `hr`, `hrv`, `bbi`, and motion for a 25-minute block, plus
SNR or the quality gate. REST biometrics after sync as the backup. There is
no flow field in the API, the SDK, or the export.

**48 h.** Define the meter in advance and in one sentence, for example:
still hands, HR a bit above the block's own first minute, rMSSD not
collapsing, quality gate open. Plot the inputs. The meter is allowed to
stay off. Log the game or the repo task beside the clock so the demo has a
ground truth you chose, not a vibe.

**Demo.** Two minutes of the block on the trace. Show a stretch the gate
rejected and a stretch it accepted. Say this is a hypothesis about the
signals, not a measure of focus.

**Risks.** Founders in the room have seen an invented focus score. The VC
score above is low on purpose. Physiological "flow" is not a settled
measure, and this band does not report one. Csikszentmihalyi's flow is a
description of experience, not a PPG feature. If the meter is always on,
cut it before Sunday.

## What the API will not carry

Skin temperature, spot checks, SNR, beat-to-beat intervals, and the raw
waveform are missing from the REST reference. A demo that needs them needs
the SDK or a dashboard download. A demo that only needs nights, scores, and
steps can stay on `SensorBioClient` and ship even if pairing fails.
