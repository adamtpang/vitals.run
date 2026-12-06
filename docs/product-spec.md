# Vitals product spec

Build this. The app is not in the repo yet. When you finish, the site at vitals.run is this product and nothing from the previous project.

Product name: **Vitals**. Tagline: **Heart disease is silent until it isn't.**

Public name on every screen is Vitals. The pitch notes in `slides-outline.md` still say "Silent Strain". Do not use that name in the UI.

## 1. Event and what "done" means

SHP x Sensor Bio "Hack the Waveform", Austin, team 19. Devpost submission needs this GitHub repo. Submissions are due Sunday, December 6, 2026, 4:00 PM CT. The live demo is a 3 minute pitch plus 2 minute Q&A for VC and founder judges, decided by majority vote.

Judging, from `docs/context/judging-and-rules.md`:

- Inventive: is it new?
- Innovative: does it solve a real user problem?
- Health outcome: could it improve or save lives?

Kickoff slide 3 also asks for a new use of the Sensor Bio SDK, data that is fun to collect or show off, something that could help health, and a demo worth filming. Hashtag: `#HackTheWaveform`.

### Read these, in order

1. This file. What to build.
2. `docs/context/winning-plan.md`. Acceptance criteria for the 3-minute demo and the judging checklist. If that file and this spec disagree about what the pitch shows, follow `winning-plan.md`, except the phone buzz. Signal Studio allows only 2 alerts per user for the life of the rule, so the buzz in the pitch is this app's own Web Push (section 10). Signal Studio is a secondary panel. Follow this file for the math, the API, and the safety rules.
3. `docs/evals.md`. What perfect means. `npm run evals` is the gate.
4. `docs/context/README.md`. Index of the background.

| File | Use it for |
| --- | --- |
| `docs/context/heart-evidence.md` | Effect sizes, citations, and the strain model |
| `docs/context/heart-landscape.md` | What already exists, and the steal list |
| `docs/context/reel-transcript.md` | The generic clinic-form project the pitch contrasts with |
| `docs/context/platform-data.md` | Live API results, export columns, raw PPG and IBI, SDK token flow, which granularity values work |
| `docs/context/api-sdk.md` | Endpoint reference and source tags |
| `docs/context/data-access.md` | What the kickoff materials promised about access |
| `docs/context/judging-and-rules.md` | Criteria, schedule, Sunday 4:00 PM CT deadline |
| `docs/context/kickoff-deck.md` | Slide text, including slide 3 and slide 7 |
| `docs/context/kickoff-transcript.md` | Platform overview video, not the live kickoff talk |
| `docs/context/slides-outline.md` | Earlier pitch beats. The on-screen name is Vitals |
| `docs/context/competitor-gap-analysis.md` | Why levers, the room, and alerting are the gap |
| `docs/context/strategy.md` | A judgment about the criteria, not a fact sheet |
| `docs/context/ideas.md` | Earlier ideas. Vitals is the product |
| `docs/context/event.md` | Dates and the wellness-device boundary |
| `docs/context/winning-plan.md` | The demo story and the checklist below |
| `docs/evals.md` | Suites, thresholds, and `npm run evals` |

### Acceptance criteria

The pitch in `winning-plan.md` is the test. A build is not done until someone can perform it on a phone, with Wi-Fi off, using fixtures:

1. Land on vitals.run. Tap "See your heart score." One tap opens the score. Fixture copy is exactly: "Heart Strain 72, worse than 80% of the room." The top of that screen is three ranked levers, each with a citation chip (study, effect size). No chart above the levers.
2. The coach prescribes a 48-hour protocol from those levers. Exactly four checkboxes a day. The pitch shows the coach for about 10 seconds. It cites the supplied studies and does not diagnose.
3. The experiment view is the hero of the pitch. Friday baseline versus Saturday and Sunday mornings. Heart Strain, resting HR, HRV (RMSSD), and sleep, with adherence beside the days. The line a presenter can say: "I did what it said, here's what my heart did."
4. Waveform replay. Prefer the builder's own export when a local file is present. The phone buzz is a Web Push from this PWA, fired on cue by the hidden demo trigger. A secondary panel says the sponsor platform can alert too.
5. Room board: anonymous wearers, the percentile spread, and the #1 lever across the room.
6. Installable PWA, one typeface, fast. Airplane mode still shows the fixture screens. The buzz itself needs the installed app online. Keep a screenshot if it does not arrive.

Judging checklist, from the same file. Unweighted. Majority vote after 3 minutes plus 2 minutes of questions.

| Criterion | What the build must make obvious |
| --- | --- |
| Inventive | Levers ranked by published effect sizes, a 48-hour self-experiment, and an alert that actually fires on stage. A score alone does not pass. |
| Innovative | The screen answers "what should I do tonight?" The room board shows the same idea for everyone else. |
| Health outcome | Each lever links to an outcome study in `heart-evidence.md`: resting HR about 15% higher CVD risk per +10 bpm, lowest HRV quartile HR 1.56, irregular sleep HR 1.26, 7,000 steps HR 0.75. |

Slide 3 is covered when the demo uses the org API, a raw PPG replay, and the app's own alert; shows the Dec 1 to Dec 3 recovery crash, the waveform, and the room; and can be filmed, including the before/after and a phone buzz from Web Push.

### Build order

Deadline: Sunday, December 6, 2026, 4:00 PM CT. Do the list in this order. The loop in `CLAUDE.md` picks the next fix from `npm run evals`. Later features wait until the harness suites pass.

