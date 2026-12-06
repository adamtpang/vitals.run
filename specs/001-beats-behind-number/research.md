# Research: The beats behind the number

Done by hand on December 5, 2026, against the builder's raw export (November 28 to December 4). The
export is outside the repository and stays there. Scratch scripts were not committed.

## 1. Is there real data for both nights?

**Decision**: yes. Use the night of December 3 (the scored hard night) and the night of December 1
(a normal night).

What the band's own beat-to-beat file says, midnight to 6:00 AM Central Time, unbroken runs of at
least 10 beats:

| Night (morning of) | Runs | Beats | Median variation between beats (RMSSD of a run) | Median gap |
| --- | --- | --- | --- | --- |
| Nov 30 | 169 | 10,532 | 26.0 ms | 773 ms |
| Dec 1 | 167 | 9,094 | 38.8 ms | 831 ms |
| Dec 2 | 204 | 12,883 | 20.3 ms | 737 ms |
| Dec 3 | 176 | 10,874 | 20.4 ms | 716 ms |
| Dec 4 | 163 | 8,840 | 38.9 ms | 866 ms |

The whole file holds 110,284 beats.

**Rationale**: the direction matches the app. The sheet shows HRV 25 on December 3 against a normal
of 45, and the raw beats show the same drop (20.4 against 38.8). The absolute values differ because
the platform's nightly HRV is its own calculation over its own window. The app keeps showing the
platform value for the night.

## 2. Do the pulse trace and the beats overlap?

**Decision**: yes. Pulse windows are about 58 seconds long on both nights (60 windows on December 1,
129 on December 3). Stretches where a window and an unbroken run of beats overlap for 10 seconds or
more: 62 on December 1, 144 on December 3.

Candidates closest to each night's median, where the timestamp steps agree with the reported gaps:

- December 1, 5:20:02 AM CT: 55 s, 63 beats, variation 36.2 ms, gaps 780 to 980 ms.
- December 1, 4:02:02 AM CT: 54 s, 65 beats, variation 36.5 ms, gaps 729 to 991 ms.
- December 3, 4:46:02 AM CT: 55 s, 69 beats, variation 20.4 ms, gaps 748 to 861 ms.
- December 3, 5:14:02 AM CT: 54 s, 70 beats, variation 20.0 ms, gaps 729 to 872 ms.

**Rationale**: a 15 second slice from the middle of one of these gives about 18 beats per night, which
fits a phone screen with readable marks.

## 3. Which values are shown?

**Decision**: the band's own beat-to-beat values for every gap and for the stretch variation. The
platform's nightly HRV stays as the number for the night.

**Alternatives considered**: detecting beats from the trace. Rejected. An earlier check gave a
variation of 317 ms against about 31 ms official, which is wrong by ten times.

## 4. How is the data shipped?

**Decision**: a script run once by hand writes one small committed file with two stretches: the green
pulse samples thinned to about 25 per second and scaled 0 to 1, the beat times as offsets from the
start of the stretch, the gaps, the night and the clock time. No user id, no absolute device
timestamps beyond the minute, no path to the export.

**Alternatives considered**: reading the export at build or run time (rejected: 246 MB, not on the
build machine, and the raw file must never be published); a chart library (rejected: the app already
draws SVG paths for the landing page).

## 5. How is it drawn?

**Decision**: server-rendered SVG inside a native `<details>` on the HRV row. No client JavaScript,
so it works from the saved offline copy and adds nothing to hydration.

**Alternatives considered**: a second dialog (rejected: a sheet on top of a sheet); bringing back the
waveform screen (rejected: cut by Adam on December 5, and the app stays at three screens).

## 6. Do the band's beat times sit on the peaks? (settled in the build, task T006)

**Decision**: on the peaks. Marks are drawn at the band's own beat times with no shift.

Checked on 16 candidate stretches across both nights: the band's beat time sits on average 2 to 25 ms
from the nearest high point of the green trace, with a spread of 22 to 80 ms. Samples are 20 ms apart,
so that is within one to four samples. A few marks on the normal night sit slightly off the top of a
pulse. They are left where the band put them.

## 7. What the two shipped stretches are

- The hard night, December 3, 4:46 AM Central: 19 beats, gaps 748 to 843 ms, variation 17.8 ms.
- A normal night, December 1, 4:02 AM Central: 17 beats, gaps 797 to 987 ms, variation 42.9 ms.

One change from the plan: the trace has a one second moving mean subtracted, so the slow rise and fall
from breathing does not hide the pulses. The source line under the view says so. Beat times and gaps
are untouched. The script is `scripts/prepare-beats.ts` and runs with `npx tsx`, not a `.mjs` file,
so it can share the tested arithmetic in `lib/beats.ts`.
