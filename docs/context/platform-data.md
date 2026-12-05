# Sensor Bio platform: what data we actually have

Checked Fri Dec 4, 2026, 6:45 to 7:25 PM CT, from the builder's signed-in platform session and from the live REST API.
Everything below was read, counted or tested. Nothing is invented. Other participants' names and emails are not in this file.
Wellness device: no diagnostic claims.

## One-slide summary (lift into the deck)

- 46 people are in the org "UT Silicon Hills Hackathon". 22 of them have a band that has synced data. About 15 to 19 of them have data on any given day.
- We have 6 days of band data from the hackathon wearers (Nov 29 to Dec 4), plus older history for a few people (one has data back to Aug 16).
- About 72,000 biometric readings across those 22 people, one reading about every 2 minutes: heart rate, HRV (confirmed RMSSD in the export), SpO2, breathing rate.
- Daily scores for sleep, recovery and activity exist for 12 to 16 people per day from Nov 30 on. A circadian score column exists in the export but was blank.
- Raw PPG is real: the builder's 7-day raw export has 21.5 million IMU/PPG rows at 50 Hz, plus 110,284 official beat-to-beat intervals. Green-only bursts in passive mode, green+red+IR in rest mode. No gyroscope on Sensr V2.
- No ECG, no rhythm or AFib flag, no blood pressure, no VO2max on the platform or in the exports. The iOS/Android SDK facade still publishes an `ecg` stream; we have not confirmed the V2 band emits it, and Heart Health is off for this org.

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
| Data Download Jobs | History of exports. 32 jobs after our two runs. View Details opens a modal with status, metrics, and a fresh download link (links are minted when you open the job; the ready email has no file link). Organizer runs earlier today: Computed Metrics for 42 users, Raw Data for 42 users (failed at 99 percent), and a 1-user Raw Data job that was not ours. |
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

The builder's own row (Remote Monitoring):

| Day | Recovery | Sleep | Activity | Steps | Calories | HRV | RHR | Resp |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Nov 29 | none | none | 7 | 1,238 | 36 | none | none | none |
| Nov 30 | 60 | 100 | 16 | 2,441 | 70 | 45 | 66 | 13.6 |
| Dec 1 | 70 | 92 | 8 | 1,215 | 39 | 50 | 61 | 13.7 |
| Dec 2 | 50 | 99 | 57 | 10,798 | 295 | 29 | 64 | 14.7 |
| Dec 3 | 28 | 74 | 20 | 4,055 | 112 | 25 | 71 | 15.3 |
| Dec 4 (so far) | 70 | 95 | 12 | 1,474 | 45 | 30 | 62 | 13.4 |

Read: across Dec 1 to Dec 3 the builder's HRV fell from 50 to 25 and resting HR rose from 61 to 71 while recovery fell from 70 to 28. That is a real example of the signals moving together.
Note: the recovery score appeared on Nov 30, earlier than the "needs 5 nights" note in api-sdk.md. Treat that note as wrong for this org.

Screenshots of the column headers and the builder's row were taken during the survey. They are not in this repo.

## REST API test (live, read-only, org key, HTTP/2)

Client: the repo's `sensorbio/` client. Header `Authorization: APIKey <key>`. Base `https://api.sensorbio.com`. An org key works with a `user_id` parameter for any member.

