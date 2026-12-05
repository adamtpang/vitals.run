# Vitals

Heart disease is silent until it isn't. Vitals reads a Sensor Bio band's resting heart rate, heart rate variability, sleep, overnight oxygen, breathing, and steps, scores them against your own baseline with weights from published studies, and ranks the few daily changes that would move that score the most. A 48-hour experiment turns those levers into a short protocol you check off, then shows the Heart Score and the underlying signals day by day.

Built for SHP x Sensor Bio "Hack the Waveform" (Austin, December 4 to 6, 2026) by team 19. Submissions are due Sunday, December 6, 2026, 4:00 PM CT on Devpost. Production domain: [vitals.run](https://vitals.run).

This is a wellness strain index. It is not a diagnosis, not a medical device, and not a validated risk score. See a clinician for symptoms.

## Layout

```
README.md                 project pitch and this map
CLAUDE.md                 rules for the coding agent that builds the app
docs/product-spec.md      build spec (screens, scoring, data, deploy)
docs/context/             event, platform, evidence, and pitch notes
sensorbio/                Python read client and synthetic fixtures
tests/                    client tests
pyproject.toml            Python package metadata
.env.example              env var names, all empty
app/                      Next.js routes: /, /link, /demo, /p/[token], /room, /api/checkin
components/               screens and charts
lib/                      scoring engine, citations, protocol, fixtures, tests
public/                   service worker and icons
```

## Run it

```
npm install
npm test          # scoring engine, 32 tests
npm run dev       # http://localhost:3000
```

No env vars are needed for the demo. `/demo` runs on fixture data and every such screen is labeled "Sample data".

## What works today

- Landing page, `/demo` score home, the 48-hour experiment with check-ins and charts, and the room board.
- The Heart Score engine in `lib/score.ts`, with every effect size in `lib/citations.ts`.
- Participant links at `/p/<token>`. Tokens live in `data/tokens.json` (git-ignored) or the `VITALS_TOKENS_JSON` env var.
- Check-ins save to Vercel KV when `KV_REST_API_URL` and `KV_REST_API_TOKEN` are set. Without them they stay on the phone, and the screen says so.

## Not built yet

- Live band data (`VITALS_DATA_SOURCE=live`). Every profile is the sample profile until then.
- Web Push alerts, the waveform view, and the coach.

Template: official `create-next-app` (Next.js 16, App Router, TypeScript, Tailwind v4), https://github.com/vercel/next.js/tree/canary/packages/create-next-app
