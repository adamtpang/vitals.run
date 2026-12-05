# Sensor Bio platform: what data we actually have

Checked Fri Dec 4, 2026, 6:45 to 7:10 PM CT, from Adam's signed-in Helium session on bubba and from the live REST API.
Everything below was read, counted or tested. Nothing is invented. Other participants' names and emails are not in this file.
Wellness device: no diagnostic claims.

## One-slide summary (lift into the deck)

- 46 people are in the org "UT Silicon Hills Hackathon". 22 of them have a band that has synced data. About 15 to 19 of them have data on any given day.
- We have 6 days of band data from the hackathon wearers (Nov 29 to Dec 4), plus older history for a few people (one has data back to Aug 16).
- About 72,000 biometric readings across those 22 people, one reading about every 2 minutes: heart rate, HRV, SpO2, breathing rate.
- Daily scores for sleep, recovery and activity exist for 12 to 16 people per day from Nov 30 on.
- Raw heart waveform (PPG, green light at 50 Hz) is switched on for this org. It comes through a Raw Sensor Data export or the live SDK. Not tested yet.
- No ECG, no rhythm or AFib flag, no blood pressure, no VO2max anywhere on the platform.

## Platform map (every tab)

Left nav: Remote Monitoring, Live Dashboard, Signal Studio, User Management, Customizations, Data Download Jobs, User Access, Notification Status, API Keys, SDK Keys, API Documentation, SDK Documentation.
There is no separate "Adherence" tab. Adherence reports live inside Customizations (daily or weekly email, currently off).

| Tab | What it gives us |
| --- | --- |
| Remote Monitoring | One row per member per day. Columns: Name, Email, Recovery, Sleep, Activity, Steps (with personal average), Calories (with personal average), HRV, RHR, Resp. Date arrows go back day by day (URL takes `?date=YYYYMMDD`). Filters: search, group, "Show Active". Buttons: Report, Send Notification, Download, Clear Cache (we used only Download, see below). |
| Live Dashboard | Latest reading per member with a "how long ago" stamp: Heart Rate, HRV, Resp Rate, Temperature (skin, in F), Battery. Pages of 10. This is where skin temperature shows up. |
| Signal Studio | Rule builder that emails people when conditions match. We did not save or activate anything. One rule already exists (created Dec 3, live Dec 4: sleep duration, deep sleep, nocturnal HRV, recovery and active minutes, emails once). Signal library below. |
| User Management | 46 active users. Fields: role, joined date, device serial, link state, last synced, battery, login activity (app and web), group, SDK alias. Actions exist to invite, assign group, remove. We changed none of them. |
| Customizations | Org settings: push notifications, mobile app tiles and tabs, adherence reports, web features, surveys, widgets, plus read-only staff settings (service grants, sensor config). See "Sensor settings". |
| Data Download Jobs | History of exports. 31 jobs now. Includes organizer runs of Raw Data and Computed Metrics for 42 users earlier today, one failed at 99 percent. Rows show type, status, progress, user count, who asked. The "View Details" button did not open anything for us. |
| User Access | Activation codes and subscriptions. 46 members, 53 codes, 46 activated, 5 unclaimed. Service period: unlimited, started Nov 10, 2026. Device type: Sensr v2. |
| Notification Status | Scheduled and delivered notifications. Page showed "Error while retrieving notifications". |
| API Keys / SDK Keys | Key management. Secrets are shown once. See "Keys". |
| API / SDK Documentation | Public docs at developers.sensorbio.com. The REST reference did not load for us. The SDK overview did. |

## Remote Monitoring coverage (people x days)

Table lists all 46 members. Users with any metric that day (member list is the same 46 every day):

| Day | Members with any data | With recovery, sleep, HRV, RHR, resp |
| --- | --- | --- |
| Nov 25 to Nov 28 | 15 to 16 | 11 to 14 (older bands, before the hackathon) |
| Nov 29 | 15 | 13 (steps and calories first) |
| Nov 30 | 19 | 12 |
| Dec 1 | 18 | 15 |
| Dec 2 | 18 | 16 |
| Dec 3 | 19 | 16 |
| Dec 4 (partial day at 6 PM CT) | 20 | 11 |

