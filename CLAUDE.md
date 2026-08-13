# vitals.run — Project Handoff

Read this file first. It is the source of truth for what this repo is *now*.

## Pivot notice — read before touching anything

This repo used to hold **"Vitals"**, a portable company-operating-dashboard product
(KPIs, roadmap, decisions — a tool founders vendor into any repo, tied to
`summon.company`). That product has been renamed and now lives at
`~/Aether/summon.company`. It is **no longer this project.**

Everything in this repo except this file is legacy from the old product and is
already preserved at `summon.company`, so it's safe to archive or remove here:
`README.md`, `SKILL.md`, `index.html`, `dashboard.html`, `diagnose.html`,
`changelog.html`, `blog.html`, `blog/`, `api/`, `roles/`, `kit/`, `react/`, `bin/`,
`scripts/`, `schema.md`, `vitals.core.js`, `vitals.css`, `vitals.data.js`,
`vitals.data.example.js`, `tokens.css`, `privacy.html`, `privacy.md`, `terms.html`,
`terms.md`, `llms.txt`, `llms-full.txt`, `og.png`, `sitemap.xml`, `robots.txt`,
`package.json`, `vercel.json`, `build-changelog.mjs`, `build-roles.mjs`.

**First task for whoever (whichever agent) picks this up:** `git rm` (not force-delete —
keep it in history) the legacy files above, confirm `summon.company` has its own
working copy first, then scaffold fresh for the new mission below.

## New mission

`vitals.run` is now Adam's personal health-conscious website — a public, living
expression of his own longevity/health system. Inspired by (not copying) Bryan
Johnson's Blueprint / "Don't Die" protocol.

## Domain

`vitals.run` — already owned by Adam, checked live on Vercel.

## Naming context (why vitals.run)

Adam runs a broader personal system codenamed "immortals.com" / `#dontdie`
(phoenix 🐦‍🔥 branding), tied to his existing `8020.best` system and the 🐢 turtle
(longevity symbol) used across his Obsidian vault. Other name/domain ideas explored
before landing on `vitals.run`: Ember Protocol, Risen, Immortal Protocol,
StayImmortal, VitalityOS, The 8020 Protocol, Longshell, Phoenix Ledger — kept here
in case any make good sub-brands, page names, or product names later.

## Sleep protocol — bake this in as real content

**Adam's confirmed bedtime: 10:00 PM daily.** Adapted from Bryan Johnson's 10 sleep
habits (source: Blueprint's "10 Habits for Sleep" + protocol.bryanjohnson.com), not
copy-pasted verbatim — this is the real schedule now, not a draft:

1. Reframe identity — sleep is the #1 priority, "the most important appointment in
   your calendar."
2. Consistent bedtime: **10:00 PM**, ±30 min, even weekends.
3. 60-minute screen-free wind-down starting **9:00 PM**: reading, bathing,
   meditation, journaling, music, family time.
4. Last meal by **6:00 PM** (4 hours before bed — lowers resting heart rate).
5. No caffeine/alcohol/stimulants after **12:00 PM** (10 hrs before bed; caffeine
   half-life ~6 hrs).
6. Dim to warm/red-amber light starting **8:00 PM**; blue-light filters on.
7. Bedroom 60-67°F (15-19°C), breathable bedding.
8. Quiet, dark, clutter-free room; good mattress/pillows.
9. Morning light in the eyes within 15-30 min of waking — currently assuming
   **~6:00 AM** wake (8-hr night off a 10pm bedtime); confirm Adam's real wake time
   and adjust.
10. Track sleep data nightly, iterate weekly.

Extras: stop fluids ~4pm, avoid arguments/conflict after 5pm.

**Live in Google Calendar as of 2026-08-08** — 5 recurring daily events already
created (caffeine cutoff 12pm, last meal 6pm, wind-down 9-10pm, bedtime 10pm,
morning light 6-6:30am). This repo's sleep-protocol page/section should match
these times exactly.

## OpenClaw integration

Adam runs OpenClaw (open-source personal-agent framework, self-hosted on a VPS).
Local ops/handoff context for that VPS lives at `~/Aether/openclaw.ai`
(`AGENTS.md` there is the source of truth Claude/Codex read before touching that
infra). The sleep protocol above was appended to that `AGENTS.md` on 2026-08-08
under a `personal-routine` section — flagged there as **not confirmed** to be the
exact file the live OpenClaw gateway injects into its running system prompt
(that likely lives VPS-side under `/home/openclaw/.openclaw/agents/main/...`,
which this session couldn't reach). If Adam wants it live in the actual running
agent, it still needs syncing to the VPS.

## Calendar

Done — see "Sleep protocol" above. 10pm bedtime confirmed by Adam, 5 recurring
daily events created directly in his Google Calendar (primary calendar,
Asia/Singapore time) on 2026-08-08.

## Status (updated 2026-08-13, verified live)

Steps 1 to 3 below are done. This section replaces the old numbered
"immediate next steps" list, which described them as still pending after
they had already shipped.

- **Legacy removed.** The old Vitals dashboard files are gone from this repo
  (confirmed 2026-08-13: no `README.md`, `SKILL.md`, `dashboard.html`, etc.
  remain). Preserved at `summon.company`.
- **New site scaffolded and live.** Zero-dependency static HTML/CSS
  (`index.html`, `diet.html`, `sleep.html`, `train.html`, `style.css`), no
  build step, deployed via `vercel.json` (`cleanUrls`, no trailing slash).
- **Sleep protocol built in**, matching the 10pm-anchored schedule below.
- **Deploy history fixed 2026-08-13.** The Vercel project named "vitals.run"
  (`prj_YJyrzVmz1CQdBPLrKIMG80BgWQ4G`) was still wired to the
  `summon.company` GitHub repo from before the pivot, so the live domain was
  serving stale Summon content for days after this repo's own site was
  ready. This repo was never linked to that Vercel project at all
  (`.vercel/project.json` did not exist). Fixed by linking this repo to that
  project and deploying directly via `vercel --prod`. Verified live:
  `https://vitals.run` now serves this repo's actual `index.html` ("vitals.run
  — Adam Pang's living protocol"), zero Summon references. If a future
  GitHub-integration redeploy of `summon.company` ever re-aliases this
  domain again, re-run `vercel --prod` from this repo to reclaim it.

## Open item

Confirm Adam's actual wake time and correct the "morning light" time below if
it's not ~6am, in both this file and the Google Calendar event.
