# Competitor gap analysis: Sensor Bio vs consumer heart-health wearables

Researched Friday, December 4, 2026, America/Chicago, from official product, pricing, and developer pages. Nothing below is invented. If a feature, price, or API field was not found on a primary source in this pass, it is marked unverified.

This memo is for hackathon strategy only. Sensor Bio V2 is a general wellness device and is not FDA cleared. Ideas and copy must stay in wellness language. Do not claim to diagnose, detect, treat, or prevent heart disease, AFib, hypertension, or cardiac arrest.

Hackathon data we actually have (from the Dec 4 platform survey in `platform-data.md`): 22 synced wearers over about 6 days, biometric readings about every 2 minutes, metrics for HR, resting HR, HRV, SpO2, respiratory rate, live skin temperature, sleep stages, sleep/recovery/activity scores, steps, and workouts. Raw PPG (green, and red/IR in rest and spot-check modes) at 50 Hz via export or the live SDK. No ECG, no AFib or irregular-rhythm flag, no blood pressure, no VO2 max. The org API can read all members. Signal Studio can email, push, text, or call when a threshold rule fires. The "Heart Health" service is off for this org.

Judging, from kickoff slide 7, unweighted, decided by majority vote after a 3 minute pitch and 2 minute Q&A: Inventive ("Is it something new?"), Innovative ("Does it solve a real user problem?"), Health outcome ("Could it improve or save lives?"). Slide 3 also wants a new use of the SDK, data that is fun to collect or show off, something that could help people's health, and a demo worth filming.

---

## 1. Comparison table

Heart features and developer openness, as of this research pass. "Yes" means an official page documents it. "No / not listed" means it was not found on the official pages checked, not a proof that a private contract cannot add it.

