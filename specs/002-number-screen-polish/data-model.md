# Data model: A what-if you can touch

Nothing is stored. These shapes exist only while the screen is open.

## WhatIfTable

Built on the server from one night's score.

| Field | Meaning | Rules |
| --- | --- | --- |
| `real` | The night's real Heart Strain | Equals `score.heartStrain` |
| `signals` | The signals that can be switched, in lever order, each with its label | Only signals on the wrong side of normal and not near baseline |
| `results` | For each combination of switched signals, the strain | Key is the sorted signal ids joined by "+". The empty key equals `real`. A single-signal key equals that lever's text forecast |

Rules: every value is a whole number from 0 to 100. A value is never higher than `real`.

## WhatIfSelection

| Field | Meaning | Rules |
| --- | --- | --- |
| `on` | The set of signals switched to "at my normal" | Starts empty. Emptied when the sheet opens or the screen is left. Never saved |

## StateWord

| Value | When |
| --- | --- |
| `Strained` | The night's score has `strained` true |
| `Steady` | Not strained, and S under 0.5 |
| `Raised` | Otherwise |

Always worked out from the real score, never from an imagined value.