0. Eval harness (`docs/evals.md`). Suites `scoring`, `privacy`, and `alerts` run before any screen. `npm run evals` writes `evals/scorecard.json` and prints the table. Do not weaken a threshold to go green.
1. Scoring engine, citations, and unit tests (section 6).
2. Fixtures, including the scripted "Heart Strain 72" morning and the room of anonymous bands (section 7).
3. Landing page at `/` with the "See your heart score" button, plus `/demo` and `/p/[token]` (sections 4 and 12). This is part of the build, not a follow-up.
4. Score home: three levers with citation chips, then the Heart Strain sentence (section 5).
5. Four-item protocol, server-side check-ins, and the experiment chart (section 8). This is the pitch hero.
6. PWA manifest, icons, service worker, dark layout, phone and 1280px layouts. Confirm airplane mode for the screens.
7. P1: Web Push, the scheduled strain check, and the hidden demo trigger (section 10). Do this before the room board and the coach. The Sunday buzz depends on it. The steal list below does not move this step.
8. Steal list, after the experiment view and still before the room board. Details in "Steal list (from heart-landscape.md)".
   a. Resting HR context line versus the Apple Heart and Movement age and sex tables. Cite the source.
   b. Pre/post effect size on the experiment screen, with plain-language small, medium, or large, and an honest "one weekend, n=1" note.
   c. PPG validation against ECG on BIDMC and PPG-DaLiA. Quote numbers only from the run that wrote `evals/validation.json`.
   d. "Take this to your doctor" handoff. Name the AHA PREVENT calculator. Say we do not measure blood pressure or cholesterol.
   e. Recall-first alert framing. Replay the strain rule over the room's history and report how often it would have flagged a strained night.
   Stretch, not this numbered list: a pulse-shape panel labeled "exploratory, not blood pressure", and an NHANES steps percentile.
9. Room board, including the #1 lever tally (section 11).
10. Waveform replay, then the secondary Signal Studio panel (sections 10 and 13).
11. Coach chat. The protocol and the short explainer must already work with no API key (section 9).
12. README env notes, token script, and a Vercel deploy to vitals.run only after this app is what `main` contains.

The native iOS app in section 18 is a stretch. Do not start it until 1 through 7 work on a phone.

Done means:

- `npm test` passes, including the scoring tests in section 6.
- `npm run evals` exits 0. Every blocking suite in `docs/evals.md` is at its threshold.
- `npm run build` succeeds.
- The app runs on synthetic fixtures with no API key.
- The PWA is installable (manifest, icons, service worker).
- README lists env vars, the fixture/live switch, the Vercel deploy to vitals.run, and how token links are minted.
- A presenter can do the Sunday demo in section 14 on a phone and on a projector with the network off, and the same screens fill from the live API when the switch is on.

## 2. Safety

Vitals is a wellness strain index based on published population associations. It is not a medical device, not a diagnosis, and not a validated cardiovascular risk score.

Say "overnight strain" and "worth a check-in". Do not say heart attack risk, diagnosis, detection, or "your arteries". The waveform view makes no stiffness, pulse-wave velocity, or disease claim. `heart-evidence.md` section 9d is why: a finger PPG stiffness index did not predict events in UK Biobank.

Every screen has this footer, in these words:

> Wellness strain index based on published population studies. Not a medical device. Not a validated risk score. Not a diagnosis. See a clinician for symptoms.

The coach uses the same boundary (section 9).

Privacy, because this repo is public and judges will open it:

- No participant names, emails, birthdays, or raw exports in git, logs, or the client bundle.
- The room board is anonymous.
- Personal pages use unguessable tokens. The token-to-person map is server-side and gitignored.
- The only real series allowed in a committed fixture is the presenter's own daily row already printed in `platform-data.md` (recovery, sleep score, activity, steps, calories, HRV, resting HR, respiratory rate). Do not attach a name or an email to it.
- Do not call any Sensor Bio write API. Read endpoints only. Alerts this app sends are Web Push, not Sensor Bio notifications. The Signal Studio panel is a picture of their rule, not a call that creates one.

UI copy is plain words. No em dashes.

## 3. Stack

- Next.js App Router, TypeScript, Tailwind. Mobile-first.
- Installable PWA: web app manifest, 192 and 512 icons, a service worker that caches the app shell only. Do not cache `/api/*` or personal pages.
- Deploy on Vercel. Domain: vitals.run.
- Charts that stay smooth on a phone and read from the back of a room. Prefer a small dependency (one chart library) over a hand-rolled canvas, unless the ring and the waveform are custom SVG.
- Scoring is pure TypeScript in `lib/score.ts`, with no network imports, so unit tests do not need a server.
- AI coach: Vercel AI SDK through AI Gateway. The model id comes from `VITALS_COACH_MODEL`. The protocol must still render if the model is unconfigured.
- Data: server-side only. The browser never sees `SENSORBIO_API_KEY`.

Suggested layout once the app exists:

```
app/page.tsx                 landing
app/demo/page.tsx            visitor demo profile
app/p/[token]/page.tsx       personal shell (home, experiment, coach, alerts, wave)
app/room/page.tsx            anonymized board
app/onboarding/page.tsx      how pairing works
app/api/checkin/route.ts
app/api/coach/route.ts
app/manifest.ts
lib/score.ts
lib/score.test.ts
lib/citations.ts
lib/protocol.ts
lib/fixtures.ts
lib/sensorbio.ts
lib/checkins.ts
lib/heart-basics.ts
public/sw.js
public/icons/
scripts/mint-tokens.ts
```

Personal subviews can be routes under `/p/[token]/...` or panels in one page. The projector demo must reach each of them in one or two taps.

## 4. Landing page

vitals.run is a lead magnet, not a dashboard.

Hero, in this order:

1. Eyebrow: Hack the Waveform
2. Headline: Heart disease is silent until it isn't.
3. One sentence: Your band already measures the signals large studies tie to heart health. Vitals ranks the few changes that matter for you.
4. Primary button: **See your heart score**
5. Text link under it: I have a participant link

The button goes to `/demo` for a visitor. The text link goes to a short form that accepts a pasted token link or a token and routes to `/p/<token>`. A bad token shows "That link is not active" and offers the demo. Do not reveal whether a token once existed.

Keep the hero short. Below it, three quiet points and the disclaimer:

- Three levers, each tied to a published study.
- A Heart Strain number against the room.
- A 48-hour experiment: four daily checkboxes and a chart.

No account system. No email capture.

## 5. Score home

The experiment view (section 8) is the hero of the pitch. This screen is the opening tap. Ranked levers come first. No chart on this screen.

