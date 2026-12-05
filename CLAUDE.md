# CLAUDE.md

You are building the Vitals website and PWA. vitals.run is part of the build.

Design bar: read docs/design-brief.md; the redesign of the landing page and score home is now the top priority after keeping existing evals green.

Read in this order:

1. `docs/product-spec.md`. Screens, scoring, the 48-hour protocol, Web Push, data, and deploy.
2. `docs/evals.md`. The definition of perfect. Thresholds live there. Do not change them.
3. `docs/context/winning-plan.md`. The 3-minute demo and the judging checklist. If it disagrees with the spec about the pitch, follow the winning plan, except the phone buzz. Signal Studio allows only 2 alerts per user lifetime, so the buzz is this app's Web Push. Signal Studio is a secondary panel: "the sponsor platform can do this too."
4. `docs/context/README.md`. Index.

## Eval loop

Build the eval harness first. Suites `scoring`, `privacy`, and `alerts` in `docs/evals.md` exist and run before any app feature.

Then loop:

1. Run `npm run evals`.
2. Read `evals/scorecard.json`, `evals/judge-feedback.md`, and `evals/design-feedback.md` (a judge file can say skipped).
3. Among blocking rows with `pass: fail`, pick the lowest score. Break ties by build order in `docs/product-spec.md` (earlier step first). Ignore non-blocking judge rows while any blocking row fails.
4. Fix the product. Do not edit an eval, a threshold, a golden fixture, `evals/coach-cases.jsonl`, or `evals/diagnostic-blocklist.txt`. Those changes need Adam's OK.
5. Rerun `npm run evals`.
6. Commit only when a blocking score went up and no blocking score went down. Include `evals/scorecard.json` in that commit. Include `evals/judge-feedback.md` when the judge ran.

`mock-judges` under 8 is feedback for the next cycle, not a reason to stop a blocking fix, and not a reason to rewrite `docs/context/winning-plan.md`.

Optional Stop hook. Do not add `.claude/settings.json` until `npm run evals` exists and Adam asks for the hook. Claude Code's documented Stop hook runs a command when the agent tries to stop. Exit code 2 blocks the stop and sends the command output back to the agent. `npm run evals` already exits 2 when a blocking suite fails, and 0 when blocking suites pass. Example `.claude/settings.json`:

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "npm run evals"
          }
        ]
      }
    ]
  }
}
```

That is the whole example. The hook is optional. A missing script or a non-blocking judge score must not be wired into a different exit code.

Context files:

- `docs/context/heart-evidence.md`. Effect sizes and the strain model. The score must match it.
- `docs/context/platform-data.md`. What the API, the exports, raw PPG, beat-to-beat intervals, and the SDK token call actually return. Granularity values are here.
- `docs/context/api-sdk.md`. Endpoint reference with source tags.
- `docs/context/data-access.md`. What the kickoff materials said about access.
- `docs/context/judging-and-rules.md`. Criteria and the Sunday, December 6, 2026, 4:00 PM CT deadline.
- `docs/context/kickoff-deck.md`. Slide text, including slide 3 and slide 7.
- `docs/context/kickoff-transcript.md`. Platform overview video, not the live talk.
- `docs/context/slides-outline.md`. Earlier pitch beats. The on-screen name is Vitals.
- `docs/context/competitor-gap-analysis.md`. Why levers, the room, and an alert are the gap.
- `docs/context/strategy.md`. A judgment about the criteria, not a fact sheet.
- `docs/context/ideas.md`. Earlier ideas. Vitals is the product.
- `docs/context/event.md`. Dates and the wellness-device boundary.

Build order is in the spec, and step 0 is the eval harness. Ship the landing page ("See your heart score"), the score home, the four daily checkboxes, the experiment chart, and Web Push before the coach, the waveform, and the room board. The loop above decides the next edit. The native iOS TestFlight app is a stretch. It needs a Mac, Xcode, and an Apple developer account. It is not on the critical path.

Stack: Next.js App Router, TypeScript, Tailwind. Mobile-first installable PWA. Web Push with VAPID (iOS 16.4 or newer, Home Screen install). Deploy on Vercel to vitals.run.

Rules:

- Never commit API keys, SDK keys, VAPID private keys, cron secrets, admin tokens, `.env`, token maps, push subscriptions, or check-in stores. `.env.example` stays empty of secrets.
- Never commit participant names, emails, phone numbers, user ids, or real biometric exports. Room-board rows are anonymous. The builder's daily aggregates in `docs/context/platform-data.md` are the only real series allowed in a fixture, with no name and no email.
- No diagnostic claims. Do not say Vitals detects, diagnoses, treats, or prevents heart disease, atrial fibrillation, hypertension, or cardiac arrest. It is a wellness strain index, not a medical device and not a validated risk score.
- Sensor Bio calls are read-only, except the stretch iOS app's `POST /sdk/v1/token` mint, which stays on the server. Do not call write, invite, notify, or Signal Studio activation endpoints. Alerts from this product are Web Push.
- The hidden demo trigger requires the admin token. It is not linked from the public pages.
- UI copy is plain words. No em dashes.
- Do not add `docs/context/team-and-data.md`. It names teammates and stays out of this public repo.
- Do not revive the previous site that used this repository. This product replaces it.
