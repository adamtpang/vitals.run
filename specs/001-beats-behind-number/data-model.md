# Data model: The beats behind the number

All of it is fixed data prepared ahead of time. Nothing is stored at run time.

## RecordingStretch

One short piece of one night's pulse recording.

| Field | Meaning | Rules |
| --- | --- | --- |
| `night` | The morning the night ended, as a date | Must be a night the profile has a score for |
| `label` | What the user reads, for example "The hard night, Dec 3" | Plain words, no id |
| `clock` | Local time the stretch starts, to the minute | Central Time |
| `seconds` | Length of the stretch | Between 8 and 20 |
| `hz` | Samples per second after thinning | About 25 |
| `samples` | Green pulse values scaled 0 to 1 | Real samples only, never generated |
| `beats` | For each beat: offset in ms from the start, and the gap in ms to the previous beat | From the band's beat-to-beat file. At least 8 beats. Unbroken run |
| `stretchVariation` | Variation between beats in this stretch, in ms | Worked out from `beats`, labeled "this stretch" wherever shown |

Must not contain: user id, name, email, device id, file path, full-precision device timestamps.

## NightPair

| Field | Meaning | Rules |
| --- | --- | --- |
| `hard` | RecordingStretch for the scored night | Required |
| `normal` | RecordingStretch for the comparison night | Optional. If missing, the hard night shows alone and the view says so |
| `source` | One sentence: whose band, which dates, how many beats were read in total | True at the time of writing |

## Where it attaches

The demo profile carries one optional NightPair. A profile without one has no beat view. Nothing in
scoring reads it.
