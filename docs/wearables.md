# Wearable sources

Vitals scores nights, not devices. The scoring engine, the 48-hour experiment and the anonymous comparison only ever see one shape: a `DayRow` per day (`lib/fixtures.ts`). Anything that can fill that shape can drive the app.

Sensor Bio is the first and only source today. Nothing below is built yet.

## The contract

A source is one file in `lib/sources/` that exports a `WearableSource` (`lib/sources/types.ts`):

- `id`: the value of the `VITALS_WEARABLE` env var.
- `label`: what the screens call it, for example "Sensor Bio". The data chip and the "how this number was made" sheet read it from here.
- `connect(env, userId?)`: returns a reader for one wearer, or null when the source is not configured.
- `readDays({ firstDay, now, timeoutMs })`: one `DayRow` per day, oldest first. Throw on a timeout or a thin answer, so the caller can fall back.

Rules every source keeps:

- Read-only. No write, invite or notify calls.
- No name, email or user id leaves the source file.
- A value the device did not measure is left out, never sent as zero.

## What a DayRow needs

The score needs four of these per night, plus three earlier nights to learn the wearer's own normal:

| Field | Meaning | Sensor Bio | Oura | Whoop |
| --- | --- | --- | --- | --- |
| `rhr` | Resting heart rate, bpm | sleep summary | sleep: lowest heart rate | recovery: resting heart rate |
| `hrv` | Overnight HRV (RMSSD), ms | sleep summary | sleep: average HRV | recovery: HRV RMSSD |
| `resp` | Breathing rate asleep, per minute | sleep summary | sleep: average breath | sleep: respiratory rate |
| `steps` | Steps that day | step details | daily activity: steps | check the API |
| `sleepMinutes`, `sleepScore` | Used by alerts and charts | scores | daily sleep | sleep |

The Oura and Whoop columns are a starting guess written from memory of their public APIs. They have not been checked against the current docs or tried on a real account, so verify every field before building on it. If a device does not report steps through its API, that wearer would have three signals, and the score needs four, so sleep length would have to be added to the row first.

## Adding a source

1. Write `lib/sources/<id>.ts` exporting a `WearableSource`. Map the platform's fields to `DayRow`.
2. List it in `SOURCES` in `lib/sources/index.ts`.
3. Set `VITALS_WEARABLE=<id>` and that platform's credentials on the server.
4. Add tests next to the source, with a fake transport, the way `lib/live.test.ts` does.

## One source for many devices

An aggregator turns many devices into one API, so one adapter could cover Oura, Whoop, Garmin, Fitbit and Apple Health at once. Two that exist today are Terra (tryterra.co) and ROOK (tryrook.io). Either would be a single `WearableSource` here. They are paid services and each wearer has to connect their own account through the aggregator's consent screen, so that is a product decision, not just an adapter.

## What is still tied to Sensor Bio

- Per-wearer links are joined to Sensor Bio user ids (`scripts/mint-tokens.mjs`).
- Days are cut in the America/Chicago time zone (`chicagoDay` in `lib/live.ts`). A real multi-user app needs each wearer's own time zone.
- One source is active at a time. Mixed rooms (some Oura, some Sensor Bio) would need the source stored per link.