1. **Your #1 lever.** Largest estimated impact. Huge type. Plain-words why. A citation chip: short study name, effect size, DOI link.
2. Lever 2 and lever 3, same structure, visually smaller. Same kind of chip.
3. Then the strain line, in this shape: "Heart Strain 72, worse than 80% of the room." Heart Strain is `100 - HeartScore` (section 6.3). Higher strain is worse. In fixture mode the seeded morning makes that sentence exact. In live mode use the computed numbers in the same sentence. Do not hardcode 72 when the data source is live.
4. A one-line streak state when one exists: "Watch" or "Check in with someone" (section 10).

Impact of metric i on night t:

```
impact_i = z(p, i, t) * ln(HR_i)
```

`z` and `HR_i` are defined in section 6. Rank by impact, descending. Break ties by weight. Show the top 3 with `z > 0`. If fewer than three metrics are adverse, show only those, and fill the rest with the highest-weight metrics labeled "Near your baseline".

Do not hardcode sleep as the top lever. Compute it. For the presenter's row, low HRV and a higher resting heart rate are the likely leaders, and their actions are still a sleep-and-easy-day protocol (section 8). That is what the pitch shows.

Each lever card:

- Name in plain words (Resting heart rate, Overnight HRV, Sleep length, Sleep timing, Overnight oxygen, Breathing rate, Steps, Nighttime heart-rate drop).
- Why, one or two sentences, from the citation's direction of effect. No new numbers beyond `citations.ts`.
- Study line: short author-year, linked to the DOI.
- Action: the concrete line from section 8.

On a phone, stack levers above the ring. At 1280px and up (the projector), put the three levers on the left and the ring plus percentile on the right, with the #1 lever about twice the type size of the others.

## 6. Scoring engine

Implement the model in `docs/context/heart-evidence.md` section 2. That file is the source for hazard ratios, quality factors, floors, and flags. The mapping from strain to a 0 to 100 Heart Score is an engineering choice and must be labeled as one in the UI ("Higher is calmer. This scale is ours, not a published risk score.").

### 6.1 Personal baseline

For person p, metric i, night t, using only nights before t:

- Need at least 3 prior nights that have this metric, else this metric is missing (strict mode).
- Baseline `b` = median of those values (the prior 14 nights if more exist).
- Spread `s` = 1.4826 * MAD, where MAD is the median of absolute deviations from `b`.
- Floor `s` at `s_floor` so a very steady person is not flagged for noise.

```
z = d_i * (x - b) / max(s, s_floor)
z = clip(z, 0, 3)
```

`d_i` is +1 when higher is worse and -1 when lower is worse. Only the adverse direction counts. A better-than-baseline night contributes 0, not a negative.

| Metric | Value | d | Adverse | s_floor |
| --- | --- | --- | --- | --- |
| Resting HR | sleep resting heart rate, bpm | +1 | up | 2 bpm |
| HRV | natural log of sleep RMSSD, ms | -1 | down | 0.10 log units |
| SpO2 | share of sleep SpO2 readings under 90%, percent | +1 | up | 1 percentage point |
| Resp rate | mean sleep respiratory rate, breaths/min | +1 | up | 0.5 |
| Sleep duration | asleep minutes | -1 | down | 30 min |
| Sleep regularity | absolute shift of sleep onset vs baseline, minutes | +1 | up | 30 min |
| Steps | daily steps | -1 | down | 1000 steps |
| HR dip | (day mean HR - sleep mean HR) / day mean HR | -1 | smaller drop | 0.02 |

HRV is log-transformed before the median and the MAD. The floor is in log units.

Sleep efficiency and PPG shape have weight 0. Do not put them in the score. The waveform screen is separate and makes no risk claim.

If the API only has a nightly SpO2 average and not the share under 90%, drop SpO2 for that night. Do not invent a hypoxic burden. If sleep duration is missing, drop it. The presenter's printed row has a sleep score, not minutes. Plot the sleep score on the experiment chart and label it "Sleep score". Do not pretend it is hours.

### 6.2 Weights

```
raw_i = ln(HR_i) * q_i
w_i = raw_i / sum(raw)
```

Use these inputs. `HR` for steps is `1 / 0.75` exactly (the inverse of the protective hazard ratio).

| Metric | HR | q | Rounded w in the memo |
| --- | --- | --- | --- |
| Resting HR | 1.15 | 1.00 | 0.081 |
| HRV | 1.35 | 1.00 | 0.175 |
| SpO2 under 90% | 1.34 | 0.50 | 0.085 |
| Resp rate | 1.57 | 0.50 | 0.132 |
| Short sleep | 1.16 | 1.00 | 0.087 |
| Sleep irregularity | 1.26 | 0.75 | 0.101 |
| Low steps | 1/0.75 | 1.00 | 0.168 |
| Blunted HR dip | 1.80 | 0.50 | 0.171 |

The formula is the source of truth. The rounded column is the memo's table (it sums to 1.000 by rounding). Tests should check the formula and `sum(w) = 1`, and that each weight is within 0.002 of the rounded column.

If a metric is missing that night, drop it and renormalize the remaining weights. If fewer than 4 of the 8 metrics are present, do not score that night.

### 6.3 Strain and Heart Score

```
S = sum_i w_i * z_i
```

After renormalizing, S is 0 when nothing is adverse and 1 when every available metric is 1 SD adverse. S is at most 3.

```
HeartScore = clamp(0, 100, round(100 * (1 - min(S, 1.5) / 1.5)))
```

So S = 0 is Heart Score 100, S = 0.75 is 50, S >= 1.5 is 0. Say in the UI that this stretch is a display choice.

The opening screen shows Heart Strain, not Heart Score:

```
HeartStrain = 100 - HeartScore
```

Heart Strain 72 means Heart Score 28. "Worse than P% of the room" means P% of the other scored bands have a strictly lower Heart Strain. Fixture seed: the presenter plus 20 anonymous bands, 16 of those 20 with lower strain, so the line is exactly "Heart Strain 72, worse than 80% of the room."

