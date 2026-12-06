# Research: A what-if you can touch, and a cleaner Number screen

## 1. Where the patterns come from

**Decision**: three patterns, each rebuilt on Vitals's own tokens.

Studied on December 5, 2026 from public App Store screenshots (a private board outside the
repository). Looked at closely: WHOOP, Oura, Bevel, Gentler Streak, Empirical Health.

- A plan whose switches move a projected result (Empirical Health) became the touchable what-if.
- One ring filling the top third with a state beside the number (WHOOP, Oura) became the larger ring
  and the state word.
- One idea per screen (Gentler Streak) became the trimmed lower half.

**Not adopted**: dark themes, several rings, and "cut your risk of heart disease" wording.

**Alternatives considered**: Mobbin (needs a paid sign-in, not used); copying a peer layout or its
code (not public, and not ours to use).

## 2. Where is the arithmetic done?

**Decision**: on the server, once. `whatIfTable(score)` returns a small table keyed by the sorted
list of switched signals. The client looks up a value.

**Rationale**: the demo night has three switchable signals, so eight entries. The most a night can
have is four, so sixteen. The scoring code stays out of the browser bundle, and the client cannot
drift from the tested arithmetic.

**Alternatives considered**: importing `strainIfNormal` into the client component (rejected: pulls
scoring code into the bundle for no gain).

## 3. What decides the state word?

**Decision**: thresholds already in `lib/score.ts`.

- "Strained" when the night's score is flagged `strained` (the same flag that starts a watch).
- "Steady" when the weighted sum S is under 0.5 (the same line the streak logic calls calm).
- "Raised" otherwise.

Words approved by Adam on December 5, 2026.

**Alternatives considered**: the ring's color bands at 34 and 67 (rejected: those are a display
choice, and a night can be flagged strained by one extreme signal while sitting under 67).

## 4. What must not move?

Read from `evals/suites/demo-e2e.ts` without editing it:

- The exact sentence "Heart Strain 72, higher than N% of other bands." must be in the page text.
- Exactly three `[data-lever]` items inside `main`, each with a study link whose text has a year and
  an effect size. The first must contain "Change this first" and "Try tonight".
- The whole text of `main`, including closed sheets, is scanned for forbidden claims.

**Decision**: the headline stays server-rendered and always shows the real number. The what-if shows
in the ring and in a line under it. This also keeps the real number on screen while an imagined one
is showing.

## 5. Motion

**Decision**: count the digits with `requestAnimationFrame` for 500 ms with an ease-out curve, and
let the existing ring transition move the arc. With `prefers-reduced-motion`, set the value at once.

**Rationale**: this is an occasional, deliberate action, so a short animation explains the change.
It is not a keyboard shortcut or a high-frequency control.