Not every member wears a band: 22 of 46 have a device that has synced. The rest show dashes.

Adam's own row (Remote Monitoring):

| Day | Recovery | Sleep | Activity | Steps | Calories | HRV | RHR | Resp |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Nov 29 | none | none | 7 | 1,238 | 36 | none | none | none |
| Nov 30 | 60 | 100 | 16 | 2,441 | 70 | 45 | 66 | 13.6 |
| Dec 1 | 70 | 92 | 8 | 1,215 | 39 | 50 | 61 | 13.7 |
| Dec 2 | 50 | 99 | 57 | 10,798 | 295 | 29 | 64 | 14.7 |
| Dec 3 | 28 | 74 | 20 | 4,055 | 112 | 25 | 71 | 15.3 |
| Dec 4 (so far) | 70 | 95 | 12 | 1,474 | 45 | 30 | 62 | 13.4 |

Read: across Dec 1 to Dec 3 his HRV fell from 50 to 25 and resting HR rose from 61 to 71 while recovery fell from 70 to 28. That is a real example of the signals moving together.
Note: the recovery score appeared on Nov 30, earlier than the "needs 5 nights" note in api-sdk.md. Treat that note as wrong for this org.

Screenshots (column headers and Adam's own row only): `/workspace/sensorbio/rpm/01-rpm-columns.png`, `03-rpm-adam-row.png`, `02-signal-studio-library.png`.

## REST API test (live, read-only, org key, HTTP/2)

Client: the repo's `sensorbio/` client, from bubba. Header `Authorization: APIKey <key>`. Base `https://api.sensorbio.com`. An org key works with a `user_id` parameter for any member.

| Endpoint | Result |
| --- | --- |
| `GET /v1/organizations/users` | Works. 46 users, one page. Fields: id, name, email, birthday, gender, height, weight, goals. Treat as personal data. |
| `GET /v1/device-info?user_id=` | Works. 22 users have a device. Fields: type, battery %, last battery update, last data upload, tz offset. |
| `GET /v1/biometrics?user_id=&last-timestamp=0&limit=50` | Works for 22 users. 71,929 rows total, median 3,656 per user, max 6,499. Page size capped at 50, follow `links.next`. About 2 minutes between rows. Fields: timestamp (ms), tz_offset_mins, state, bpm, spo2, brpm, hrv, resting_bpm, resting_hrv, additional_biometrics (empty). A reading is 0 when that metric was not measured in that window. Non-zero counts: bpm 71,920 (22 users), brpm 54,990 (22), hrv 44,253 (22), spo2 37,128 (21). resting_bpm and resting_hrv were all 0 in Adam's rows, so use the daily RHR instead. |
| `GET /v1/sleep?user_id=&date=YYYY-MM-DD` | Works. Per session: start, end, light, deep, REM, awake minutes, arousal count, fall asleep minutes, sleep onset, wakeup, a score, 11 named metrics. 12 to 17 users have a sleep session on each day Nov 29 to Dec 4. 15 users have 3 or more nights. |
| `GET /v1/sleep/details/day` | Works. Stage segments (Adam: 26 segments for one night), stage percentages, totals, number of awakenings. |
| `GET /v1/scores?user_id=&date=` | Works. Activity, recovery, sleep, each with value, personal average, goal, and a "processing" flag. Recovery above 0 for 12 to 16 users per day from Nov 30. |
| `GET /v1/scores/recovery/details?granularity=day or week` | Works. Score, baseline, change vs baseline, daily points. |
| `GET /v1/step/details?granularity=day, week or month` | Works. Steps and calories series with goals. Hourly is rejected. |
| `GET /v1/steps?last-timestamp=0&limit=` | Works. Per-minute steps, distance, step calories. `last-timestamp` is required. |
| `GET /v1/activities` | Works, no errors. 11 users have at least one workout. Adam has none. |
| `GET /v1/user` | Fails with 500 for an org key (needs a user token). |
| `GET /v1/sleep/details/granular` | Needs a `granularity` value. We tried day, granular, minute and 5min and all were rejected. Valid value not found yet. |
| `GET /v1/calorie/details` | Needs `granularity`. Not tested with a valid value (day, week and month work on the step endpoint). |

Never in the API: raw PPG, beat-to-beat intervals, skin temperature, spot checks, ECG. Webhooks are switched off for the org.

## Heart-relevant signals

| Signal | Rating | Where it lives and what we saw |
| --- | --- | --- |
| Heart rate over time | Available | API biometrics, about every 2 minutes, 22 people. Live Dashboard shows latest. Range in Adam's rows 38 to 182 bpm. |
| Resting heart rate | Available (daily) | RPM "RHR" column, Signal Studio "Resting HR" and "Sleep Avg HR". The API field `resting_bpm` was empty. |
| HRV | Available | API `hrv` (44k readings), RPM "HRV", Signal Studio "HRV (Avg)" and "Nocturnal HRV", sleep HRV in recovery. The platform does not label the measure on screen. Earlier docs call it RMSSD. Not confirmed here. |
| SpO2 | Available | API `spo2` (21 users), Signal Studio "SpO2 (Avg)" and "Sleep SpO2". Adam's values 86.5 to 100. |
| Respiratory rate | Available | API `brpm`, RPM "Resp", Signal Studio "Resp Rate (Avg)" and "Sleep Resp Rate". |
| Skin temperature | Partly | Live Dashboard "Temperature" in F. Sensor config logs it once a minute. Not in the REST API. |
| Raw PPG waveform | Partly | Enabled for this org (settings below). Delivered by the Raw Sensor Data export or the live SDK. We did not open a raw file. |
| Beat-to-beat intervals | Partly | Computed-metrics export lists "Inter-beat Intervals (IBI)" but labels it legacy, for data up to Jan 08, 2026. For our data, the SDK live stream or the raw PPG is the way. Not tested. |
| Recovery score | Available | API and RPM. |
| Sleep stages | Available | API sleep details, export "Sleep Stages". |
| Spot check | Partly | Export lists "Spot Check", phone app records it (3 minutes). Not in the REST API. No spot-check files seen yet. |
| ECG or rhythm, AFib or irregular rhythm flag | Not available | Not in the Signal Studio library, the export list or the API. "Heart Health" service is off for this org. |
| Blood pressure | Not available | Nowhere. |
| VO2max | Not available | Nowhere. |

Signal Studio library (the signals the platform computes): Cardiovascular: Heart Rate (Avg), HRV (Avg), Resting HR, Nocturnal HRV, Sleep Avg HR. Respiratory: Resp Rate (Avg), SpO2 (Avg), Sleep Resp Rate, Sleep SpO2. Sleep: Duration, Efficiency, Deep, Light. Activity: Daily Steps, Calories Burned, Active Minutes. Scores: Sleep, Recovery, Activity.

## Sensor settings for this org (read-only view)

- Device type Sensr v2, firmware 2.2.2.
- Passive mode: raw PPG on, green only, 50 Hz, 45 seconds every 300 seconds. Raw accelerometer on, 50 Hz, continuous. Skin temperature once a minute.
- During rest mode (on): raw PPG on with green, red and infrared, 50 Hz, 60 seconds every 120 seconds. Accelerometer 50 Hz continuous. Skin temperature on.
- Active state and spot check: raw PPG with green, red and infrared at 50 Hz, accelerometer 50 Hz, spot check 3 minutes. Maximum manual scan 5 minutes.
- Services granted: User Access, SDK, API, Signal Studio, Data Download, Notifications, Advanced Sensor Config. Not granted: Webhooks, Coaching Insights, Heart Health, Custom Workflow.
- Recovery score is computed by Sensor Bio's backend.

## Data download (Remote Monitoring "Download" button)

Dialog fields: email to send to (prefilled with the organizer's own email), from and to dates, data type tabs "Computed Metrics" and "Raw Sensor Data", output CSV, anonymize toggle, flat export toggle.
Computed Metrics options: Activity (Steps, Calories); Daily Scores (Activity, Sleep, Recovery, Circadian); Sleep Stages; Biometrics (HR, HRV, Respiratory Rate); Inter-beat Intervals (legacy, to Jan 08, 2026); Workout Biometrics; Spot Check; Workouts.
We did not open the Raw Sensor Data tab, so its option list is still unread.

What we ran: one Computed Metrics export, all 46 users, Nov 24 to Dec 4, every option except legacy IBI, CSV, anonymized, flat export (one CSV per user and data group in one ZIP), sent to the organizer's own email only. Job `5e860c94-1ad5-4faa-812b-0fef92f498f2`, shows Completed at 7:04 PM CT. The "ready" email had not reached the inbox we can read when we checked (about 7:08 PM CT). Nothing is in `/workspace/sensorbio/data/` yet.
Not run: a Raw Sensor Data export.

## Keys

- Two keys named `hackthewaveform-team19` were created today, one API key (expires Jun 2027 per list, status Active) and one SDK key (no expiry). Both values are only in `the local gitignored .env` as `SENSORBIO_API_KEY` and `SENSORBIO_SDK_KEY`. `.env` is gitignored (rule `.env*`). Not printed or committed.
- A separate API key named "sensor bio" (created Dec 4, never used) already existed. Its secret is not recoverable, so we made our own.
- To revoke after the event: API Keys and SDK Keys pages.

## What the SDK can give us live

Source: developers.sensorbio.com/sdk (overview page read today) and the earlier notes in api-sdk.md. We did not read the full iOS or Android references today, so method names are not listed here.

- Native mobile SDKs: iOS (Swift, Swift Package or CocoaPods `SensorBioSDK`) and Android (Kotlin, Maven `com.sensorbio:sensorbio-sdk`). No web or desktop SDK.
- Pair a band, stream live biometrics, control recording, sync history, and read sleep, activity and recovery insights.
- Live stream while connected (per earlier notes): HR, HRV, SpO2, signal quality, beat-to-beat intervals, raw PPG. Org settings above confirm raw PPG at 50 Hz is turned on.
- Sign-in: our backend exchanges the SDK key for a single-use token with `POST /sdk/v1/token`, and the app hands that token to the SDK. So a live demo needs a small backend plus a phone app on the band. The SDK key is only for that.
- Android and iOS parity: both expose the same domain types.

## Heart angle ideas (only signals that exist; wellness framing)

1. **Week-of-strain map for the room.** Use the API for all 22 wearers: daily resting HR, HRV, SpO2, breathing rate and recovery before and during the hackathon. Show who is trending toward higher heart load against their own baseline, as a nudge to rest, never a diagnosis. Adam's own Dec 1 to Dec 3 drop (HRV 50 to 25, RHR 61 to 71, recovery 70 to 28) is the lead example. Real data, works today, strong "everyone's data" story.
2. **Overnight heart-and-breath baseline coach.** Combine sleep HR, nocturnal HRV, sleep SpO2 and sleep breathing rate into one "how hard did your heart recover overnight" card, plus a plain-language action (easy day or normal day). Built from `/v1/sleep`, `/v1/scores` and `/v1/biometrics`. Frame as a heart-health habit tool, since heart disease is the leading cause of death and these are the everyday signals tied to it.
3. **Raw pulse waveform explorer.** Pull the raw PPG from the Raw Sensor Data export or a live SDK session, compute our own beat-to-beat intervals, and compare against the band's HRV. The new part is showing the waveform behind the number. Depends on getting a raw file first, which we have not done.

## Next steps

1. Find the export email or its download link (job `5e860c94...`), copy the ZIP to `/workspace/sensorbio/data/`, and record columns, rows, users and date range here.
2. Open the Raw Sensor Data tab, read its options, and run one export for Adam alone (his own raw PPG) to confirm what a raw file holds.
3. Find the valid `granularity` for `/v1/sleep/details/granular` and `/v1/calorie/details`.
4. Read the full iOS or Android SDK reference for live-stream method names before choosing idea 3.