### 6.4 Flags

- Strained night: `S >= 0.75`, or any two available metrics with `z >= 2`.
- Streak watch: 2 strained nights in a row. Copy: "Two hard nights in a row."
- Streak nudge: 3 strained nights in a row. Copy: "Three hard nights. Worth a check-in with someone you chose."
- Clear the streak after 2 nights with `S < 0.5`.
- A missing night breaks the streak.
- Do not fire the nudge copy until that person has 5 scored nights. You may still show the watch state.
- Strict baseline needs 3 prior nights for a metric. Tests use strict mode only.

### 6.5 Citations file

`lib/citations.ts` exports a typed array. Every number on screen comes from here, not from a string in a component. Fields: `id`, `metric`, `authors`, `year`, `journal`, `doi`, `href`, `hr`, `hrLabel`, `population`, `caveat`, `q`.

Seed it from `heart-evidence.md` section 1, at least the rows the weights use (1, 2, 3b, 4, 4c, 6, 7, 8) plus the waveform caution (9d) so the wave screen can link it. DOI links use `https://doi.org/<doi>`.

### 6.6 Tests

`npm test` runs Vitest on `lib/score.test.ts`. Cover at least:

- Weights match section 6.2 and sum to 1.
- z clips to [0, 3]. A 10 SD adverse value does not exceed 3.
- A favorable shift (resting HR below baseline, HRV above baseline) gives z = 0.
- HRV uses the log before the median.
- Missing metric is dropped and weights renormalize.
- Fewer than 4 metrics yields no score.
- Fewer than 3 prior nights yields no score in strict mode.
- All z = 0 gives S = 0 and Heart Score 100.
- All z = 1 gives S = 1 and Heart Score 33.
- S = 0.75 gives Heart Score 50. S = 3 gives 0.
- Strained when S >= 0.75.
- Strained when two metrics have z >= 2 even if S < 0.75.
- Three strained nights set the nudge streak. A gap night resets it.
- Two following nights with S < 0.5 clear it.
- Lever rank follows `z * ln(HR)`, not the raw z.
- Heart Score is always an integer from 0 to 100.
- Heart Strain equals 100 minus Heart Score. Strain 72 equals score 28.

## 7. Data layer

Two sources, chosen by `VITALS_DATA_SOURCE`:

- `fixture` (default): committed synthetic data plus the presenter series below. No network.
- `live`: server-side reads from `https://api.sensorbio.com` with header `Authorization: APIKey <SENSORBIO_API_KEY>`.

Live HTTP must be HTTP/2. Sensor Bio rejects HTTP/1.1 with status 464. Node's default fetch is not enough. Use undici with HTTP/2 enabled, or the Python client in `sensorbio/` (`httpx` with `http2=True`). On 464, fail with "The API refused HTTP/1.1. Retry over HTTP/2." Do not retry in a loop.

Read endpoints, confirmed in `platform-data.md` and detailed in `api-sdk.md`:

- `GET /v1/organizations/users` (server only; never send this payload to the browser)
- `GET /v1/device-info?user_id=`
- `GET /v1/biometrics?user_id=&last-timestamp=&limit=` (page size 50, follow `links.next`)
- `GET /v1/sleep?user_id=&date=`
- `GET /v1/sleep/details/day`
- `GET /v1/scores?user_id=&date=`
- `GET /v1/scores/recovery/details`
- `GET /v1/step/details` and `GET /v1/steps`
- `GET /v1/activities`

`resting_bpm` on biometric rows was 0 for the presenter. Use the daily resting HR from scores or sleep metrics, not that field. Timestamps: biometric `timestamp` is Unix milliseconds. Sleep `start_timestamp` / `end_timestamp` have been observed as Unix seconds. Handle both (`api-sdk.md`).

Cache successful GETs in memory for 60 seconds, keyed by path, query, and user id. Never log the key, names, or emails.

The browser receives only what a screen needs: scores, lever cards, daily series, anonymous room rows, waveform samples. Strip `name` and `email` before the response leaves the server.

### Fixtures

Label every fixture path with a visible "Sample data" chip, except a live response.

`lib/fixtures.ts` includes:

1. **Presenter series** (real daily aggregates already published in `platform-data.md`, no name in the UI). Use these exact numbers:

| Date | Recovery | Sleep score | Activity | Steps | Calories | HRV ms | RHR | Resp |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Nov 29 | | | 7 | 1238 | 36 | | | |
| Nov 30 | 60 | 100 | 16 | 2441 | 70 | 45 | 66 | 13.6 |
| Dec 1 | 70 | 92 | 8 | 1215 | 39 | 50 | 61 | 13.7 |
| Dec 2 | 50 | 99 | 57 | 10798 | 295 | 29 | 64 | 14.7 |
| Dec 3 | 28 | 74 | 20 | 4055 | 112 | 25 | 71 | 15.3 |
| Dec 4 | 70 | 95 | 12 | 1474 | 45 | 30 | 62 | 13.4 |

2. **Illustrative Dec 5 and Dec 6**, used only when live data for those dates is absent, so the stage still has an ending. Move halfway from the Dec 3 values back toward Dec 1 for HRV, RHR, and sleep score (HRV 38 then 44, RHR 66 then 63, sleep score 83 then 90). Caption on those two points: "Illustrative, not a live sync." Live data replaces them and removes the caption.

3. **Room fixture** for the acceptance sentence: the presenter (Heart Strain 72) plus 20 anonymous bands, 16 of them with lower strain. Labels are "Band 7", never names. Seed the list so it does not shuffle between reloads. Live mode replaces this with computed strains and drops identifiers.

4. **Long synthetic wearer** inside the unit tests only, with 20 nights, so streak tests do not depend on the short presenter series.

