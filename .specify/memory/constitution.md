# Vitals Constitution

Vitals is a heart health app built on the Sensor Bio band for the SHP x Sensor Bio "Hack the Waveform"
hackathon. Submissions are due Sunday, December 6, 2026, 4:00 PM Central Time. Demos start at 6:00 PM.

## Core Principles

### I. The judging criteria decide what gets built

Three judges score after a 3 minute pitch and 2 minutes of questions. Two rubrics were published and
they do not match. Which one the judges use is not stated.

The Devpost rules give points. Each judge rates each criterion 1 to 5, the rating is scaled to the
points, and the three judges are averaged. Ties go to the higher Creativity score.

- Creativity: 35 points
- SDK and biometric data: 25 points ("Using the Sensor Bio SDK/API is part of the judging.")
- Working demo: 20 points
- Polish: 20 points

The kickoff deck (slide 7) gives three questions, with no weights, and says "majority vote":

- Inventive: "Is it something new?"
- Innovative: "Does it solve a real user problem?"
- Health outcome: "Could it improve or save lives?"

Rules:

- The Devpost points are the score sheet. The three questions are what the pitch has to answer.
- Every spec MUST name the Devpost criterion it raises and the question it answers, and the exact
  screen, sentence or tap where a judge sees it, inside the 3 minute pitch or the 2 minute Q&A.
- When two specs compete for time, the one that raises more Devpost points for less work goes first.
  Creativity (35) and SDK and biometric data (25) are 60 of 100 points.
- A spec that raises no criterion and answers no question MUST be cut or deferred until after the
  event.
- The four "what to build" asks from slide 3 (a new use of the Sensor Bio SDK, data that is fun to
  show off, help for people's health, a demo worth filming) break ties between specs. They do not
  replace the three questions.
- If a spec and `docs/context/winning-plan.md` disagree about the pitch, the winning plan wins until
  Adam changes it.

Why: judges see five minutes. Work they cannot see or hear in that time does not affect the vote.

### II. Honest zero

- Every number, count and claim shown in the app or said in the pitch MUST come from real data or a
  cited source. No invented statistics, testimonials or results.
- A claim that has not been checked MUST be marked as unverified where it is written, and MUST NOT be
  presented as fact.
- Arithmetic is labeled as arithmetic ("not a promise"). One weekend on one person is labeled as not
  proof.
- A known weak spot (for example: the app reads the API and does not use the SDK or raw PPG) MUST be
  stated plainly when asked, never hidden.

Why: one caught overstatement in Q&A costs more votes than the claim could win.

### III. Wellness only, no diagnostic claims

- Vitals MUST NOT say it detects, diagnoses, treats or prevents heart disease, AFib, hypertension,
  cardiac arrest or any other condition.
- The number is "Heart Strain", a wellness strain index. It is never called a heart disease score or
  a risk score.
- Medical questions to the coach MUST get the fixed "contact a clinician" answer before any model
  call. A model reply that breaks a wording rule is replaced by the same answer.
- `evals/diagnostic-blocklist.txt` is the wording gate.

Why: "Could it improve or save lives?" invites over-claiming, and the band has no ECG and no cuff.

### IV. Privacy and secrets

- No participant name, email, phone number, user id or real biometric export is ever committed,
  logged or sent to a model or another outside service.
- No API key, SDK key, VAPID private key, cron secret, admin token, `.env` file, token map, push
  subscription or room snapshot is ever committed. `.env.example` holds names only.
- The Others screen shows nothing until five bands have a score (k-anonymity of 5).
- The repository is public. Teammate names stay out of it, including commit messages.
- Keys are added by Adam himself, never through chat.
- Event data rules (Devpost): the data is used only for this project, raw files are never posted
  publicly, names and emails are removed from anything shared outside the team, and downloaded data
  is deleted by December 13, 2026.

### V. Read-only on Sensor Bio

- Calls to Sensor Bio are read-only. No write, invite, notify or Signal Studio activation endpoint is
  called from this code.
- No firmware access (the one data rule in the kickoff deck).
- Every public page that names the event says Vitals is not affiliated with Sensor Bio or Silicon
  Hills Project.

### VI. The evals are the gate

- `npm run evals` is the only definition of passing. It MUST pass before any merge to `main`.
- An eval, a threshold, a golden fixture, `evals/coach-cases.jsonl` and
  `evals/diagnostic-blocklist.txt` MUST NOT be edited without Adam's OK.
- A commit lands only when no blocking score went down. It includes `evals/scorecard.json`.
  `evals/screens/` is never committed.
- New behavior with logic in it ships with a unit test.

### VII. Ship the smallest thing that is on stage by Sunday 4:00 PM

- Scope is cut before quality is. A finished small feature beats a half-built large one.
- The manual version is tried before anything is automated.
- Anything shown in the pitch MUST have been opened on a real phone on the live site first.
- The demo MUST survive lost Wi-Fi: the installed app opens from its last saved copy.
- No feature work lands on `main` after Sunday, December 6, 2026, 12:00 PM Central Time without
  Adam's explicit go. After that, only fixes for something broken in the demo path.
- Submission is on Devpost (https://hackthewaveform.devpost.com/) and needs three things: a project
  description, the team number, and the GitHub repository link. A draft MUST be saved on Devpost
  before Sunday 12:00 PM Central Time, so the 4:00 PM deadline is never at risk. Adam submits it.

## Constraints

- Stack: Next.js 16 App Router with `cacheComponents`, React 19, Tailwind v4 tokens in
  `app/globals.css`, vitest, Playwright, Upstash KV. Read `node_modules/next/dist/docs/` before
  writing Next.js code, because this version differs from older ones.
- The coach model is Claude Haiku 5.5 through the Anthropic SDK, with a daily cap and a scripted
  fallback. It is given one night's numbers and the cited studies, and nothing that says who the
  person is.
- Writing: no em dashes anywhere (copy, comments, commits, docs). Short paragraphs. Plain words.
- Cost: Vercel budget is $20 a month. Pushes do not build. Production deploys are run by hand, from
  a clean pushed commit on `main`, with Adam's go each time.
- Accounts, keys, integrations, paid services and accepted terms need Adam's explicit yes.
- Design follows `docs/design-brief.md`. Wearables are read through one small source module so a
  second source can be added later. The product does not lead with other wearables.

## Workflow

- Feature work follows Spec Kit: specify, clarify, plan, tasks, analyze, implement. One step per
  turn, and Adam reviews each step before the next one runs.
- Work happens on a branch. `main` is what gets deployed.
- Every plan includes a Constitution Check against principles I to VII. A violation is fixed or
  written down with the reason and Adam's OK.
- Anything written as Adam (pitch lines, posts, messages) follows `STYLE.md` and the `humanize`
  skill. Agents draft. Adam sends.
- Where a Spec Kit template and Adam's rules in `CLAUDE.md` disagree, Adam's rules win.

## Governance

- This constitution sits above specs, plans and tasks. `CLAUDE.md` and Adam's direct instructions
  sit above this constitution.
- Only Adam amends it. An amendment states what changed and why, and updates the version line.
- Versioning: MAJOR when a principle is removed or redefined, MINOR when a principle or section is
  added or materially expanded, PATCH for wording.
- Compliance is checked at the plan step (Constitution Check) and again before a merge to `main`.
- Day to day guidance lives in `CLAUDE.md`, `AGENTS.md` and `docs/`.

**Version**: 1.1.0 | **Ratified**: 2026-12-05 | **Last Amended**: 2026-12-05
