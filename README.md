# Vitals

Heart disease is silent until it isn't. Vitals reads a Sensor Bio band's resting heart rate, heart rate variability, sleep, overnight oxygen, breathing, and steps, scores them against your own baseline with weights from published studies, and ranks the few daily changes that would move that score the most. A game plan turns those levers into a short list you check off on any day, then shows the score and the underlying signals night by night.

Vitals is a heart health app built on the Sensor Bio band. It reads the band, shows one number, Heart Recovery (0 to 100, higher is better), names the one thing holding it back most, and gives you a plan to bring it up. Your own nights show whether it is working. Live at [vitals.run](https://vitals.run).

Built at SHP x Sensor Bio "Hack the Waveform" (Austin, December 4 to 6, 2026).

This is a wellness index. It is not a diagnosis, not a medical device, and not a validated risk score. See a clinician for symptoms.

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

No env vars are needed for the demo. `/demo` runs on the fixture, which is one band's real week, and those screens are labeled "Real data, one band". Without live mode the other bands are samples and are labeled "Sample bands".

Live mode: set `VITALS_DATA_SOURCE=live`, `SENSORBIO_API_KEY` and `SENSORBIO_USER_ID` on the server. The app then reads that one band's daily summaries (scores, sleep, steps) over HTTP/2, read-only, with a 5 second limit, and the chip reads "Live from Sensor Bio, synced <time>". If the key is missing or the call fails, it shows the fixture.

## What works today

- Three screens. Number: one Heart Recovery score from 0 to 100 (higher is better; the model underneath counts strain and the screen shows 100 minus it), the one thing to change, one action. Tap the number to see how it was made: each signal, this band's own normal, how much it counts, and the study behind that weight. Plan: a date-free game plan built from the number, with check-ins for today, charts, effect sizes and a page to take to a doctor. Others: every scored band as "Band N" with its last nights and a Calm, Watch or Strained status.
- Real bands to compare with. In live mode the 15-minute check also rebuilds an anonymous snapshot of every paired band, at most every 45 minutes (`lib/room-live.ts`). It keeps a strain number, a top lever and a short history per band, under a salted hash, never a user id or a name. The Others screen shows real bands once five have a score, and is labeled "Live". Until then it shows labeled samples.
- The Heart Score engine in `lib/score.ts`, with every effect size in `lib/citations.ts`.
- The band is read through one small module, `lib/sources/`, so the scoring never touches the Sensor Bio API directly. Design notes: `docs/wearables.md`.
- Participant links at `/p/<token>`. Tokens live in `data/tokens.json` (git-ignored) or the `VITALS_TOKENS_JSON` env var.
- Web Push strain alerts. "Turn on strain alerts" on the score home saves the phone's subscription under its link token (KV, or `data/push/` locally, git-ignored). `/admin/cue` sends on cue with `VITALS_ADMIN_TOKEN`. `/api/cron/alerts` runs the strain rule every 15 minutes with `CRON_SECRET`, in live mode only, at most one push per link per day. Needs `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and a KV store. Without them the screens say "Alerts are off in this build."
- A heart score per paired band. `node scripts/mint-tokens.mjs --live` reads the org user list (read-only) and mints one private link per band into `data/tokens.json`, git-ignored. A link shows only that band's own nights, scored against its own earlier nights. A band with fewer than four synced nights sees "Your score is not ready yet", never someone else's numbers. On Vercel the same list goes in `VITALS_TOKENS_JSON`.
- Check-ins save to Vercel KV when `KV_REST_API_URL` and `KV_REST_API_TOKEN` are set. Without them they stay on the phone, and the screen says so.

## Not built yet

- A raw PPG view. The waveform screen was removed on Dec 5 because there was no real PPG file to show. The coach screen was removed the same day; its "why" now sits on the first lever, and the coach itself opens as a sheet from the number screen.

Template: official `create-next-app` (Next.js 16, App Router, TypeScript, Tailwind v4), https://github.com/vercel/next.js/tree/canary/packages/create-next-app