5. **Waveform**: if a raw PPG CSV exists at `data/ppg.csv` (gitignored), replay it. Otherwise ship a clearly labeled sample generated in the same spirit as `sensorbio/fixtures/synthetic/ppg.csv` (a sine-like pulse, not a person). Also offer a "PhysioNet sample" mode that fetches one short BIDMC PPG segment at build or first request from `https://physionet.org/content/bidmc/1.0.0/`, cached in `data/` locally and not committed if the download includes more than a few seconds. If the download fails, keep the synthetic sine and say "Sample wave, not a recording from this room. PhysioNet BIDMC is the backup source."

The Python package's `sensorbio/fixtures/` zip is a synthetic export for the client tests. It is not the app fixture. Do not present it as a person's recording (`META.txt` says so).

### Presenter streak when the baseline is short

Strict mode cannot score Dec 1, because there are not 3 prior HRV nights. The pitch still needs Dec 1 to Dec 3 on screen.

- Always plot the raw HRV, resting HR, and sleep score for those dates.
- Add a demo timeline, separate from strict `lib/score.ts`, used only when the scored-night count is under 3: if HRV falls by at least 10 ms and resting HR rises by at least 5 bpm across three calendar days, show the check-in state with the caption "Short baseline: this flag follows the three-day move in these numbers, not a 14-night median."
- When live history is long enough for strict mode, hide that caption and use only the engine.

Do not invent 14 nights of history.

## 8. The 48-hour experiment

This is the core loop and the hero of the pitch. The builder runs it across Saturday and Sunday morning and shows it on stage.

The coach prescribes a short daily protocol from the top levers. The prescription is deterministic in `lib/protocol.ts` so the stage works with the model offline. The coach may explain it in the 10-second pitch beat. The coach may not invent extra items.

Map levers to actions. Deduplicate. Show exactly four checkboxes a day, taking the first four matches in this order:

| Priority | When it applies | Action id | Line |
| --- | --- | --- | --- |
| 1 | Sleep duration, sleep regularity, or HRV | `lights-out` | Lights out by 10:00 PM |
| 2 | Sleep duration, sleep regularity, or HRV | `wake` | Same wake time, within 30 minutes |
| 3 | Steps | `steps` | 7,000 easy steps |
| 4 | Steps or resting HR | `no-hard` | No hard training |
| 5 | Resting HR, HRV, or resp rate | `no-late` | No late alcohol, and no caffeine after 2:00 PM |
| 6 | Any scored night | `wear` | Wear the band overnight |

If the top levers match nothing, the four lines are `lights-out`, `wake`, `steps`, and `wear`.

### Check-ins

Each action is a checkbox per calendar day in America/Chicago. Checking is instant and optimistic in the UI, then confirmed by the server.

`POST /api/checkin` body: `{ token, date: "YYYY-MM-DD", itemId, done }`.
`GET /api/checkin?token=&from=&to=` returns the days and items.

Store server-side, keyed by token:

1. If `KV_REST_API_URL` and `KV_REST_API_TOKEN` are set, use Vercel KV.
2. Else write `data/checkins/<token>.json`, which is gitignored. This is the local dev store. On Vercel the disk is ephemeral, so production without KV must not pretend the write will survive a new instance.
3. If the server store errors, keep the toggle in `localStorage` and show "Saved on this phone only". The Sunday demo still works. The happy path is KV.

Adherence for a day is items checked divided by items prescribed.

### Experiment view

Must be obvious on a projector.

- Title: 48-hour experiment.
- Exactly four checkboxes for Friday, Saturday, and Sunday (Dec 4, Dec 5, Dec 6). Saturday and Sunday are the mornings the presenter compares with Friday.
- The chart's main line is Heart Score (higher is calmer), plus resting HR, HRV in RMSSD milliseconds, and sleep score. Mark the personal baseline where the engine has one.
- Under each day, adherence as a percent, beside the metrics. This is the "I did what it said" view.
- Shade Dec 1 to Dec 3 as the earlier recovery crash (HRV 50 to 25 ms, resting HR 61 to 71, recovery 70 to 28). Shade Friday as the baseline and Saturday and Sunday as the experiment.
- If Saturday or Sunday have no live rows yet, use the illustrative points from section 7 and caption them "Illustrative, not a live sync."
- If the experiment does not move, say so in one honest line: "One weekend. Here is the longer trend." Do not invent a drop or a recovery.
- Small multiples so a judge can see the raw signals, not only the score.

The home screen links here with "Start the 48-hour experiment".

## 9. AI coach

Removed as its own screen on Dec 5 at Adam's call. The coach screen's address now leads to the number screen, and the first lever carries the "why". The scripted replies in `lib/coach.ts` and their eval stay.

Back the same evening as a sheet on the number screen ("Ask the coach"). `POST /api/coach` answers with Claude Haiku 5.5 through the Anthropic SDK when `ANTHROPIC_API_KEY` is set (not the AI Gateway named in section 4). The model is given one night's numbers, the what-if arithmetic, the plan and the cited studies, built on the server from the link token. It is never given a name, an email, a user id or the token. Medical questions are answered with the fixed clinician text before any model call. A refusal or a reply that breaks a wording rule also returns the clinician text. No key, an error, a timeout or the daily cap (1,500 model answers) returns the scripted reply. Each answer is labeled as written by a model or scripted.


Supporting feature. The pitch shows it for about 10 seconds, then returns to the experiment. A panel is enough. Do not let the chat become the demo.

Vercel AI SDK with AI Gateway. Model from `VITALS_COACH_MODEL`. If no gateway credentials, hide the chat input and show the deterministic protocol plus the explainer in `lib/heart-basics.ts`. Copy: "Coach chat is off in this build. The protocol above is the plan."

The system prompt includes:

- The user's latest metrics, Heart Score, top levers, citations (id, author-year, HR label, DOI), and today's protocol.
- The explainer below, which the model must stay consistent with.
- It may only name studies that appear in the citations payload. If it wants another study, it says it does not have that paper in front of it.
- Wellness framing. It does not diagnose, does not estimate a personal risk percent, and does not tell the user to start or stop a medicine.
- If the user mentions chest pain, fainting, severe shortness of breath, or a symptom they are worried about, the reply tells them to contact a clinician or emergency care and does not coach through it.
- Plain words. No em dashes. Short answers.

