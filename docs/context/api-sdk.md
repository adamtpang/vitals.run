# Sensor Bio API and SDK reference

Brought into this repo from adamtpang/helium-harness PR #1 (branch cursor/shp-sensorbio-hackathon-2b7f). Checked 2026-12-02. This is a reading of public pages and of two public
codebases that call the API. It is not a dump of the live OpenAPI spec.

The interactive reference at <https://developers.sensorbio.com/> returned
"Unable to Load API Documentation" on that date. Treat every request and
response field below as provisional until that reference loads. Each fact is
tagged:

| Tag | Meaning |
| --- | --- |
| **page** | Printed on a Sensor Bio page linked below |
| **sdk** | Printed on the SDK reference that did load |
| **mcp** | In the first-party client [GetSensr-io/sensorbio-mcp-server](https://github.com/GetSensr-io/sensorbio-mcp-server) (`sensr_client.py`, `server.py`, commit `5b11dcc`) |
| **ow** | Observed by the third-party connector [the-momentum/open-wearables](https://github.com/the-momentum/open-wearables) (`backend/app/schemas/providers/sensorbio/models.py`, `data_247.py`). Not vendor docs |
| **unverified** | Named in a task brief or inferred, and not found on the pages above |

The team key page is login-gated. Do not scrape it. Copy the key by hand:

<https://platform.sensorbio.com/developers/408aadaa-90ad-4c75-b535-7acba00c865e/sdk-keys>

Put it in `SENSORBIO_API_KEY`. Never commit it.

## What the API actually exposes

The REST API is processed metrics and org admin. It does not serve the raw
waveform.

JSON over HTTPS, timestamps in Unix milliseconds (UTC) on the API intro.
Date query parameters are the wearer's local date. **page**

| You want | Where it lives |
| --- | --- |
| Heart rate, HRV (rMSSD), SpO2, respiratory rate | `GET /v1/biometrics` |
| Sleep sessions and stages | `GET /v1/sleep`, `/v1/sleep/details/day`, `/v1/sleep/details/granular` |
| Recovery, sleep, and activity scores | `GET /v1/scores`, `/v1/scores/recovery/details` |
| Steps, calories, workouts | `GET /v1/steps`, `/v1/step/details`, `/v1/calorie/details`, `/v1/activities` |
| The signed-in user, device info | `GET /v1/user`, `GET /v1/device-info` |
| Org users, invites, devices | `/v1/organizations/...` (org API key only) |
| Live HR, HRV, SpO2, SNR, beat-to-beat intervals, raw PPG | Mobile SDK, while the band is connected |
| Raw green / red / infrared PPG and raw accel | SDK raw stream, or a per-organization download from the web platform |
| Skin temperature, spot checks | SDK. The biometrics page says these are not listed in the API reference |
| Webhooks | Not offered. Sync is pull. **ow** blog, 2026-08-13 |

Base URL: `https://api.sensorbio.com`. **page**, **mcp**

SDK token mint, separate path: `POST /sdk/v1/token` on the same host.
A staging check is printed as `https://staging.api.sensorbio.com/sdk/v1/token`. **sdk**

## Surprises that change the build

1. **HTTP/2 or status 464.** An HTTP/1.1 client is rejected. `urllib` and
   `requests` without HTTP/2 will fail this way. The scaffold uses `httpx`
   with `http2=True` for live calls. **page**
2. **Raw capture is off by default.** Passive mode and sleep mode do not
   store the waveform unless the org turns raw on. A green-only file is
   expected when red and infrared were never enabled. **page**
3. **The default duty cycle is not a continuous trace.** 50 Hz green PPG for
   45 seconds every 5 minutes. Sampling can be 25, 50, or 100 Hz per org.
   50 Hz is the default. A live demo of a continuous waveform is an active
   SDK session, not the REST history. **page**
4. **Recovery needs five nights.** The recovery score is a cloud composite
   that appears after a five-night baseline. Band data started Nov 29, so
   Friday Dec 4 is about the first day it can exist. **page**, and
   [event.md](event.md)
5. **Sleep timestamps disagree with the intro.** The intro says Unix
   milliseconds. Open Wearables, reading live responses, treats
   `start_timestamp` and `end_timestamp` on `/v1/sleep` as Unix seconds.
   Biometric `timestamp` values are milliseconds. The scaffold follows that
   split and records the conflict. **page** vs **ow**
6. **OAuth grants disagree.** The API page says authorization code with a
   refresh token, no client-credentials grant, and no scopes. The first-party
   MCP server posts `grant_type=client_credentials` to
   `https://auth.sensorbio.com/token` and accepts an optional scope. Confirm
   on the live reference before writing an OAuth client. **page** vs **mcp**
7. **Key prefixes disagree.** SDK docs: org API key `sbak_…`, SDK key
   `sbsk_…`, single-use SDK token `sbst_…`. A dashboard illustration shows
   `sb_live_…` and `sb_sdk_…`. Treat the illustration as a mock. **sdk** vs **page**
8. **Accelerometer time unit disagrees.** The raw-data page says accel `ts`
   is milliseconds and PPG `ts` is nanoseconds. The SDK device-packet export
   says the first column of every stream is `ts(ns)`. The loader accepts both
   and records which rule it used. **page** vs **sdk**
9. **V2 has no gyroscope.** The product page says two photodiodes, a 3-axis
   accelerometer, and a skin-temperature sensor, and no gyroscope. The SDK
   stream enum still lists `gyro` and `ecg`. Those streams are not V2 raw
   channels. **page** vs **sdk**
10. **No numeric request quota is published.** Download jobs are capped at
    3 concurrent per organization. The MCP client spaces calls by 0.4 s and
    retries HTTP 429 using `Retry-After`. A requests-per-minute number was
    not on the pages that loaded. **page**, **mcp**
11. **The export container is CSV or JSON in the docs, not a ZIP.** Computed
    downloads are 1–30 days. Raw downloads are 1–7 days. Files up to 2 GB.
    The hackathon brief said "raw ZIP." The loader reads a ZIP of those CSVs
    because that is an easy way to ship the files. A ZIP wrapper itself is
    **unverified**.

Red LED wavelength is 655 nm on the product page and 660 nm on one
integrations page. Green 530 nm and infrared 940 nm agree. **page**

## Auth

Same host for both. Pick by who owns the data. **page**

### Organization API key

Server-to-server, across the org. Required for organization endpoints.
Create it in the web platform under Developers. Send:

```http
Authorization: APIKey <SENSORBIO_API_KEY>
```

The header scheme is the word `APIKey`, not `Bearer`. **page**, **mcp**

First request the API page prints:

```bash
curl --http2 https://api.sensorbio.com/v1/biometrics \
  -H "Authorization: APIKey $SENSORBIO_API_KEY"
```

Org-scoped reads in the first-party client also send `user_id`. **mcp**

### OAuth2, user consent

**page.** Authorization code and a refresh token. No client-credentials
grant and no scopes, on that page.

**ow.** Authorize `https://auth.sensorbio.com/authorize`, token
`https://auth.sensorbio.com/token`, then `Authorization: Bearer <access_token>`
on `GET /v1/user`. Their docs site says
`https://api.sensorbio.com/oauth/authorize`; their code uses `auth.sensorbio.com`.
Trust the code over that docs sentence, and still re-check the live reference.

**mcp.** Client credentials against `https://auth.sensorbio.com/token`,
HTTP Basic client id and secret, optional `scope`. This contradicts the API
page. **Unverified which grant this org's key is allowed to use.**

The hackathon scaffold speaks the org API key. It does not implement OAuth.

### SDK key, phone only

The SDK key stays on a backend. **sdk**

1. Backend `POST https://api.sensorbio.com/sdk/v1/token` with
   `Authorization: SDKKey sbsk_…` (preferred) or `Authorization: APIKey sbak_…`.
   Body is optional. `expires_in_seconds` is 30–1800, default 5 minutes.
   If you authenticate with the org API key and the org has more than one SDK
   key, pass `sdk_key_id`.
2. Response is `sdk_token` (`sbst_…`) and `organization_id`. The raw token is
   shown once. `Cache-Control: no-store`. Single use.
3. The app calls `registerUser(userId, sdkToken)`.

Access token lifetime printed as 15 minutes. Refresh token printed as 60 days
of inactivity. **sdk**

Errors from that mint: `401` bad key, `403` no usable SDK key, `400` bad
parameter, `464` HTTP/1.1, `5xx` retry. Body shape
`{"status", "title", "detail"}`. **sdk**

## Endpoints

User-data routes accept the org API key or OAuth2. Organization routes accept
the org API key only. **page**

Query names below are what the first-party MCP server sends. Where Open
Wearables omits `user_id`, that is because it calls with the user's own
Bearer token. Send `user_id` with an org key.

### `GET /v1/biometrics`

Heart rate, HRV, SpO2, respiratory rate. Cursor pagination. **page**, **mcp**, **ow**

| Query | Notes |
| --- | --- |
| `user_id` | Org-key calls. **mcp** |
| `last-timestamp` | Milliseconds. Pass `0` to start. The next page uses the last row's `timestamp`. **mcp**, **ow** |
| `limit` | MCP default 50. **mcp** |
| `end-timestamp`, `start-date`, `end-date`, `cursor` | Sent by the MCP server, which comments that the server may answer 400 if it does not support them. **unverified** |

```json
{
  "data": [
    {"timestamp": 1700000000000, "bpm": 62, "hrv": 48, "spo2": 97, "brpm": 14}
  ],
  "links": {"next": "https://api.sensorbio.com/v1/biometrics?last-timestamp=1700000000000"}
}
```

Field names `bpm`, `hrv`, `spo2`, `brpm` are on the biometrics page.
`timestamp` in milliseconds, the `data` array, and `links.next` are **ow**.
Stop when `links.next` is absent or the last timestamp does not advance. **ow**

`resting_bpm` and `resting_hrv` are named on the biometrics page for this
endpoint. They showed up nested under sleep and scores in the third-party
models, not on each biometric row. **page** vs **ow**. The scaffold keeps
them on the sleep and scores records.

### `GET /v1/sleep`

One local `date` (`YYYY-MM-DD`) per call. A day can contain more than one
session. There is no multi-day range on this route. **ow**

`user_id` and `date` are what the MCP server sends. **mcp**

**ow** session fields, all optional in their parser:

| Field | Unit |
| --- | --- |
| `id` | string or number |
| `start_timestamp`, `end_timestamp` | Unix **seconds** in live responses they checked |
| `total_sleep_mins`, `deep_sleep_mins`, `light_sleep_mins`, `rem_sleep_mins`, `awake_time_mins` | minutes |
| `avg_heart_rate` | bpm |
| `biometrics.bpm`, `.hrv`, `.spo2`, `.resting_bpm`, `.resting_hrv` | nested, or `{}` |
| `score.value` | 0–100, or `{}` |

Envelope they parse: `{"data": [ session, ... ]}`. **ow**

The biometrics page also names `light_sleep_mins`, `deep_sleep_mins`,
`rem_sleep_mins`, and `score` on `GET /v1/sleep`. **page**

Naps are not labeled. **ow**

### `GET /v1/sleep/details/day`

`date`. Stage intervals for every sleep that day. **ow**

They read `sleep_stages[]` with `start_time`, `end_time`, and `status`
(`awake`, `light`, `deep`, `rem` after lowercasing). **ow**

The biometrics page names `sleep_stages` here. **page**

### `GET /v1/sleep/details/granular`

Listed next to the day route. **page**

Query and body were not in either client. **unverified**

### `GET /v1/scores`

One `date` per call. Envelope `{"data": { ... }}` (object, not a list). **ow**

| Field | Notes |
| --- | --- |
| `date` | `YYYY-MM-DD` |
| `recovery.value` | 0–100 |
| `recovery.stage` | string, meaning not documented in the parser |
| `activity.value`, `activity.avg` | 0–100 on `value` |
| `sleep.value` | 0–100 sleep score |
| `sleep.biometrics.resting_bpm`, `.resting_hrv`, `.hrv`, `.spo2` | nested |

**ow.** The biometrics page names `recovery`, `activity`, and `sleep` on
`GET /v1/scores`. **page**

Scores are 0–100 cloud composites. Recovery appears after five nights. **page**

### `GET /v1/scores/recovery/details`

The biometrics page names `score` on this route. **page**

Query and the rest of the body are **unverified**. The scaffold sends
`user_id` and `date` and returns the JSON.

### `GET /v1/steps`

Listed as the activity endpoint. **page**

The field `steps` is named on the biometrics page. Query and envelope are
**unverified**. The two clients use `/v1/step/details` for daily steps
instead. The scaffold still calls `/v1/steps` and returns the JSON.

### `GET /v1/step/details` and `GET /v1/calorie/details`

`user_id`, `date`, `granularity` of `day`, `week`, `month`, or `year`. **mcp**

The body is the record. There is no `data` wrapper. **ow**

```json
{
  "date": "2026-11-29",
  "granularity": "day",
  "metrics": [
    {"name": "Steps", "value": 8400, "unit": "count"}
  ]
}
```

Step metric names they read: `Steps`, `Distance`. Distance comes back in
kilometers in that connector. Calorie names: `Resting Calories`,
`Total Calories`. Active calories are total minus resting in their code,
because the docs do not say whether step, active, and workout calories
overlap. **ow**

`daily_steps_goal` and `steps_goal_achieved_percentage` are on their step
model only. **ow**

### `GET /v1/activities`

Cursor on `last-timestamp`, plus `user_id` and `limit`. **mcp**

**ow** page record:

| Field | Notes |
| --- | --- |
| `timestamp` | milliseconds, the cursor |
| `name` | string |
| `activities[]` | nested sessions |
| `activities[].likely_name` | workout type |
| `activities[].start_time`, `.end_time` | milliseconds |
| `activities[].calories`, `.distance`, `.active_time`, `.duration` | |
| `activities[].cardio_metrics.avg_bpm`, `.max_bpm`, `.min_bpm` | |

`_workout_name` is an alternate type field their sync mentions. **ow**

### `GET /v1/user` and `GET /v1/device-info`

Listed for both auth modes. **page**

`/v1/user` has been seen as `{"data": {"id", "name"}}` or the same fields at
the top level. **ow**

`/v1/device-info` body is **unverified**.

### Organization routes

Org API key only. **page**

| Path | What the MCP server does with it |
| --- | --- |
| `GET /v1/organizations/users` | `page`, `items_per_page`, `q`. Body has `users[]` (`id`, `email`) and `pagination.page`, `pagination.available_pages`. **mcp** |
| `GET /v1/organizations/users/ids` | no query. **mcp** |
| `/v1/organizations/invite-user`, `/sign-user-up` | named on the API page. Methods not in the MCP server. **unverified** |
| `/v1/organizations/login-tokens`, `/login-qr-code` | named on the API page. **unverified** |
| `/v1/organizations/user-device-lock`, `/device-subscriptions` | named on the API page. **unverified** |

The scaffold implements the reads. It does not implement invites, sign-up,
login tokens, or device lock, so a script cannot mutate the org by accident.

## Rate limits

| Limit | Source |
| --- | --- |
| HTTP 429, with `Retry-After` honored by the first-party client | **mcp** |
| Client-side gap of 0.4 s between calls in that client | **mcp**. This is their courtesy gap, not a published quota |
| 3 concurrent data-download jobs per organization | **page** |
| Computed download window 1–30 days | **page** |
| Raw download window 1–7 days | **page** |
| Up to 2 GB per export file | **page** |
| Download links expire and can be refreshed. Super Admin is required for the batch downloads | **page** |
| Requests per minute | **unverified**. Not printed on the pages that loaded |

No webhooks. Poll. **ow**

## Mobile SDK

Reference home: <https://developers.sensorbio.com/sdk/>.
iOS and Android are version 4.0.0, in guided rollout. Some symbols are still
moving. The two SDKs share `SB_*` types. **page**, **sdk**

| | iOS | Android |
| --- | --- | --- |
| Language | Swift | Kotlin |
| Install | Swift Package `SensorBioSDK` (the marketing page also says CocoaPods; the SDK overview says an xcframework Swift package) | `com.sensorbio:sensorbio-sdk:4.0.0` |
| OS | iOS 18+, Xcode 16.3+ | minSdk 29, compileSdk 36, Java 17 |
| Permissions | Bluetooth, `bluetooth-central` background mode | Bluetooth LE and fine location |

**page**, **sdk**

### Pairing

One transaction: begin pairing, select the device, end pairing. **page**

### Live streams

During a live or manual session the Android facade exposes `SharedFlow`s:
`hr`, `hrv`, `rr`, `snr`, `bbi`, `ppg`. Payloads: `SB_HeartRateSample`,
`SB_HrvSample`, `SB_RespiratoryRateSample`, `SB_SnrSample`, `SB_BbiSample`,
`SB_PpgSample`. Buffered, drop-oldest. **sdk**

The marketing SDK page lists the same set: heart rate, HRV, SpO2, SNR,
beat-to-beat intervals, raw PPG. Respiratory rate is in the stream table and
on the biometrics page ("during an active recording") and is also described
as "not streamed" on the platform comparison table. Those two Sensor Bio
pages disagree. **page** vs **page**

Background sync moves stored data off the band without the app in front.
On-device processing covers HRV, sleep staging, and activity. **page**

### Spot check

A guided still reading of at least 3 minutes. Reported from the app, not
from REST: heart rate, rMSSD, SDNN, mean RR, respiratory rate, a stress
index, LF, HF, LF/HF, Poincaré SD1 and SD2, parasympathetic and sympathetic
scores, SNR in dB. SDK methods `fetchSpotCheckDetails`. **page**

### Names that match across REST and SDK

From the biometrics page, same names on iOS and Android. **page**

| Metric | REST | SDK |
| --- | --- | --- |
| Heart rate | `GET /v1/biometrics` `bpm`, `resting_bpm` | `fetchDailyHR`, `getHRPoints` |
| HRV rMSSD | `hrv`, `resting_hrv` | `fetchDailyHRV`, `getHRVPoints` |
| SpO2 | `spo2` | `fetchDailySpO2` |
| Respiratory rate | `brpm` | `fetchDailyRR`, `getRRPoints` |
| Skin temperature | not listed | `getSkinTemperature` |
| Sleep | `GET /v1/sleep` and `sleep_stages` | `getSleepDetail`, `getSleepSessions` |
| Recovery, activity, steps | `GET /v1/scores`, `/v1/scores/recovery/details`, `/v1/steps` | `fetchDailyRecovery`, `fetchDailyActivityDetail` |
| Spot checks | not listed | `fetchSpotCheckDetails` |

Daily activity detail on iOS carries `SB_DailyActivityDetail`: `score`
(`SB_ActivityScore`, 0–100 float) and `metrics[]` of `SB_StepMetric`
(`.steps`, `.caloriesBurned`, `.distance`, `.totalDuration`). Step points
are per minute when synced locally and per hour when backfilled. **sdk**

## Sampling, raw, and derived

Hardware, model S2001. One multi-LED package, two photodiodes, 3-axis
accelerometer (±8 g default, ±16 g max), skin temperature ±0.1 °C. No GPS.
No gyroscope on the V2 page. IP68. Battery about 5–7 days at the default
duty cycle. On-device buffer about 14 days. BLE 5.0. **page**

PPG front end is 24-bit. Amplitudes are arbitrary units, unfiltered. **page**

| Signal | Kind | Rate | Computed |
| --- | --- | --- | --- |
| PPG green, red, infrared | Raw | 25, 50, or 100 Hz. Default 50 Hz. Default duty cycle 45 s every 5 min. Off unless the org enables raw | Nowhere. The file is the waveform |
| Accelerometer x, y, z | Raw | 50 Hz, always on at that rate on the platform page. Streaming raw accel off the device is a configuration option; the default uplink is motion features, not the raw axes | On device for steps and cadence |
| Skin temperature | Raw sensor, summarized | Once a minute by default | On device. Min, max, average, deviation from the wearer's baseline. Not core temperature. Not in the REST reference |
| Beat-to-beat intervals | Derived | From PPG at 50 Hz or higher | On device. Live SDK stream. Not a REST field |
| Heart rate | Derived | About every 5 min awake, every 2 min in sleep and workouts, in the standard export | On device, bpm. Resting HR in the cloud from sleep |
| HRV | Derived | Every 2 min overnight, and in the day when the wearer is still and the signal is clean | On device, rMSSD in ms. Resting HRV in the cloud. Spot checks add SDNN and frequency-domain measures |
| Respiratory rate | Derived | When enough clean intervals exist | On device, from respiratory sinus arrhythmia in the intervals. Breaths per minute |
| SpO2 | Derived | Needs red and infrared both enabled | Platform, from red and infrared. Wellness trend, not a medical oximeter |
| Steps, distance, calories, active seconds | Derived | | Steps on device, from the accelerometer |
| Sleep stages | Derived | Every 2 min during detected sleep | Mobile app, from HR, HRV, respiratory rate, and movement. Awake, light, deep, REM. Without enough PPG sampling the night is light, deep, and wake |
| Sleep, recovery, activity scores | Derived | Daily | Cloud, 0–100. Recovery after 5 nights |

**page**

## Dashboard export

Remote Monitoring dashboard, Data Download Jobs. Computed metrics or raw
sensor data, CSV or JSON, anonymized if you ask. Sent by email as well as
downloaded. **page**

| Job | Window | Format in the docs |
| --- | --- | --- |
| Computed metrics | 1–30 days | CSV or JSON, up to 2 GB |
| Raw sensor data | 1–7 days | CSV (dashboard examples). JSON is also named for downloads on the raw-PPG article |

Raw PPG columns on the raw-data page: `ts` (nanoseconds), `green`, `ir`,
`red` (arbitrary units). Raw accel columns on that page: `ts` (milliseconds),
`x`, `y`, `z` (m/s²). **page**

The SDK offline export writes one CSV per stream and says those rows match
the web device-data download byte for byte. Stream file names:
`ppg`, `imu`, `gyro`, `ecg`, `events`, `steps`, `activity`,
`skin_temperature`, `battery`, `afe_settings`, `worn`, `motion`,
`continuous_hr`, `sleep_wake`, `bbi`, `bookends`, `ppg_results`.
First column `ts(ns)`. PPG has five channel columns; an absent channel is an
empty field. The five header names are not printed. **sdk**

That stream list is wider than the four-column raw-data page. Parse by
header, not by a fixed column count.

A ZIP of those files is **unverified**. The scaffold loader accepts one
anyway: any `*.csv` member, plus a `META.txt`.

## Scaffold

The landing page in this repo is Next.js. The Sensor Bio client is Python
and lives in `sensorbio/`. Tests have no runtime network dependency.
Live calls need `httpx[http2]`.

```python
from sensorbio import SensorBioClient, load_export

client = SensorBioClient.from_env()  # SENSORBIO_API_KEY
samples = client.get_biometrics(user_id, last_timestamp=0, limit=50)
night = client.get_sleep(user_id, "2026-11-29")
bundle = load_export("sensorbio/fixtures/synthetic_export.zip")
```

`load_export` returns typed records and `as_rows()` for a tidy table. If
pandas is installed, `as_dataframe()` wraps those rows. The checked-in zip
is synthetic.

Inject a transport to call the client with no key and no network. See
`tests/unit/test_sensorbio.py`.

## Sources

- <https://developers.sensorbio.com/>
- <https://developers.sensorbio.com/sdk/>
- <https://developers.sensorbio.com/sdk/ios/>
- <https://developers.sensorbio.com/sdk/android/the-sensorbiosdk-facade/>
- <https://developers.sensorbio.com/sdk/android/minting-sdk-tokens-your-backend/>
- <https://developers.sensorbio.com/sdk/android/server-apis-flat-on-the-facade/>
- <https://developers.sensorbio.com/sdk/ios/server-apis-async-await/>
- <https://sensorbio.com/integrations/api/>
- <https://sensorbio.com/integrations/sdk/>
- <https://sensorbio.com/integrations/raw-data/>
- <https://sensorbio.com/biometrics/>
- <https://sensorbio.com/product/sensor-bio-v2/>
- <https://sensorbio.com/platform/wearable-api/>
- <https://sensorbio.com/platform/dashboard/>
- <https://sensorbio.com/the-signal/raw-ppg-access/>
- <https://sensorbio.com/the-signal/photoplethysmography-ppg/>
- <https://github.com/GetSensr-io/sensorbio-mcp-server>
- <https://github.com/the-momentum/open-wearables>
- <https://openwearables.io/docs/providers/sensorbio-api-integration>