| Company | Key heart-health features (official) | Raw PPG to developers? | Official API / SDK | Price model (US, where published) |
| --- | --- | --- | --- | --- |
| **WHOOP** (5.0 and MG) | Strain, Recovery, Sleep; VO2 max and heart-rate zones on all memberships. Healthspan and Pace of Aging (WHOOP Age from 9 metrics) on Peak and Life. Heart Screener with FDA-cleared on-demand ECG, on-demand AFib detection, and irregular heart rhythm notifications on Life / MG only, in supported regions, age 22+. Blood Pressure Insights (daily estimated systolic and diastolic ranges from overnight PPG, cuff calibration required, wellness only, beta) on Life / MG only. Advanced Labs: upload existing bloodwork free, or book clinician-reviewed panels (including a Heart Health panel) in most US states. | **No / not listed** on the public Developer API. Public scopes cover recovery, cycles, workouts, sleep, profile, and body measurements. | Public OAuth API at [developer.whoop.com/api](https://developer.whoop.com/api/). Processed scores and summaries. Trusted-partner endpoints exist for lab operations, not raw waveforms. | Membership includes the device: One $199/yr (5.0), Peak $239/yr (5.0 + Healthspan/Health Monitor/Stress), Life $359/yr (MG + ECG + BP insights). Advanced Labs is a separate US add-on (press release: $199 / $349 / $599 for 1 / 2 / 4 tests per year; shop also lists a $69 Basic panel and a $299 Heart Health panel). [whoop.com/us/en/membership](https://www.whoop.com/us/en/membership/) |
| **Oura** (Ring 4 and 5, Gen3+) | 24/7 HR, HRV, SpO2, temperature, Readiness/Sleep/Activity. Heart Health: Cardiovascular Age (pulse-wave-velocity estimate vs chronological age, after 14 nights) and Cardio Capacity (VO2 max). Health Radar: Symptom Radar (short-term strain from temperature, respiratory rate, RHR, HRV; needs 7 of last 14 nights) and Blood Pressure Signals (30-day nighttime PPG pattern screen, does **not** display mmHg). Women's health: Cycle Insights, fertile window, Pregnancy Insights, Menopause Insights. Metabolic features (glucose, meals, lab uploads) are listed on 2026 product explainers. | **No / not listed.** Cloud API v2 serves daily summaries, 5-minute heart-rate series, and heart-health documents (vascular age, pulse-wave velocity, VO2 max). Continuous raw PPG, raw accelerometer, and IBI are not in the public API reference. | OAuth2 API, free, apps capped at 10 users until Oura approval. Active membership required for Gen3+ API access. Webhooks recommended. [cloud.ouraring.com/v2/docs](https://cloud.ouraring.com/v2/docs) | Device: Ring 5 $399 (Silver, Black) or $499 (other finishes); Ring 4 from $349. Membership $5.99/mo or $69.99/yr in the US. Without membership you only see the three daily scores. First month included with a new ring. [support.ouraring.com Oura Membership](https://support.ouraring.com/hc/en-us/articles/4409086524819-Oura-Membership), [ouraring.com/blog/oura-ring-what-to-know-2026](https://ouraring.com/blog/oura-ring-what-to-know-2026/) |
| **Apple Watch** (Series 12 from $399, Ultra 4 from $799; SE is a lower tier) | High/low HR alerts. Irregular rhythm notifications (possible AFib, not for people already diagnosed, 22+). ECG app (single-lead, Series 4+ except SE, 22+). AFib History (burden % for people already diagnosed, 22+). Hypertension notifications (patterns over 30-day windows, not a BP number; Series 9+ or Ultra 2+, not SE, 22+, not for people already diagnosed or pregnant). Cardio fitness / low cardio fitness notifications. Vitals, sleep score, sleep apnea notifications, Cycle Tracking. Ultra 4 also advertises higher-frequency HR and HRV. Cannot detect a heart attack. | **Raw PPG not listed** as a public HealthKit data type in this pass. Third-party apps can read HealthKit heart rate, HRV, and ECG objects with user permission. Workout sessions can use live heart rate. This is processed or ECG-sample access, not an unfiltered multi-wavelength PPG dump. | HealthKit / watchOS. Consumer, per-user consent, not an org-wide fleet API. | One-time device purchase. No Apple-required health subscription for these heart features. Series 12 from $399, Ultra 4 from $799. [apple.com/watch](https://www.apple.com/watch/), [support.apple.com hypertension](https://support.apple.com/en-us/117296), [support.apple.com AFib History](https://support.apple.com/en-us/108375) |
| **Samsung** (Galaxy Watch 4+ for ECG/BP/IHRN; Galaxy Ring) | Watch, via Samsung Health Monitor in supported countries: on-demand ECG, irregular heart rhythm notifications (prompt to take an ECG after about 1 hour of irregular rhythm suggestive of AFib), and cuff-calibrated blood pressure (recalibrate every 28 days, wellness only). Watch also has sleep apnea on some models (FDA-authorized, 2024 announcement). Galaxy Ring: continuous HR, sleeping HR/HRV, Heart Rate Alert, Live Heart Rate Check, sleep and SpO2, Energy Score, Cycle Tracking. **ECG and cuff BP are Watch features, not listed for the Ring.** | **Yes, on Galaxy Watch**, through the Samsung Health Sensor SDK (Wear OS app on Watch 4+): continuous or on-demand PPG green, red, and IR, plus HR/IBI, ECG, SpO2, skin temperature, and more. This is on-watch, partner/app access, not a raw export of every consumer's cloud history. Samsung Health Data SDK gives processed Health app types (HR, IHRN, BP, sleep, etc.), not raw waveforms. | [Health Sensor SDK](https://developer.samsung.com/health/sensor/guide/introduction.html), [Health Data SDK](https://developer.samsung.com/health/data/overview.html) | One-time device, no Samsung Health subscription (2024 Ring announcement). Galaxy Watch Ultra2 listed at $699.99 in this pass. Galaxy Ring is often cited at $399.99 in US coverage; official current list price was not confirmed on a live Samsung product page in this pass (the US Ring page showed sold out). |
| **Fitbit / Google Pixel Watch** | ECG and irregular rhythm notifications on many Fitbit and Pixel Watch models. High/low HR alerts. Health Guardian: blood pressure trends (no cuff, no mmHg clinical reading), insulin resistance trends, sleep breathing quality, monthly summaries. **Loss of Pulse Detection** on Pixel Watch 3 and later (FDA cleared Feb 25, 2025, K242967): if no pulse is detected and the wearer does not respond, the watch can prompt a call to emergency services. Available in the US and a listed set of other countries, 22+, not for people at high risk of sudden cardiac death. Pixel Watch 4/5 also list Breathing Emergency Detection in the EU. Google markets Loss of Pulse as unique among smartwatches. | **Not verified as raw PPG.** Public Fitbit/Google health APIs have historically exposed processed heart-rate series and summaries. The current 2026 endpoint list was not re-read in this pass. | Fitbit Web API / Google Health surfaces (per-user). | Pixel Watch 5 from $299.99. Core heart and safety features on Pixel Watch 3/4/5 are listed with no subscription. Google Health Premium unlocks Gemini coaching; some Health Guardian features on Fitbit Edge/Air require Premium, while the same trends are listed as no-subscription on Pixel Watch 3+. [store.google.com Pixel Watch 5](https://store.google.com/us/product/pixel_watch_5?hl=en-US), [support.google.com Loss of Pulse](https://support.google.com/googlepixelwatch/answer/15250403) |
| **Garmin** (brief) | Optical HR, HRV Status (7-day overnight average vs personal baseline, needs about 3 weeks of sleep), Body Battery, stress, respiration, Pulse Ox, VO2 max, sleep. **ECG app** on select watches, in select regions, 22+: 30-second lead-I style recording for sinus vs AFib. Validated in a Garmin study of about 590 people (Garmin's own figures: 99.5% AFib and 100% sinus among classifiable records). No blood-pressure or loss-of-pulse feature found on the official pages checked. | **IBI and live HR, yes, for enterprise Health SDK partners. Raw PPG not listed** on the public Standard/Companion SDK metric list (accelerometer, enhanced beat-to-beat intervals, HR, Pulse Ox, respiration, stress, etc.). Connect Developer APIs deliver processed Activity/Health JSON and FIT files. | Connect Developer Program (Starter up to 1,000 users, push only, no historical data; Enterprise is commercial). Garmin Health Standard and Companion SDKs are enterprise, request-access. Connect IQ is on-device apps, not a raw-PPG cloud. [developerportal.garmin.com](https://developerportal.garmin.com/developer-programs/connect-developer-api), [Health SDKs](https://developer.garmin.com/health-sdk/overview), [ECG](https://www.garmin.com/en-US/garmin-technology/health-science/ecg/use/) | One-time device purchase. No required Garmin health subscription found. Consumer watch prices span a wide range by model; a single starting price was not pulled for every line in this pass. |
| **Ultrahuman** (Ring AIR / PRO) | 24/7 HR, HRV, RHR, temperature, SpO2, recovery, sleep. Cardio Adaptability (overnight tachograms and Lorenz plots; wellness). AFib Detection PowerPlug uses FibriCheck (CE-marked, FDA-cleared algorithm) for overnight rhythm screening plus a 60-second Heart Scan. **AFib PowerPlug is not currently available in the United States** (or Canada, India, Japan, Mexico, Brazil, New Zealand, South Africa). In those markets, Heart Scan runs as Cardio Adaptability instead. | **Yes, claimed officially.** UltraSignal is described as giving developers Ring AIR PPG, accelerometer, and temperature streams to build their own algorithms and PowerPlugs. Commercial access terms and whether this is self-serve in the US were not fully documented in the pages fetched. | PowerPlugs platform plus UltraSignal (developer). Press: [cyborg.ultrahuman.com PowerPlugs announcement](https://cyborg.ultrahuman.com/press-releases/ultrahuman-announces-its-app-store-powerplugs-with-the-worlds-first-afib-detection-technology-on-a-smart-ring) | No core subscription. Ring AIR $349, Ring PRO $479. Official Oct 2026 blog: only Ring PRO is sold in the US. Some PowerPlugs are paid (Cardio Adaptability listed at $2.9/mo; AFib Detection is a premium, region-locked plug). [ultrahuman.com/blog/ultrahuman-ring-pro-vs-ring-air](https://www.ultrahuman.com/blog/ultrahuman-ring-pro-vs-ring-air/) |
| **Polar** (brief) | Consumer Polar Flow: optical HR, Nightly Recharge (overnight HR, HRV, breathing), Sleep Plus Stages, Cardio Load (TRIMP). Some Elixir biosensing models expose wrist ECG test reports, pulse transit time, and SpO2 in the AccessLink API. Polar 360 (B2B band) tracks HR, sleep, activity. | **Partial.** Polar 360 SDK lists HR, PPI (pulse-to-pulse intervals), raw acceleration, and skin temperature. Public 360 pages checked do not list unfiltered multi-wavelength PPG amplitudes. AccessLink can return wrist ECG sample amplitudes (`amplitude_mv`) on supported devices, plus continuous HR and Nightly Recharge. | AccessLink API (OAuth, currently free, Polar may charge later). Separate Polar 360 SDK and API for business deployments. [AccessLink](https://www.polar.com/accesslink-api/?http=), [Polar 360](https://www.polar.com/en/business/polar-360) | Consumer devices are a one-time purchase. Polar Flow is free to use, with some premium features behind a paid subscription. The current premium price was not confirmed in this pass. Polar 360 business pricing is unpublished ("contact Polar"). |
| **Sensor Bio V2** | Wellness metrics: HR, HRV, resting HR, SpO2, respiratory rate, skin temperature, sleep stages, recovery/sleep/activity scores, steps, workouts. Live org dashboard and Signal Studio threshold alerts (push, email, text, call). **No ECG, no AFib flag, no blood pressure, no VO2 max, no cardiovascular-age score** on the public product pages or in this org's platform. V2 has no gyroscope. "Heart Health" service exists as a grantable org feature and is **off** for the hackathon org. | **Yes, first-class and documented.** Unfiltered green, red, and IR PPG (default 50 Hz, org-configurable 25/50/100 Hz) plus raw 3-axis accelerometer, via the Mobile SDK raw stream and a per-organization web download (1 to 7 day window). REST API serves computed metrics only, not V2 raw waveforms. Raw capture is opt-in per org (enabled for this hackathon). | iOS (Swift 4.0.0, iOS 18+) and Android (Kotlin 4.0.0) SDKs in guided rollout: pairing, live HR/HRV/SpO2/SNR/IBI/raw PPG, background sync. REST API at `https://api.sensorbio.com/v1/` with org API key or OAuth2, including organization user endpoints. [sensorbio.com](https://sensorbio.com/), [sensorbio.com/integrations/raw-data](https://sensorbio.com/integrations/raw-data/), [sensorbio.com/integrations/sdk](https://sensorbio.com/integrations/sdk/) | B2B platform. Hardware list price: Sensor Bio V2.0 is $150 on [shop.sensorbio.com](https://shop.sensorbio.com/products/sensor-bio-v2-0). Platform, SDK, and monitoring pricing are not published ("Book a demo"). Noom Band, powered by Sensor Bio, is bundled into Noom Health employer and plan programs in early 2027 at no added up-front cost to the payer. |

---

## 2. Sensor Bio profile

**What it is.** Sensor Bio calls itself "the infrastructure layer for wearables": a screenless band (V2 / Sensr v2, model S2001), a REST API, iOS and Android SDKs, raw multi-wavelength PPG, and a no-code Remote Monitoring dashboard with Signal Studio alert rules. Public taglines also say "clinical platform for human biometrics," but the legal classification on product pages is clear: V2 is a **general wellness device, not FDA cleared or approved, not for diagnostic use, no prescription required, a B2B platform product**. There is no built-in EHR integration, and Sensor Bio's own API explainer says this does not address RPM billing eligibility. Treat "clinical / RPM" as a go-to-market posture for studies and care programs, not as a cleared medical-device claim.

**Who it sells to.** Official dashboard and product pages name research teams and CROs, care and wellness programs, workforce and safety, sports and performance, and white-label digital-health partners. A public customer example is **Noom Band** (announced November 16, 2026, at HLTH USA): Noom built the band on the Sensor Bio SDK and API, keeps its own app and brand, and will bundle it into Noom Health programs in early 2027. Sensor Bio also says its sensing has been used in peer-reviewed studies (the homepage cites 40 publications and 11 years of research, 2015 to 2025). Biostrap is now Sensor Bio.

**Platform pieces that matter for this hackathon.**

- Org dashboard: one row per member, last night's scores and vitals, live latest HR/HRV/respiratory rate/skin temperature/battery, adherence-style rules, reports, and exports.
- Signal Studio: no-code rules on computed signals, with delivery by push, email, text, phone call, or more than one method.
- Org-wide API: one organization key can read every member (confirmed in our survey).
- Raw PPG export and live SDK stream, already enabled for this org (green 50 Hz in passive mode; green/red/IR at 50 Hz in rest mode and during a 3-minute spot check).
- White label: partner brand on hardware, app, dashboard, and report emails, from the first deployment.
- Configurable capture: sample rate, wavelengths, and duty cycle set per organization (default 45 seconds every 5 minutes at 50 Hz; this org is already on a denser rest-mode schedule).

**Price model.** Hardware appears on the public shop at $150. Software, support, and white-label terms are sales-led and unpublished. This is the inverse of WHOOP and Oura (cheap or bundled hardware, recurring consumer membership).

Sources: [sensorbio.com](https://sensorbio.com/), [sensorbio.com/product/sensor-bio-v2](https://sensorbio.com/product/sensor-bio-v2/), [sensorbio.com/platform/dashboard](https://sensorbio.com/platform/dashboard/), [sensorbio.com/platform/wearable-api](https://sensorbio.com/platform/wearable-api/), [sensorbio.com/build/white-label-wearable](https://sensorbio.com/build/white-label-wearable/), [sensorbio.com/press/noom-band-powered-by-sensor-bio](https://sensorbio.com/press/noom-band-powered-by-sensor-bio/).

---

## 3. Sensor Bio's real differentiators

These are the edges that hold up against official competitor docs, and that a winning project should show on stage. They also line up with a paid internship at Sensor Bio: judges from the company will recognize their own product thesis.

1. **Raw, unfiltered, multi-wavelength PPG as a product, not a favor.** WHOOP, Oura, and Apple's public developer surfaces stop at scores, 5-minute HR, or ECG samples. Garmin's public Health SDK lists IBI and HR, not raw PPG amplitudes. Polar 360 documents PPI and raw accel. The honest consumer exceptions are **Samsung's on-watch Health Sensor SDK** (green/red/IR PPG) and **Ultrahuman's UltraSignal** (PPG plus accel and temperature, access terms less public). Sensor Bio is unusual in making green/red/IR waveforms available both live in your own app and as an org-level file download, at a rate the org can set, with no consumer membership wall.

2. **Organization and multi-person view, with one API key.** Consumer stacks are built around one wearer and one phone. Sensor Bio's dashboard and org API are built for a cohort: 22 synced bands in this room, last night's data in one table, live status, adherence, and exports. That is the actual remote-monitoring product, and almost no consumer app lets a hackathon team legally and officially read an entire population in one place.

3. **Programmable alert routing, not only an in-app badge.** Signal Studio can email, text, or call when a rule you write is true. Apple, Google, and Samsung can ping the wearer, and Pixel Watch can call emergency services for loss of pulse, but you cannot write your own multi-channel rules across a deployed fleet. That is Sensor Bio's "Act" layer.

4. **White label, one hardware stack, your brand.** Noom Band is the proof. WHOOP, Oura, and Apple want the wearer in their app. Sensor Bio wants a partner to put the band inside someone else's program. A hack that looks like a partner product (a care program, a workforce tool, a white-label coach) flatters the business model behind the internship.

5. **Configurable capture for research and programs.** Sample rate, wavelengths, duty cycle, retention, and reporting are set per deployment. Consumer devices set that for you and hide it.

What is **not** a differentiator, and should not be claimed: FDA-cleared heart screening, ECG, AFib flags, cuff or cuffless blood pressure numbers, VO2 max, a polished consumer "heart age" score, or emergency loss-of-pulse calling. Those are competitor strengths.

---

## 4. Gaps

### 4a. What WHOOP, Oura, Apple, and peers do that Sensor Bio lacks

| Gap | Who has it | Why it matters | Constraint for us this weekend |
| --- | --- | --- | --- |
| On-demand ECG and AFib / irregular-rhythm screening | WHOOP MG, Apple Watch, Samsung Watch, Garmin (select), Pixel Watch / Fitbit, Ultrahuman (not in the US) | This is the main "save lives" story in consumer heart features (stroke risk from undetected AFib). | V2 has no ECG. This org has no Heart Health service and no rhythm flag. Do not fake an AFib detector from 50 Hz PPG in 40 hours and call it diagnostic. |
| Blood pressure or hypertension signals | WHOOP Life (estimated daily ranges, cuff-calibrated, wellness), Oura Blood Pressure Signals (pattern flag, no mmHg), Apple hypertension notifications (30-day pattern, no mmHg), Samsung Watch (cuff-calibrated mmHg), Pixel Watch BP trends | Hypertension is a leading driver of heart disease. Judges will know these features exist. | We have raw PPG, which is the family of signals those products use, but no cuff readings, only ~6 days, and no validated model. A 30-day Apple-style screen is impossible on this dataset. |
| VO2 max / cardio capacity | WHOOP, Oura, Apple, Garmin, Polar, some others | Standard fitness-to-heart-health bridge. | Not in the platform. Do not invent a VO2 max number. |
| Cardiovascular age / Healthspan / Pace of Aging | Oura Cardiovascular Age (PWV, 14 nights), WHOOP Healthspan (6 months of data for WHOOP Age) | Long-term heart and longevity story. | We have days, not months. A relative pulse-shape trend is feasible; a stable "your arteries are 8 years older" score is not honest on this sample. |
| Loss of pulse and emergency calling | Pixel Watch 3+ (FDA cleared) | The strongest single "save a life tonight" feature in the category. | Do not build or claim a cardiac-arrest detector. A wellness "signal dropped / not worn / check in" flow is the safe adjacent idea. |
| Women's health (cycle, pregnancy, menopause) | Oura, WHOOP Hormonal Insights, Apple Cycle Tracking, Samsung Ring, Ultrahuman | Large consumer differentiator, not a heart-disease story. | Not a focus for this weekend unless a teammate already has a cycle-tracking thesis. |
| Blood biomarkers tied to the wearable | WHOOP Advanced Labs (ApoB, hs-CRP, Lp(a), and others on the Heart Health panel) | Deep heart-risk story, but it is a lab business, not a band feature. | Out of scope. |
| Long personal baselines and FDA language | All of the above, with years of wear and cleared features | Trust and medical gravity. | We have a 6-day hackathon cohort and a wellness device. Lean on transparency (show the wave) rather than clearance. |

### 4b. White space: what almost no consumer wearable does well, that Sensor Bio's raw data plus org view can enable

Consumer heart features are impressive and mostly **closed, single-user, and black-box**. You get a badge ("possible hypertension," "vascular age +5") and you cannot see the waveform, change the algorithm, or watch a whole team at once.

The opening this weekend is:

- **Show the waveform**, then a simple, explainable wellness marker built from it (pulse shape, pulse timing, beat-to-beat steadiness, signal quality). Oura's Cardiovascular Age is the feature to "open source" in spirit, not to copy as a medical age.
- **Show the whole room**, not one wrist. Twenty-two people, one weekend of sleep loss, one board. Consumer apps cannot legally or technically give you that.
- **Route a human check-in** (text, email, or call) when a rule on that person's own baseline fires. That is Signal Studio, and it is how Sensor Bio wants partners to use the product.
- **Make it look like a deployable program** (workforce, family care, research cohort, white-label coach), which is Sensor Bio's market, not a sixth recovery score in a consumer clone.

That combination (raw wave + cohort + alert routing + partner-shaped app) is the market differentiator. A clone of WHOOP Recovery or an unsound AFib classifier is not.

---

## 5. Heart-focused hackathon ideas (in the gap)

All five stay in wellness language. Scores are 1 to 5. Criteria: Inventive, Innovative (real problem), Health outcome, Demo in 3 minutes, Feasibility in about 40 hours with the data above.

### Idea A. Pulse of the Room (recommended)

A live **cardiac-load board** for the whole hackathon. Each wearer gets a simple load index from their own baseline: rising resting HR, falling HRV, sleep debt, and (if the raw export lands) a change in overnight pulse shape. The room is the dataset. A live SDK spot check plays that person's actual PPG while you talk. A Signal Studio-style rule (or a simulated one) flags "your load is high, take a real break."

Why it sits in the gap: no consumer app gives a cohort view of heart-strain from open waveforms. It uses the org API, the SDK, and optionally raw PPG. Heart-disease angle: short sleep and a rising resting heart rate are well-known lifestyle stressors for the heart, framed as awareness and rest, not diagnosis. We already have a real example in Adam's own row (Dec 1 to Dec 3: HRV 50 to 25, RHR 61 to 71, recovery 70 to 28).

| Inventive | Innovative | Health outcome | Demo | Feasibility |
| ---: | ---: | ---: | ---: | ---: |
| 4 | 4 | 4 | 5 | 5 |

Risk: "recovery dashboard" is familiar. The win is the **room plus the live wave**, not another score name.

### Idea B. Open Pulse Age (highest novelty, harder science)

A waveform-first, explainable **relative pulse-timing / pulse-shape trend**, aimed at the same job as Oura Cardiovascular Age, without claiming arterial age or pulse-wave velocity as a medical number. Use overnight green (and red/IR when present) to show morphology, a simple timing or shape metric, and how it moved from Friday night to Sunday. Put the room on a heatmap. The pitch is "everyone else hides the wave; we show it."

| Inventive | Innovative | Health outcome | Demo | Feasibility |
| ---: | ---: | ---: | ---: | ---: |
| 5 | 4 | 4 | 4 | 3 |

Risk: 6 days is short, single-site wrist PPG is not a clinical PWV measurement, and an overclaimed "heart age" would be both scientifically weak and a diagnostic-claim problem. If this is the lead idea, the metric must be named and bounded honestly, and Idea A should still be the backup demo if the algorithm is noisy.

### Idea C. Night Circle (best internship / product fit)

A small **care-program prototype**: a family member or a program operator watches overnight wellness trends for someone who lives alone (RHR, HRV, SpO2, wear time, signal quality). If a reading drifts far from that person's own baseline, or the band goes quiet, Signal Studio sends a text, email, or call that says "maybe check in," not "this person is in cardiac arrest."

| Inventive | Innovative | Health outcome | Demo | Feasibility |
| ---: | ---: | ---: | ---: | ---: |
| 3 | 5 | 4 | 3 | 4 |

Risk: the "save lives" story is strong, but the live demo is weaker (you will likely stage a rule). Do not slip into loss-of-pulse or diagnosis language. Do not turn on call alerts for other participants without a clear, kind plan.

### Idea D. Shift Ready (includes Fit to Drive as the Sunday-night hook)

A 60-second **occupational readiness check** for people who should not do a high-stakes task when their overnight load and a live spot check both look off: night-shift nurses, drivers, new parents, this room on Sunday. The filmable close is "after two short nights, this check says take a rideshare home." Same engine can be pitched as cardiac-and-fatigue load before a shift.

| Inventive | Innovative | Health outcome | Demo | Feasibility |
| ---: | ---: | ---: | ---: | ---: |
| 4 | 5 | 5 | 5 | 5 |

Health-outcome score is highest because drowsy driving is a concrete, immediate harm. The heart-disease story is a bit thinner than A or B unless you keep "cardiovascular strain plus sleep debt" in the pitch. This is still the easiest idea to win on "could it save lives" and on demo.

### Idea E. Live Waveform Coach (fallback)

A beautiful live PPG workbench with guided slow breathing, HRV, and signal quality, plus a short "here is what your wave just did" teaching moment. Optional two-person breath battle.

| Inventive | Innovative | Health outcome | Demo | Feasibility |
| ---: | ---: | ---: | ---: | ---: |
| 2 | 3 | 3 | 5 | 5 |

Risk: kickoff slide 4 already prompts breathing games and recovery coaches. Easy to build, easy for another team to build, weaker on "is it new?" and on heart-disease stakes. Keep this as the visual layer inside A, B, or D, not as the whole product.

### How to pick

If the team wants the strongest heart-disease angle and is willing to bound the science: lead with **B**, and ship **A** as the guaranteed demo.

If the team wants the highest chance of a clean Sunday demo that still uses org data, the SDK, and a life-saving close: lead with **D**, and put the room board from **A** on the second slide.

If the team wants to look most like a Sensor Bio partner product for the internship: lead with **C**, and borrow the live waveform from E so the demo is not only a dashboard screenshot.

Do not spend the weekend on an AFib classifier, a cuffless mmHg number, or a loss-of-pulse alarm. Those are the competitors' cleared features, we lack the sensors or the validation, and the wellness-device rule makes the claim dangerous.

---

## 6. Sources

WHOOP: [membership](https://www.whoop.com/us/en/membership/), [Life](https://www.whoop.com/us/en/life/), [Heart Health / Blood Pressure Insights](https://www.whoop.com/us/en/heart-health/), [5.0 and MG locker post](https://www.whoop.com/us/en/thelocker/introducing-whoop-5-0-and-whoop-mg/), [5.0/MG press](https://www.whoop.com/us/en/press-center/whoop-unveils-5.0-MG/), [Advanced Labs press, Sep 30, 2025](https://www.whoop.com/us/en/press-center/whoop-launches-clinician-reviewed-advanced-labs/), [Advanced Labs panels](https://shop.whoop.com/us/en/advanced-labs/panels/), [Developer API](https://developer.whoop.com/api/), [Recovery API docs](https://developer.whoop.com/docs/developing/user-data/recovery/).

Oura: [Membership support, updated Nov 30, 2026](https://support.ouraring.com/hc/en-us/articles/4409086524819-Oura-Membership), [Health Radar / Symptom Radar / Blood Pressure Signals, updated Oct 29, 2026](https://support.ouraring.com/hc/en-us/articles/52627030482707-Health-Radar), [Cardiovascular Age blog](https://ouraring.com/blog/cardiovascular-age/), [What to know when buying, Oct 13, 2026](https://ouraring.com/blog/oura-ring-what-to-know-2026/), [API support](https://support.ouraring.com/hc/en-us/articles/4415266939155-The-Oura-API), [API v2 docs](https://cloud.ouraring.com/v2/docs).

Apple: [apple.com/health](https://www.apple.com/health/), [apple.com/watch](https://www.apple.com/watch/), [Ultra 4](https://www.apple.com/apple-watch-ultra-4/), [AFib History](https://support.apple.com/en-us/108375), [Hypertension notifications](https://support.apple.com/en-us/117296), [Heart health notifications](https://support.apple.com/en-us/120276), [Hypertension validation paper, Sep 2025](https://www.apple.com/health/pdf/Hypertension_Notifications_Validation_Paper_September_2025.pdf), [IFUs](https://www.apple.com/legal/ifu/).

Samsung: [Health Monitor (US)](https://www.samsung.com/us/apps/samsung-health-monitor/), [Health Sensor SDK](https://developer.samsung.com/health/sensor/guide/introduction.html), [Health Data SDK](https://developer.samsung.com/health/data/overview.html), [SaMD country list PDF](https://images.samsung.com/samsung-health/ifu/SaMD_available_countries.pdf), [2024 wearables newsroom post](https://news.samsung.com/global/samsungs-expanded-wearables-portfolio-unlocks-intelligent-health-experiences-for-all).

Fitbit / Google: [Loss of Pulse help](https://support.google.com/googlepixelwatch/answer/15250403), [Health Guardian help](https://support.google.com/googlehealth/answer/18538590), [Health Guardian blog, Aug 12, 2026](https://blog.google/products-and-platforms/products/google-health/pixel-watch-health-guardian/), [FDA clearance blog, Feb 26, 2025](https://blog.google/feed/pixel-watch-3-loss-of-pulse-detection-fda/), [FDA K242967](https://www.accessdata.fda.gov/cdrh_docs/pdf24/K242967.pdf), [Pixel Watch 5 store](https://store.google.com/us/product/pixel_watch_5?hl=en-US).

Garmin: [ECG how-to and validation](https://www.garmin.com/en-US/garmin-technology/health-science/ecg/use/), [Connect Developer Program](https://developerportal.garmin.com/developer-programs/connect-developer-api), [Health SDKs](https://developer.garmin.com/health-sdk/overview), [Connect IQ](https://developer.garmin.com/connect-iq/overview/), [Garmin Health business](https://www.garmin.com/en-US/health/).

Ultrahuman: [PowerPlugs](https://www.ultrahuman.com/us/powerplugs/), [AFib / Heart Scan blog, Nov 12, 2026](https://www.ultrahuman.com/blog/smart-rings-ecg-afib/), [AIR vs PRO, Oct 14, 2026](https://www.ultrahuman.com/blog/ultrahuman-ring-pro-vs-ring-air/), [How it works](https://www.ultrahuman.com/global/how-it-works/), [PowerPlugs press](https://cyborg.ultrahuman.com/press-releases/ultrahuman-announces-its-app-store-powerplugs-with-the-worlds-first-afib-detection-technology-on-a-smart-ring).

Polar: [AccessLink API](https://www.polar.com/accesslink-api/?http=), [Polar 360](https://www.polar.com/en/business/polar-360), [Developers](https://www.polar.com/us-en/developers), [API license / fees](https://www.polar.com/en/legal/polar-api-agreement), [Data notice (Flow premium mention)](https://www.polar.com/en/legal/data-notice).

Sensor Bio: [homepage](https://sensorbio.com/), [V2 specs](https://sensorbio.com/product/sensor-bio-v2/), [raw data](https://sensorbio.com/integrations/raw-data/), [SDK](https://sensorbio.com/integrations/sdk/), [wearable API](https://sensorbio.com/platform/wearable-api/), [dashboard](https://sensorbio.com/platform/dashboard/), [white label](https://sensorbio.com/build/white-label-wearable/), [Noom Band press, Nov 16, 2026](https://sensorbio.com/press/noom-band-powered-by-sensor-bio/), [shop V2 $150](https://shop.sensorbio.com/products/sensor-bio-v2-0), plus this team's `platform-data.md` survey.

Unverified or incomplete in this pass: current official US list price for Galaxy Ring; Garmin and Polar full consumer price sheets; Polar Flow premium price; whether Google/Fitbit Web APIs added any raw PPG endpoint in 2026; commercial terms for Ultrahuman UltraSignal; Sensor Bio platform/SaaS pricing; whether this org's "Heart Health" service, if turned on, would add any rhythm metric (it is off today, and V2 still has no ECG).