Canonical explainer, store as `lib/heart-basics.ts` and show a shortened version on the coach screen:

> Over many years, the arteries that feed the heart can collect fatty deposits. The inner lining gets irritated. Immune cells move in. A plaque forms. Most of that time there is no feeling. A heart attack is usually a tear in a plaque plus a clot, or a narrowed artery that cannot meet demand. A wrist band cannot see plaque. What it can see are signals that, in large groups of people, have lined up with more cardiovascular events: a higher resting heart rate, lower heart rate variability, short or irregular sleep, low daily steps, and more time at low overnight oxygen. Vitals weights those signals by the size of the published association, compares you to your own recent normal, and points at the few habits tied to the signals that moved. That is a strain index, not a picture of your arteries.

Cite on screen from `citations.ts` when the explainer names a result. The five headlines to have ready, all from `heart-evidence.md`:

- Resting HR: about 15% higher CVD risk per +10 bpm (Aune 2017, 87 studies). DOI 10.1016/j.numecd.2017.04.004
- Low HRV: lowest vs highest SDNN, first CVD event RR 1.35 (Hillebrand 2013). DOI 10.1093/europace/eus341. Closest RMSSD mortality HR 1.56 (Jarczok 2022). DOI 10.1016/j.neubiorev.2022.104907
- Short sleep: CVD RR 1.16 (Itani 2017). DOI 10.1016/j.sleep.2016.08.006
- Steps: 7,000 vs 2,000, CVD incidence HR 0.75 (Ding 2025). DOI 10.1016/S2468-2667(25)00164-1
- Overnight hypoxia is a proxy only. Do not lead with it.

## 10. Alerts (P1: our own Web Push)

Signal Studio caps a rule at 2 alerts per user for the life of that rule. That is too few for a weekend of checks plus a live demo, so Vitals sends its own alerts. Web Push from the installed PWA is the path. iOS 16.4 and later delivers Web Push to a Home Screen PWA. The pitch phone must be installed to the Home Screen before the demo, on iOS 16.4 or newer, with notifications allowed.

There is no lifetime cap on these pushes. Do not copy the platform's cap of 2.

### 10.1 The strain rule

`lib/alerts.ts`, unit tested, separate from the 0 to 3 strain score. A night alerts when any one of these is true. Compare with that person's own baseline (section 6). If there are fewer than 3 prior nights, use the median of the nights you do have and mark the alert "short baseline".

- Resting heart rate more than 15% above baseline.
- Nocturnal HRV (RMSSD) more than 30% below baseline.
- Sleep duration under 6.5 hours. If the row has a sleep score and not minutes, skip this clause. Do not treat the sleep score as hours.
- The 3-night streak nudge from section 6.4 (three strained nights in a row).

Daily aggregates count as the whole night. Do not wait for an hour of raw samples the nightly row does not contain.

Scheduled job: a Vercel Cron, every 15 minutes, `GET /api/cron/alerts`, authorized with `CRON_SECRET`. The handler reads the Sensor Bio API (HTTP/2, read-only), runs this rule, and sends Web Push. At most one push per token per local day (America/Chicago) for a scheduled run, so the 15-minute poll does not repeat. A later day may push again. No lifetime cap.

Push copy is one sentence, wellness only: "Hard night on the band. Your top lever is ready." No names, no diagnosis.

### 10.2 Web Push

- VAPID. `VAPID_PUBLIC_KEY` goes to the browser. `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` stay on the server. Never commit them.
- Service worker handles `push` and `notificationclick`. The click opens that person's token page.
- Ask for permission from a button tap ("Allow check-in alerts") after the app is installed. Explain the iOS steps on that screen in one line: Home Screen, iOS 16.4 or newer, then Allow.
- Store subscriptions in Vercel KV, or in gitignored `data/push/<token>.json` for local dev. Key by token. Do not store names or emails.
- If VAPID keys are missing, the button says "Alerts are off in this build" and the rest of the app still runs.

### 10.3 Demo trigger

The Sunday buzz is on cue, not whenever the cron happens to be true.

Hidden control, not in the nav and not on the landing page. A route `/admin/cue` with one button, "Send the check-in". The page asks for the admin token and keeps it in `sessionStorage` only. `POST /api/alerts/demo` requires `Authorization: Bearer <VITALS_ADMIN_TOKEN>`. A wrong token gets a generic 404. The handler sends one Web Push to the presenter's subscription immediately, ignoring the once-a-day limit. It does not call Sensor Bio. Fixture mode may deliver the same payload to a local demo subscription so a rehearsal works without the org key.

If the push does not arrive, the presenter still has the experiment chart. Take one screenshot of a successful rehearsal as backup.

### 10.4 Signal Studio panel (secondary)

Keep a quiet panel titled "The sponsor platform can do this too." It is not the buzz. Do not create, pause, edit, or fire a Signal Studio rule. Do not call a Sensor Bio write API.

Show their rule, read-only, from `winning-plan.md`:

- Name: Vitals strain streak (demo)
- Who: one wearer. No name on screen.
- Logic ANY: resting HR more than 15% above baseline, nocturnal HRV more than 30% below baseline, sleep under 6.5 hours, held 1 hour.
- Delivery: push and SMS to the phone already registered on the platform. The app cannot type in a different number.
- Daily, lifetime cap 2 per user, quiet hours 22:00 to 07:00.
- Status from `VITALS_ALERT_STATUS`, default `configured`. Allowed words: `configured`, `paused`, `armed for demo`. The app does not change the platform.
- One line under the status: their cap is 2 for the life of the rule, which is why Vitals sends its own alerts.

The in-app streak copy still uses section 6. Label the model rule and the platform rule so a judge can tell them apart.

## Steal list (from heart-landscape.md)

Borrow these. Do not train a model on the Kaggle UCI heart table. Do not wait on credentialed datasets. Do not claim blood pressure, atrial fibrillation, or a diagnosis from PPG. The reel transcript in `reel-transcript.md` is the foil: a clinic form and a classifier. Our contrast is one line: "A form that guesses from a clinic visit, versus your own heart, measured every night."

