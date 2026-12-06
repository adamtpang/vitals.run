# UI contract: the Number screen after this feature

## Unchanged, because blocking checks read them

- The `h1` sentence "Heart Strain N, higher than P% of other bands." with the real number.
- Three `[data-lever]` items in `main`. The first has `data-lever="first"`, "Change this first" and "Try tonight".
- `[data-forecast="first"]` and `[data-forecast="next"]` text forecasts.
- `[data-how-open]` on the number, opening `[data-how]`.
- `[data-coach-open]` and the tab bar.

## New

| Marker | What it is | Notes |
| --- | --- | --- |
| `[data-whatif]` | The ring area | `data-whatif-state="real"` or `"imagined"` |
| `[data-whatif-value]` | The number shown in the ring | Real strain when no switch is on |
| `[data-state-word]` | Strained, Raised or Steady | Hidden while imagined |
| `[data-whatif-line]` | "If overnight HRV were at your normal. Arithmetic on this night, not a promise." | Present only while imagined. Polite live region. Height reserved |
| `[data-whatif-switch="<signal>"]` | One per switchable lever, text "At my normal" | `role="switch"`, `aria-checked`, at least 44 by 44 |
| `[data-notes]` | The grouped small notes | After the coach button |

## Rules

- With exactly one switch on, `[data-whatif-value]` equals the "to" number in that lever's text forecast.
- With all switches off, the screen is identical to its first render.
- Opening the sheet turns every switch off.
- Order in the lever column: levers, coach button, notes.
- At 390 by 844 the top of `[data-lever="first"]` is above the bottom of the viewport on first render.
