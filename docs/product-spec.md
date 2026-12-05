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

Done means:

- `npm test` passes, including the scoring tests in section 6.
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
- Do not call any Sensor Bio write API. Read endpoints only. The Signal Studio panel is a picture of a rule, not a call that creates one.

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

- A 0 to 100 Heart Score against your own baseline.
- Your top levers, each with the study behind it.
- A 48-hour experiment: a daily protocol, a check-off, and a chart.

No account system. No email capture.

## 5. Heart home (the hero screen)

This is the screen to polish. Ranked levers are the novelty. The score is second.

Lead with levers, then the score:

1. **Your #1 lever.** Largest estimated impact. Huge type. Plain-words why. The cited study as a linked DOI. One concrete action.
2. Lever 2 and lever 3, same structure, visually smaller.
3. The 0 to 100 Heart Score as a ring. Higher is better. Next to it, the percentile among participants this weekend, phrased "Higher than 72% of bands here".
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

So S = 0 is 100, S = 0.75 is 50, S >= 1.5 is 0. Say in the UI that this stretch is a display choice.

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

3. **Room of 22** anonymous bands with stable seeded Heart Scores spread from the mid 30s to the mid 90s. Labels are "Band 7", never names. The presenter's score is inserted into that list for the percentile. Seed the RNG so the board does not shuffle between reloads.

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

This is the core loop and must be demo-ready. Adam runs it December 5 and 6 and shows it on stage.

The AI coach prescribes a short daily protocol from the top levers. The prescription is deterministic in `lib/protocol.ts` so the stage works with the model offline. The coach may explain it. The coach may not invent extra items.

Map levers to actions. Deduplicate. Cap at 5. Stable order:

| Lever | Action id | Line |
| --- | --- | --- |
| Sleep duration or sleep regularity or HRV | `lights-out` | Lights out by 10:00 PM |
| Sleep duration or sleep regularity or HRV | `wake` | Same wake time as yesterday, within 30 minutes |
| Steps | `steps` | Steps toward 7,000 |
| Steps or resting HR | `easy-walk` | An easy walk instead of hard training |
| Resting HR or HRV or resp rate | `no-late` | No late alcohol or heavy late meals |

If the top three somehow match nothing, still show `lights-out`, `wake`, and `steps`.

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
- The protocol with today's checkboxes. A second day is visible beside or under it (Dec 5 and Dec 6 for the demo).
- A day-by-day chart from the first plotted night through the experiment window: Heart Score as the main line, plus resting HR, HRV, and sleep score. Mark each person's own baseline as a quiet reference line where the engine has one.
- Under each day, adherence as a percent.
- Shade Dec 1 to Dec 3 as the hard stretch and Dec 5 to Dec 6 as the experiment.
- Toggle or small multiples so a judge can see the raw signals, not only the score.

The home screen links here with "Start the 48-hour experiment".

## 9. AI coach

Supporting feature. Not the hero. A panel or route the presenter opens once during the pitch.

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

## 10. Strain streak and Signal Studio panel

Show the rule that would route a text or push on a 3-night nudge. Do not create it. Do not call Signal Studio, notifications, or any write endpoint. `platform-data.md` says one rule already exists in the org. Leave it alone.

Panel contents:

- Title: Check-in rule
- One sentence: On a third hard night, Sensor Bio Signal Studio can text or push the partner or care team this person chose. Vitals shows the rule. It does not turn it on.
- The four signals and the thresholds the model actually uses (z >= 2, adverse direction), in plain words:
  - Resting HR: 2 spread-units above the personal baseline (floor 2 bpm)
  - Nocturnal HRV: 2 spread-units below the personal baseline (log RMSSD, floor 0.10)
  - Sleep duration: 2 spread-units shorter than the personal baseline (floor 30 min)
  - Sleep SpO2: the share of readings under 90%, 2 spread-units above baseline (floor 1 point)
- Also show the night-level rule: strain S >= 0.75, or any two metrics at z >= 2, three nights in a row.
- A timeline. For the presenter fixture, mark Dec 1, Dec 2, and Dec 3 using section 7's short-baseline rule, with the caption. When strict scores exist, mark watch vs nudge from the engine.
- Fields that look like config but are disabled: who gets the message (placeholder "Partner or care team"), channel (text and push), status "Not armed from Vitals".

## 11. Room board

Route: `/room`. Public. Share line includes `#HackTheWaveform`.

- Anonymized distribution of Heart Scores for the weekend. A histogram or a dot row, plus a ranked list.
- Labels are "Band" plus a stable number. Never a name, email, token, or user id.
- The visitor's own band, when they arrived from a token, is highlighted as "You" without identifying anyone else.
- Percentile on the home screen is the share of other scored bands with a strictly lower Heart Score. One band in the room hides the percentile.
- Fixture mode uses the seeded 22. Live mode recomputes scores for org members who have enough nights, then drops identifiers before render.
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
4. Next, if this continues: native SDK live streaming, Signal Studio routing to a partner, Apple Health import. Apple Health has no web API (`heart-evidence.md` section 4). Do not promise it this weekend.

Roadmap is a quiet list, not a second product.

Demo path for a 3 minute pitch, all reachable with fixtures and no key:

1. Landing. Tap "See your heart score".
2. Demo or presenter home: #1 lever, then the ring and percentile. Point at the DOI.
3. Experiment: Dec 1 to Dec 3 hard stretch (HRV 50 to 25 ms, resting HR 61 to 71, sleep score 92 to 74, recovery 70 to 28), protocol visible, check one box, adherence updates, Dec 5 to Dec 6 illustrative points if live data is not in yet.
4. One coach question, or the static explainer if the model is off.
5. Room board, anonymous, `#HackTheWaveform`.
6. Waveform, labeled sample.
7. Alert panel if a judge asks how a partner would hear about a third hard night.

The same path on a phone (stacked) and at 1280px (stage layout).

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
```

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

- Native iOS or Android SDK this weekend. Mention it only as a roadmap line. The "new use of the SDK" in the pitch is the org-wide read plus the raw waveform replay, with live SDK streaming named as next.
- ECG, atrial fibrillation, blood pressure, VO2 max, cardiac age, loss-of-pulse. The band does not provide them (`platform-data.md`).
- Writing Signal Studio rules, sending texts, or emailing participants.
- Accounts, payments, and email capture.
- Any file from the previous vitals.run site.
