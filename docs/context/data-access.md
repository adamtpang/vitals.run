# Data access

What the kickoff materials and the Sensor Bio platform overview actually say about data, plus a short note on public docs and a login-walled page. Nothing here was invented.

## From the kickoff deck

Slide 5, "Your data":

- Title: "You can use everyone’s data."
- Restriction: "No firmware access."
- Portal: platform.sensorbio.com

This is a change from the earlier working assumption that a team could only use its own wearer’s band. The slide itself does not define the scope: all hackathon participants or only people in one organization; computed scores or raw waveforms; identifiable fields such as email. Confirm on the org dashboard tonight before building a cohort feature that depends on it.

Slide 6, "Getting your API and SDK keys":

1. Log in at platform.sensorbio.com
2. Open Developer Tools in the left panel
3. Create your API and SDK keys
4. Read the docs at developers.sensorbio.com

The deck does not document endpoints, sampling rates, or which metrics each key can read.

## From the platform overview video

Video: [Sensor Bio - Platform Overview](https://www.youtube.com/watch?v=G_5n6vVRl5g), uploaded October 19, 2026, 9:39 long. This is a product tour of the web hub (captions call it the "staging platform"), not the Friday kickoff talk. Full cleaned transcript: `kickoff-transcript.md`.

### Remote Monitoring (chapter at 0:22)

The Remote Monitoring tab "opens up an individual participant data view." The table "shows members along with their email, scores, and data metrics." You can "view any participant's data from the previous night," move between days with arrows or a calendar, and filter with "show active."

You can send in-app notifications to one person, a group, a cohort, or everyone (example given: "Charge your device"), including a scheduled send in the user's local time, or send now.

Export (from 1:41):

- "download and export data via CSV, with ranges and data types"
- After selecting "a user or group of users," click Report, enter an email, and get "a downloadable PDF or CSV report summarizing remote patient monitoring data, including metrics such as recovery, sleep, activity, steps, and vital trends"
- Option to hide blank records
- A more precise Download flow: email, time window, specific metrics
- Toggle "between computed metrics and raw data"
- "Computed metrics fill most needs, but raw data is available for custom analysis, requiring participants to sync sooner, with data being unprocessed and requiring specialized tools for analysis"
- "At the bottom, select how you would like the data to be displayed"

So raw data is a first-party export path, not only a live SDK stream. It is unprocessed, needs a sooner sync, and the video says it needs specialized analysis tools. The video does not list the raw channels or sampling rates.

### Live Dashboard (chapter at 2:54)

"Near real-time data for monitored users, including heart rate, HRV, respiratory rate, and device battery status." It "updates continuously" so you can "quickly assess user status, monitor trends, and send notifications." Notifications go out from a clipboard icon, with schedule or send now. "The dashboard depends on app background settings." "Battery visibility is critical for nudging participants." Page size is 10 to 50 rows.

The video does not say this live view includes raw PPG, SpO2, or skin temperature.

### Adherence Report (chapter at 3:48)

Defines adherence, including "wear time thresholds and sleep." Users can be "on track, at risk, or off track." You can filter (example: low battery), notify individuals, a group, or all members, set custom parameters, and send scheduled reports by email. The video points to a separate Adherence Report video for turning it on and receiving emails.

### Signal Studio (chapter at 4:51)

This is not a waveform workbench. It is a rules builder: pick signals, set a threshold and trigger value, combine conditions with all/any, require a duration, then deliver a notification by push, email, text, phone call, or more than one method. Cadence options: once, daily, weekly, and "smart" ("an AI decision that will notify the user based on their severity and history"). You can set a per-user stop limit, a delivery window in hours, groups, "quiet no send hours," a schedule, and a priority (lower numbers evaluated first). Then review and "activate signal."

### User management (chapter at 6:57)

Org-wide user list (date joined, login activity, source). Roles include giving a team member "admin level access for API keys and documentation without full super admin access." You can tag users, view activity, set someone as a developer, open a user's dashboard, write notes, and drill into scores and activity.

### Customization (chapter at 8:13)

White-label style settings for the mobile app dashboard and tabs, web dashboard features, and custom surveys. Some settings "cannot be changed manually" and need "a Sensor Bio staff administrator or support agent." Those values "are for reference only" and include "toggling external data sharing, which enables or disables sharing data to Apple Health or Google Fit, which can be useful for blinded study protocols."

### API and SDK keys (chapter at 8:59)

In Developer Tools, open the API or SDK tab, click "create key," enter a key name and an optional expiration date. "The process is the same for both API keys and SDK keys." Support email given in the video: support@sensorbio.com.

## The RPM platform

The builder opened the signed-in Remote Monitoring page for this org. The URL is login-gated and is not copied here.

The organization id in that path matches the id in the earlier developer/SDK-keys URL. A fetch of this page on December 4, 2026 returned only a public marketing/sign-in wall, including: "Sensor Bio HQ - One Hub. Total Control"; "Protect the signal."; "WE ARE A CLINICAL PLATFORM FOR HUMAN BIOMETRICS"; "Truth is the prerequisite for prevention."; "This is not a dashboard. This is infrastructure."; "Sensor Bio reveals the body's truth across time. Sign in to your account to continue."

The live RPM view was not reachable without login. This pass did not sign in.

## Public developer docs, checked quickly

- Docs domain in the kickoff deck is developers.sensorbio.com (not docs.sensorbio.com).
- The API reference homepage at https://developers.sensorbio.com/ failed to load its API reference when fetched ("Unable to Load API Documentation").
- The mobile SDK index at https://developers.sensorbio.com/sdk/ is public. It describes iOS (CocoaPods, SensorBioSDK) and Android (Maven, com.sensorbio:sensorbio-sdk) SDKs that can pair Sensor Bio wearables, stream live biometrics, and sync historical data, including auth, sleep, activity, and recovery.
- Those SDK pages also describe an org setting for raw logging and an on-device `getDevicePackets` CSV export that can include streams such as PPG, IMU, gyro, ECG, events, steps, activity, skin temperature, battery, BBI, and others. That is public SDK documentation, not something the kickoff deck or this overview video stated. Do not assume this hackathon’s bands or org have every one of those streams enabled (gyro and ECG in particular were unconfirmed in earlier notes).

Sampling rates, default optical cadence (previously noted as 45 seconds every 5 minutes), and recovery-score night counts are not stated in the kickoff PDF or in this platform overview video.

## Practical access checklist for tonight

1. Log in at platform.sensorbio.com (slide 6).
2. Confirm whether Remote Monitoring shows all hackathon wearers, and what fields are visible (the video’s demo includes emails).
3. Try a Report/Download export for computed metrics, then see if raw data is actually available for your org and how soon a sync is needed (video at 2:17 to 2:50).
4. Create API and SDK keys in Developer Tools. Do not commit real keys.
5. Read developers.sensorbio.com, and if the API reference page is still blank, use the SDK docs at developers.sensorbio.com/sdk/.
6. No firmware work (slide 5).