| Endpoint | Result |
| --- | --- |
| `GET /v1/organizations/users` | Works. 46 users, one page. Fields: id, name, email, birthday, gender, height, weight, goals. Treat as personal data. Do not store those fields in this repo. |
| `GET /v1/device-info?user_id=` | Works. 22 users have a device. Fields: type, battery %, last battery update, last data upload, tz offset. |
| `GET /v1/biometrics?user_id=&last-timestamp=0&limit=50` | Works for 22 users. 71,929 rows total, median 3,656 per user, max 6,499. Page size capped at 50, follow `links.next`. About 2 minutes between rows. Fields: timestamp (ms), tz_offset_mins, state, bpm, spo2, brpm, hrv, resting_bpm, resting_hrv, additional_biometrics (empty). A reading is 0 when that metric was not measured in that window. Non-zero counts: bpm 71,920 (22 users), brpm 54,990 (22), hrv 44,253 (22), spo2 37,128 (21). resting_bpm and resting_hrv were all 0 in the builder's rows, so use the daily RHR instead. |
| `GET /v1/sleep?user_id=&date=YYYY-MM-DD` | Works. Per session: start, end, light, deep, REM, awake minutes, arousal count, fall asleep minutes, sleep onset, wakeup, a score, 11 named metrics. 12 to 17 users have a sleep session on each day Nov 29 to Dec 4. 15 users have 3 or more nights. |
| `GET /v1/sleep/details/day` | Works. Stage segments (the builder: 26 segments for one night), stage percentages, totals, number of awakenings. |
| `GET /v1/scores?user_id=&date=` | Works. Activity, recovery, sleep, each with value, personal average, goal, and a "processing" flag. Recovery above 0 for 12 to 16 users per day from Nov 30. |
| `GET /v1/scores/recovery/details?granularity=day or week` | Works. Score, baseline, change vs baseline, daily points. |
| `GET /v1/step/details?granularity=day, week or month` | Works. Steps and calories series with goals. Hourly is rejected. |
| `GET /v1/steps?last-timestamp=0&limit=` | Works. Per-minute steps, distance, step calories. `last-timestamp` is required. |
| `GET /v1/activities` | Works, no errors. 11 users have at least one workout. The builder has none. |
| `GET /v1/user` | Fails with 500 for an org key (needs a user token). |
| `GET /v1/sleep/details/granular` | Works with `granularity=week` or `month`. Returns average sleep-detail metrics. `day` is rejected. |
| `GET /v1/calorie/details` | Works with `granularity=day`, `week`, or `month`. Includes resting and other calorie series and a daily goal (500 kcal in the builder's response). |

Never in the API: raw PPG, beat-to-beat intervals, skin temperature, spot checks, ECG. Webhooks are switched off for the org.

## Heart-relevant signals

| Signal | Rating | Where it lives and what we saw |
| --- | --- | --- |
| Heart rate over time | Available | API biometrics, about every 2 minutes, 22 people. Live Dashboard shows latest. Range in the builder's rows 38 to 182 bpm. |
| Resting heart rate | Available (daily) | RPM "RHR" column, Signal Studio "Resting HR" and "Sleep Avg HR". The API field `resting_bpm` was empty. |
| HRV | Available | Confirmed RMSSD. The computed export column is `hrv_rmssd_ms`, and sleep files have `sleep_*_hrv_rmssd_ms`. Also in the API, RPM, and Signal Studio. |
| SpO2 | Available | API `spo2` (21 users), Signal Studio "SpO2 (Avg)" and "Sleep SpO2". The builder's values 86.5 to 100. |
| Respiratory rate | Available | API `brpm`, RPM "Resp", Signal Studio "Resp Rate (Avg)" and "Sleep Resp Rate". |
| Skin temperature | Available (raw + live) | Live Dashboard in F. Raw export column `temperature_degC` (the builder: 7,006 values, about once a minute, 15.9 to 36.0 C). Not in the REST API. |
| Raw PPG waveform | Available | Raw export and live SDK. The builder: 21,507,762 rows in `raw_imu_ppg` (accel at 50 Hz continuous, PPG duty-cycled at about 50 Hz). Passive windows are green only (about 42 to 45 s). Rest-mode windows include green, red, and IR (about 58 to 60 s). See the raw export section. |
| Beat-to-beat intervals | Available (raw + SDK) | Raw export option "IBI, only for data from Jan 09, 2026" (our dates qualify). The builder: 110,284 official `bbiVal` values in ms, Nov 29 to Dec 4. The computed-metrics IBI option is the legacy path, for data up to Jan 08, 2026, and we did not use it. IBI can also be derived from PPG (sanity check below). |
| Recovery score | Available | API and RPM. |
| Sleep stages | Available | API sleep details, export "Sleep Stages". |
| Spot check | Available for others, not the builder | In the computed workouts export, `category=spot_check` (10 sessions across the org, 0 for the builder). Details live in `details_json`. The SDK builds the report on-phone from BBI. Not in the REST API. |
| ECG or rhythm, AFib or irregular rhythm flag | Not available on the platform | Not in Signal Studio, the export list, or the REST API. Heart Health is off. The native SDK facade still exposes an `ecg` publisher; unconfirmed on Sensr V2. |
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

Dialog fields: email to send to (prefilled with the builder's own email), from and to dates, data type tabs "Computed Metrics" and "Raw Sensor Data", output CSV, anonymize toggle, flat export toggle.
The ready email (`Your Data Download is Ready`, from support@sensorbio.com to the builder's own email) has no file link. Open the job under Data Download Jobs; a fresh download link is minted each time.

Computed Metrics options: Activity (Steps, Calories); Daily Scores (Activity, Sleep, Recovery, Circadian); Sleep Stages; Biometrics (HR, HRV, Respiratory Rate); Inter-beat Intervals (legacy, to Jan 08, 2026); Workout Biometrics; Spot Check; Workouts.

Raw Sensor Data options: Inter-beat Intervals (IBI), only for data from Jan 09, 2026; Accelerometer; Gyroscope; PPG; Skin Temperature. A raw export cannot exceed 7 days (an 11-day range was rejected).

### Computed Metrics export we ran

All 46 members selected, Nov 24 to Dec 4, every option except legacy IBI, CSV, anonymized, flat ZIP, sent to the builder's own email only. Completed at 7:04 PM CT. The ready email arrived at 7:04 PM CT (01:04 AM UTC Dec 5). The email says 20 of 46 users were exported. Files kept until Mar 4, 2027.

The ZIP is about 1.69 MB. No emails or names in the CSVs. Files are keyed by `user_id`. Do not commit the ZIP, the ids, or the CSVs.

README date range inside the export: 2026-11-24 to 2026-12-04 inclusive. Metrics: activity, daily_scores, sleep, biometrics, workout_biometrics, spot_check, workout.

| Folder | Users with a file | Rows | Columns (short) |
| --- | --- | --- | --- |
| activity/ | 20 | 24,437 (builder 374) | user_id, date, local_time, timestamp_ms, steps, walking_distance_meters, total_step_calories, active_seconds, workout_calories, workout_step_calories, workout_seconds. One row per recorded minute. |
| biometrics/ | 20 | 85,453 (builder 2,000) | user_id, date, local_time, timestamp_ms, heart_rate_bpm, respiratory_rate_brpm, hrv_rmssd_ms, spo2_pct, plus workout_* fields. |
| sleep_and_scores/ | 19 | 170 (builder 5, Nov 30 to Dec 4) | Sleep stages and timings, sleep/recovery scores, sleep HR and HRV (min/avg/max/resting, RMSSD), daily_sleep_score, daily_recovery_score, daily_activity_score, daily_circadian_score (all blank). |
| workouts/ | 7 | 27 | category, workout_type, name, start/end, duration, details_json. Categories: 17 general_cardio, 10 spot_check. The builder has no file. |
| no_data/ | 14 | 80 (builder 5 days, Nov 24 to 28) | user_id, date, metrics_without_data. |
| manifest.csv | 24 user ids |  | Rows written per folder. 20 have metric data; 4 appear only in no_data. Do not copy those ids into git. |

### Raw Sensor Data export we ran (the builder only)

The builder's row only, Nov 28 to Dec 4 (7-day cap), all raw options, CSV, anonymized, flat ZIP, sent to the builder's own email only. Completed at 7:19 PM CT. Status: generated IBI, Accelerometer, PPG, and Skin Temperature. No gyroscope data (Sensr V2). Nov 28 is listed in no_data, as expected. Full ZIP is 246 MB (1.85 GB uncompressed). It is not in this repo. It stays on the builder's machine.

A local working copy, not committed, held the export README, the manifest, the builder's no_data file, the full beat-to-beat and temperature CSV, and a 15-second PPG excerpt.

| File | Rows | What we saw |
| --- | --- | --- |
| raw IMU and PPG (in the ZIP only) | 21,507,762 | Columns: user_id, date, ts(ns), accX, accY, accZ, ppg_green, ppg_red, ppg_ir. No gyro columns. Accel is nearly continuous at about 50 Hz. PPG is duty-cycled at about 50 Hz. Dates: Nov 29 (95k rows, a short start) through Dec 4 (4.6M). Span about Nov 29 5:37 PM CT to Dec 4 7:09 PM CT. |
| beat-to-beat and temperature CSV | 117,287 | Columns: user_id, date, ts(ns), bbiVal, temperature_degC. 110,284 nonzero IBIs (median 776 ms, about 77 bpm, range 300 to 1973 ms). 7,006 nonzero temperatures (15.9 to 36.0 C). Official HRV from continuous IBI segments (gap under 2 s, at least 10 beats): median RMSSD 30.9 ms. |

PPG peak-detection sanity check (Python, no special libraries): a Dec 1 rest-mode window of 58 s, 2,900 samples, green+red+IR present, about 49.6 to 50 Hz. A simple high-pass peak detector on green produced 55 IBIs, median 865 ms, versus 65 official IBIs in the same window with median 852 ms (13 ms / 1.5% difference). Derived heart rate was 69 bpm. A quick RMSSD from those peaks (317 ms) did not match official RMSSD, so use the official `bbiVal` series for HRV, and treat DIY peaks as good enough for a waveform demo and a rough heart rate, not for a published HRV number.

## Keys

- A team API key (expires Jun 2027 per the key list, status Active) and a team SDK key (no expiry) were created for this hackathon. Both secret values live only in the local gitignored `.env` as `SENSORBIO_API_KEY` and `SENSORBIO_SDK_KEY`. Not printed or committed.
- A separate API key created Dec 4 had never been used. Its secret is not recoverable, so the team made its own.
- To revoke after the event: API Keys and SDK Keys pages.

## What the SDK can give us live

Sources read today: [SDK overview](https://developers.sensorbio.com/sdk/), [iOS facade](https://developers.sensorbio.com/sdk/ios/the-sb-sdk-facade/), [Android facade](https://developers.sensorbio.com/sdk/android/the-sensorbiosdk-facade/), [iOS BLE control](https://developers.sensorbio.com/sdk/ios/ble-device-control/), and [iOS authentication](https://developers.sensorbio.com/sdk/ios/authentication/). The docs nav lists only iOS and Android. No web, JavaScript, React Native, or Flutter SDK.

A live demo needs a native iOS or Android app, plus a small backend. The backend holds the SDK key and calls `POST https://api.sensorbio.com/sdk/v1/token` with an `Authorization: SDKKey` header to mint a single-use token (default 5 minutes). The app sets `SB_SDK.sdkCredentials` and calls `registerUser`. The long-lived key must not ship in the app.

Live streams while the band is connected (iOS Combine subjects; Android SharedFlow):

- `hr` (bpm), `hrv` (ms), `rr` (breaths/min), `spo2` (%), `snr` (dB)
- `bbi` (ms, beat-to-beat)
- `ppg` (raw)
- `ecg` (raw publisher exists; unconfirmed on Sensr V2, and Heart Health is off)

Spot check: `recordDetailedBiometrics(duration:minDuration:)`. The report is computed on the phone from BBI (bioedge), published on `spotCheckReport` before upload, and works offline. A window with no BBI is rejected (`insufficientData`). Fetch a stored report later with `fetchSpotCheckDetails(id:)`. Org default spot-check length is 3 minutes, max manual scan 5 minutes.

Also: `recordActivity`, `recordMeditation`, pause/resume, automatic sync and upload, and `recordingHRSeries` for a per-second HR chart during a recording (do not build that chart from the live `hr` stream, which has holes on Bluetooth drops).

## Heart angle ideas (only signals that exist; wellness framing)

1. **Week-of-strain map for the room.** Use the API for all 22 wearers: daily resting HR, HRV, SpO2, breathing rate and recovery before and during the hackathon. Show who is trending toward higher heart load against their own baseline, as a nudge to rest, never a diagnosis. The builder's own Dec 1 to Dec 3 drop (HRV 50 to 25, RHR 61 to 71, recovery 70 to 28) is the lead example. Real data, works today, strong "everyone's data" story.
2. **Overnight heart-and-breath baseline coach.** Combine sleep HR, nocturnal HRV, sleep SpO2 and sleep breathing rate into one "how hard did your heart recover overnight" card, plus a plain-language action (easy day or normal day). Built from `/v1/sleep`, `/v1/scores` and `/v1/biometrics`. Frame as a heart-health habit tool, since heart disease is the leading cause of death and these are the everyday signals tied to it.
3. **Raw pulse waveform explorer.** The builder's raw PPG and official IBI are on the builder's machine, not in git. Show the waveform behind the number, overlay official beat-to-beat intervals, and optionally a live SDK spot check on stage. Use official `bbiVal` for HRV, not a quick peak detector.

## Next steps

1. If you want the full 246 MB raw ZIP in the repo's ignored `data/` folder, copy it from the builder's machine. Do not commit it.
2. For a live on-stage waveform from the band, start a native iOS or Android shell that calls `recordDetailedBiometrics` and plots `ppg` / `bbi`. There is no web or React Native SDK. The website demo can replay an export instead.
3. Spot checks: the builder has none in the export yet. A 3-minute spot check on the official app would give the team a scored example.