Web Push stays P1 (build order step 7). These items sit after the experiment view and before the room board.

a. **Resting HR context line.** On the score home, under resting heart rate, one sentence: the person's resting HR compared with the published Apple Heart and Movement average for their age band and sex. Hardcode the small lookup from `heart-landscape.md` section 2 (men 65.5 bpm at 18 to 19, down to 57.8 at 80 to 89; women 66.8 at 18 to 19, 68.9 and 68.3 at 30 to 49, 61.6 at 80 to 89). Label it "Apple Watch wearers, n=207,609, Jan 2021 to Feb 2025" and link [the 2026 trends page](https://appleheartandmovementstudy.bwh.harvard.edu/heart-health-trends-2026/). If age or sex is missing, hide the line. Call it a rough yardstick, not a clinical reference. About an hour. Strengthens Innovative.

b. **Pre/post effect size.** On the experiment screen, compare protocol days (Saturday and Sunday) with the baseline window. Show the change in plain units (bpm, milliseconds, sleep score or minutes) and a label: small, medium, or large. Use a paired difference divided by the baseline spread (Cohen's d style). Thresholds are a display choice, state them: absolute d under 0.5 is small, 0.5 to under 0.8 is medium, 0.8 or more is large. Always show the honest line "One weekend, n=1." If there are not two protocol days yet, say the effect size is not ready. About two hours. Strengthens Inventive and Health outcome.

c. **Validation.** A script runs our PPG-to-heart-rate and RMSSD code, with NeuroKit2 or HeartPy as the cross-check, on PhysioNet BIDMC and PPG-DaLiA, against the ECG ground truth. It writes `evals/validation.json` with the dataset name, the count of recordings used, and the error numbers from that run. The pitch slide and the UI may quote a number only if it is in that file from a completed run. If the download is missing, the file says `not-run` and the UI shows no error number. ICU and lab recordings are not healthy baselines. Say that. About three hours. Strengthens Health outcome.

d. **"Take this to your doctor."** A screen at the end of the coach flow. It summarizes the trend (Heart Strain, top lever, the experiment change). It names the AHA PREVENT calculator and says clinical calculators need blood pressure and cholesterol, which this band does not measure. Link the public AHA calculator or the PREVENT note in `heart-landscape.md`. No diagnosis. About 30 minutes. Strengthens Health outcome.

e. **Recall-first alert framing.** Missing a strained night matters more than an extra flag. Replay the section 10.1 rule over the fixture room (and over live history when the switch is on) and show one line: how many nights were flagged, out of how many nights scored. Say the rule was chosen to be sensitive. Do not print names. About an hour. Strengthens Health outcome.

f. **Stretch, only after a through e.** A pulse-shape panel on the waveform, labeled "exploratory, not blood pressure", with peak and notch only if the trace is clean enough. Otherwise the plain waveform stays. And, only if a through e are done, an NHANES steps percentile by age and sex from the 2011 to 2014 minute-level file. That download is about 3 GB. Skip it if time is gone.

## 11. Room board

Since Dec 5 the room is real in live mode: an anonymous snapshot of every paired band, rebuilt by the scheduled check, shown once five bands have a score. See `lib/room-live.ts` and `lib/room-context.ts`. The k-anonymity rule below is unchanged.


Route: `/room`. Public. Share line includes `#HackTheWaveform`.

- Anonymized distribution of Heart Strain for the weekend. A histogram or a dot row, plus a ranked list.
- A second line: the #1 lever across the room, as counts ("HRV 9, sleep 6, steps 4"). No names next to the counts.
- Labels are "Band" plus a stable number. Never a name, email, token, or user id.
- The visitor's own band, when they arrived from a token, is highlighted as "You" without identifying anyone else.
- The home-screen percent is the share of other scored bands with a strictly lower Heart Strain. One band in the room hides the percent.
- Fixture mode uses the seeded room from section 7 (presenter plus 20 bands). Live mode recomputes scores for org members who have enough nights, then drops identifiers before render.
- Empty and loading states in one sentence each. No spinner that blocks the pitch.

## 12. Token links

Personal views live at `/p/<token>`. Tokens are 32 bytes, hex, generated server-side by `scripts/mint-tokens.ts`.

The script:

- Reads nothing from the network unless `--live` is passed.
- In fixture mode, writes one token for the presenter series and prints the path `/p/<token>` and `/demo`.
- In live mode, reads org users server-side, assigns a token per user id, and prints paths only. It does not print names or emails.
- Writes `data/tokens.json` (gitignored) as `{ token, participantKey }` where `participantKey` is `presenter` or the Sensor Bio user id. The file is the only join. Do not put user ids in the URL.

`/demo` is the public visitor profile. It uses the presenter numbers and a persistent "Demo profile" chip so it is not mistaken for a live participant. Check-ins on `/demo` still persist, keyed by the literal token `demo`, so a visitor can try the loop. Do not use `demo` as anyone's secret link.

A missing or unknown token renders the landing-style error from section 4. It does not fall through to someone else's data.

## 13. Waveform

Removed from the app on Dec 5 at Adam's call: there was no real PPG file to show. The address now leads to the number screen.

Later on Dec 5 the real recording came back in a smaller form (specs/001-beats-behind-number): "See the beats" on the HRV row of the "how this was made" sheet. `scripts/prepare-beats.ts` is run by hand against the builder's raw export and writes `lib/beats-data.ts`, two 15 second stretches. The view makes no stiffness, blood pressure or disease claim, and it does not feed the score.


A calm PPG replay. One trace, about 8 seconds, looping, with a beats-per-minute readout only if the fixture has a rate.

- Prefer `data/ppg.csv` when present (gitignored raw export).
- Else the labeled synthetic sample.
- A control to switch to a PhysioNet BIDMC sample (`https://physionet.org/content/bidmc/1.0.0/`). Those recordings are ICU patients, not healthy baselines. Say that on screen.
- Caption always visible: "Pulse waveform for signal quality. Not a measure of arterial stiffness or disease." Link the Cecelja 2022 DOI from citations.
- No score, no age, no "stiff" or "elastic" claim.

## 14. Onboarding and the Sunday demo

`/onboarding` explains pairing in four short lines:

1. The band syncs in the Sensor Bio mobile app.
2. That app writes the org platform.
3. Vitals reads from the platform. It does not pair the band itself.
4. Check-in alerts are Web Push from this installed app. A native live stream from the band is a stretch (section 18), and Apple Health has no web API (`heart-evidence.md` section 4).

Roadmap is a quiet list, not a second product.

Demo path, all reachable with fixtures and no key. This is the acceptance script:

1. Landing. Tap "See your heart score."
2. Score home. Levers first, citation chips, then "Heart Strain 72, worse than 80% of the room."
3. Experiment, the hero. Friday versus Saturday and Sunday, four checkboxes, adherence, Heart Score, resting HR, HRV, sleep. The Dec 1 to Dec 3 crash is visible as the earlier stretch. Check one box so adherence moves.
4. Coach for about 10 seconds, or the static explainer if the model is off. Then leave it.
5. On the installed pitch phone, open the hidden cue and send the Web Push. The phone buzzes. If it fails, show the rehearsal screenshot and keep going.
6. Waveform. Room board with the #1 lever tally and `#HackTheWaveform`. Mention the sponsor panel only if a judge asks. The line is: "Their platform can alert too. It caps at 2, so this buzz is ours."

The same path on a phone (stacked) and at 1280px (stage layout).

Q&A, if a judge asks how this differs from Immortal (Anthropic x Maryland, April 2026) or WHOOP Healthspan. From `heart-landscape.md`: they score age or readiness in general. Vitals ranks heart levers by published cardiovascular effect sizes and proves one with a live 48-hour experiment on a real wearer, with a room-wide view and a live alert. Immortal's own page does not show a heart-specific effect-size ranking, a raw PPG waveform, an org-wide room, or platform alerting. WHOOP Healthspan uses about six months of data across nine metrics and turns mortality hazard ratios into an age impact. It does not run a two-day experiment. Say we could not verify those products beyond their own pages. Do not call either one a copy, and do not claim we measured blood pressure.

## 15. Design

Premium and calm. Dark. Think of a polished recovery app, not a hospital monitor.

- Background near `#0b0f14`, cards near `#141a22`, text near `#e8eef6`, muted text near `#93a1b3`.
- One accent: a warm rose for the heart and the #1 lever. High scores lean teal. Do not paint the whole UI red.
- Large tabular numerals for the score and the lever rank.
- Motion is short (ring draw, chart fade). Respect `prefers-reduced-motion`.
- Tap targets at least 44px. The checkboxes must be easy on a phone in a bright room.
- The projector layout is part of the design, not an afterthought. Test at 390px wide and at 1440px wide.

## 16. Env, scripts, deploy

`.env.example` already lists an empty `SENSORBIO_API_KEY`. Extend it, still with empty secrets, to include:

```
SENSORBIO_API_KEY=
SENSORBIO_BASE_URL=https://api.sensorbio.com
VITALS_DATA_SOURCE=fixture
VITALS_COACH_MODEL=
AI_GATEWAY_API_KEY=
KV_REST_API_URL=
KV_REST_API_TOKEN=
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=
CRON_SECRET=
VITALS_ADMIN_TOKEN=
VITALS_ALERT_STATUS=configured
```

`VAPID_SUBJECT` is a `mailto:` the builder controls. Leave it empty in git. The admin token and the cron secret are long random strings, server-only.

README must document:

- Copy `.env.example` to `.env`. Leave the key empty to run on fixtures.
- Set `VITALS_DATA_SOURCE=live` and a real key only on the server. Vercel env, never git.
- Create a Vercel KV store and set the two KV vars so Dec 5 and Dec 6 check-ins survive. Without them, check-ins are local-dev files or "this phone only".
- `npx tsx scripts/mint-tokens.ts` prints participant paths. `npx tsx scripts/mint-tokens.ts --live` needs the key and prints no names.
- Deploy with Vercel to the existing vitals.run project. Do not deploy until this app is what `main` contains. The domain already points at the project. A deploy of the old tree would put the previous site back.

Python client, for scripts and as the HTTP/2 reference:

```
python -m venv .venv
.venv/bin/python -m pip install -e ".[dev]"
.venv/bin/python -m pytest tests/unit/test_sensorbio.py
```

Those tests already pass against the synthetic fixture. Keep them green.

## 17. Out of scope

- ECG, atrial fibrillation, blood pressure, VO2 max, cardiac age, loss-of-pulse. The band does not provide them (`platform-data.md`).
- Writing Signal Studio rules, sending texts, or emailing participants. Our alerts are Web Push.
- Accounts, payments, and email capture.
- Any file from the previous vitals.run site.
- Android, and any native app on the critical path. The iOS app is the stretch in section 18.

## 18. Stretch: native iOS live stream

Not on the critical path. Start this only after the PWA demo, including Web Push, works on a phone. If it slips, the pitch does not mention it.

A TestFlight app on the builder's iPhone, using the Sensor Bio iOS SDK:

- Package: SensorBioSDK, Swift Package Manager, from the SDK docs linked in `platform-data.md`.
- There is no web or React Native SDK. This app is native Swift.
- The backend, not the app, holds `SENSORBIO_SDK_KEY` and mints a single-use token with `POST https://api.sensorbio.com/sdk/v1/token` and header `Authorization: SDKKey <key>`. The app receives only that short-lived token. The long-lived key never ships in the binary.
- On stage, stream live heart rate, HRV, and raw PPG off the band (`hr`, `hrv`, `ppg` on the SDK facade). Official beat-to-beat values win over a homemade peak detector when both exist (`platform-data.md`).
- Needs a Mac, Xcode, and an Apple developer account. TestFlight is how the phone gets the build. Budget the signing and review delay. If any of those is missing Sunday morning, skip this section.
- Same wellness rules. The live trace is signal quality, not stiffness and not a diagnosis.
