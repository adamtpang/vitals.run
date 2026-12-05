# Heart evidence for Silent Strain

Written Dec 4, 2026 (CT). Purpose: ground Silent Strain in published research linking the signals Sensor Bio tracks to cardiovascular disease (CVD) risk.

**Read this first.** Silent Strain is a wellness strain index. It is not a validated risk score, not a diagnosis, and not a medical device. All effect sizes below come from studies of groups of people, mostly measured differently from the way the band measures. They say "people with this pattern had more events on average." They do not say "this person's risk rose by X because of this week."

**Verification rule.** Every number below was read by me in the PubMed abstract of the cited paper on Dec 4, 2026. Nothing is from memory. Where the abstract did not say something (like the exact unit), it is marked UNVERIFIED. I did not read full texts.

**What the band's own export says about HRV.** The Sensor Bio export columns are `hrv_rmssd_ms` and `sleep_resting_hrv_rmssd_ms`, so HRV is RMSSD in milliseconds. Most CVD literature uses SDNN over 5 minutes or 24 hours. RMSSD from a wrist or finger PPG is a different measure, so treat the HRV links as direction-of-effect support, not exact conversion.

## 1. Evidence table

| # | Metric | Outcome | Effect size as reported | Population | Source | Caveats |
|---|---|---|---|---|---|---|
| 1 | Resting heart rate (RHR) | CVD | RR 1.15 (95% CI 1.11 to 1.18) per +10 bpm | 87 prospective studies (35 for CVD) | Aune 2017, Nutr Metab Cardiovasc Dis. [doi:10.1016/j.numecd.2017.04.004](https://doi.org/10.1016/j.numecd.2017.04.004) | High heterogeneity (I2 84.3% for CVD). Same paper per +10 bpm: CHD 1.07 (1.05 to 1.10), heart failure 1.18 (1.10 to 1.27), all-cause mortality 1.17 (1.14 to 1.19). Atrial fibrillation was J-shaped. Not all RHR was measured asleep. |
| 1b | RHR | All-cause and CV mortality | RR 1.09 (1.07 to 1.12) all-cause and 1.08 (1.06 to 1.10) CV mortality per +10 bpm. RHR over 80 vs lowest category: all-cause 1.45 (1.34 to 1.57), CV mortality 1.33 (1.19 to 1.47) | 46 cohorts, 1,246,203 people for all-cause | Zhang 2016, CMAJ. [doi:10.1503/cmaj.150535](https://doi.org/10.1503/cmaj.150535) | Authors report substantial heterogeneity and publication bias. |
| 2 | HRV (low) | First CVD event, people without known CVD | RR 1.35 (1.10 to 1.67) lowest vs highest SDNN. Meta-regression: 10th percentile SDNN vs median RR 1.50 (1.22 to 1.83). Low HRV = 32 to 45% higher risk of a first event | 8 studies, 21,988 people | Hillebrand 2013, Europace. [doi:10.1093/europace/eus341](https://doi.org/10.1093/europace/eus341) | Measured as SDNN, LF, HF, mostly short recordings. HF component alone was not significant (1.32, 0.96 to 1.81). Older studies. |
| 2b | HRV (low) | Mortality | HR 1.56 (1.32 to 1.85) for lowest quartile of 5-min RMSSD vs the other quartiles | 32 studies plus 2 individual datasets, 38,008 people | Jarczok 2022, Neurosci Biobehav Rev. [doi:10.1016/j.neubiorev.2022.104907](https://doi.org/10.1016/j.neubiorev.2022.104907) | Closest match to the band's RMSSD. Abstract says "mortality" (all-cause and cardiac were both analyzed). Mixed healthy and patient groups. |
| 2c | HRV from 15 s ECG (RMSSD) | AF, major cardiac events, stroke, mortality | HR 1.16 to 1.29 for outcomes, for under the 20th percentile vs reference | UK Biobank, 51,628 people, median follow-up 11.5 years | Orini 2023, Sci Rep. [doi:10.1038/s41598-023-45988-2](https://doi.org/10.1038/s41598-023-45988-2) | Resting ECG, not overnight PPG. Shows short RMSSD windows still carry signal. |
| 3 | Nocturnal hypoxia (hypoxic burden) | CVD mortality | HR 1.96 (1.11 to 3.43) top quintile (SHHS). MrOS top two quintiles HR 1.81 (1.25 to 2.62) and 2.73 (1.71 to 4.36) | MrOS 2,743 men, SHHS 5,111 adults | Azarbarzin 2019, Eur Heart J. [doi:10.1093/eurheartj/ehy624](https://doi.org/10.1093/eurheartj/ehy624) | Hypoxic burden needs event-level SpO2 curves from a sleep study. Sensor Bio SpO2 is sparse (about every 2 min), so only a proxy is possible. All-cause mortality link held only in MrOS. |
| 3b | Time with SpO2 under 90% asleep | Major adverse CV events (MACE) | HR 1.34 (1.16 to 1.55). Hypoxic burden HR 1.21 (1.07 to 1.38) | 5,358 people with newly diagnosed sleep apnea, 592 MACE | Trzepizur 2022, Am J Respir Crit Care Med. [doi:10.1164/rccm.202105-1274OC](https://doi.org/10.1164/rccm.202105-1274OC) | Patients with sleep apnea in a clinic, not healthy people. Unit of the HR per variable is UNVERIFIED in the abstract. |
| 4 | Short sleep duration | CVD, CHD, mortality | CVD RR 1.16 (1.10 to 1.23), CHD 1.26 (1.15 to 1.38), mortality 1.12 (1.08 to 1.16) | 153 studies, 5,172,710 people | Itani 2017, Sleep Med. [doi:10.1016/j.sleep.2016.08.006](https://doi.org/10.1016/j.sleep.2016.08.006) | Mostly self-reported sleep. Mortality rose linearly under 6 hours. No dose-response for the other outcomes. |
| 4b | Short and long sleep | CHD, stroke, CVD | Short: CHD RR 1.48 (1.22 to 1.80), stroke 1.15 (1.00 to 1.31), total CVD 1.03 (0.93 to 1.15, not significant). Long: CHD 1.38, stroke 1.65, CVD 1.41 | 15 studies, 474,684 people | Cappuccio 2011, Eur Heart J. [doi:10.1093/eurheartj/ehr007](https://doi.org/10.1093/eurheartj/ehr007) | Questionnaire sleep. Long sleep may be a marker of illness, not a cause. |
| 4c | Sleep irregularity (SD of nightly sleep) | MACE, CVD | UK Biobank: irregular vs regular SRI HR 1.26 (1.16 to 1.37). MESA: SD of sleep duration over 120 min vs 60 min or less, HR 2.14 (1.24 to 3.68) | UK Biobank 72,269 people over 8 years. MESA 1,992 people, 111 events | Chaput 2025, J Epidemiol Community Health [doi:10.1136/jech-2024-222795](https://doi.org/10.1136/jech-2024-222795). Huang 2020, J Am Coll Cardiol [doi:10.1016/j.jacc.2019.12.054](https://doi.org/10.1016/j.jacc.2019.12.054) | Measured over 7 days by wrist accelerometer. This is the metric most natural for a personal-baseline app. MESA event count is small. |
| 5 | Sleep efficiency | CVD | **No CVD-outcome result found.** Rotterdam Study actigraphy: no clear link of sleep efficiency to stroke (1,718 people, 105 strokes). Fragmented 24 h activity rhythm HR 1.28 (1.07 to 1.53) per SD | See left | Hoepel 2024, Neuroepidemiology. [doi:10.1159/000536526](https://doi.org/10.1159/000536526) | Weakest link of all the metrics. Show it as context only. Weight 0 in the model. |
| 6 | Respiratory rate asleep | CV and all-cause mortality | Mean nocturnal rate of 16 or more per min: CV mortality HR 1.57 (1.14 to 2.15) in MrOS, HR 2.58 (1.41 to 4.76) in SOF. All-cause: 1.18 (1.04 to 1.32) and 1.50 (1.02 to 2.20) | MrOS 2,686 men, SOF 406 women, older adults | Baumert 2019, Eur Respir J. [doi:10.1183/13993003.02175-2018](https://doi.org/10.1183/13993003.02175-2018) | Older adults, polysomnography breathing rate, two cohorts only. Hackathon crowd is young, so the 16 cutoff will rarely trigger. Use the personal baseline, not the cutoff. |
| 7 | Daily steps (low) | CVD incidence, CV mortality, all-cause mortality | 7,000 vs 2,000 steps per day: CVD incidence HR 0.75 (0.67 to 0.85), CV mortality HR 0.53 (0.37 to 0.77), all-cause HR 0.53 (0.46 to 0.60). Benefit flattened near 5,000 to 7,000 steps | 31 studies from 24 cohorts in the meta-analysis. GRADE moderate (low for CV mortality) | Ding 2025, Lancet Public Health. [doi:10.1016/S2468-2667(25)00164-1](https://doi.org/10.1016/S2468-2667(25)00164-1) | Observational. Sick people walk less, so reverse causation is possible. |
| 7b | Daily steps | All-cause and CV mortality | +1,000 steps: all-cause HR 0.85 (0.81 to 0.91). +500 steps: CV mortality HR 0.93 (0.91 to 0.95) | 17 cohorts, 226,889 people | Banach 2023, Eur J Prev Cardiol. [doi:10.1093/eurjpc/zwad229](https://doi.org/10.1093/eurjpc/zwad229) | Same reverse-causation caveat. |
| 7c | Weekend-only vs regular activity | Incident disease | Hypertension HR 0.77 (0.73 to 0.80) weekend warrior and 0.72 (0.68 to 0.77) regular, vs under 150 min per week | UK Biobank, 89,573 people | Kany 2024, Circulation. [doi:10.1161/CIRCULATIONAHA.124.068669](https://doi.org/10.1161/CIRCULATIONAHA.124.068669) | Hypertension is a CV risk factor, not an event. Do not call it CVD. |
| 8 | Nocturnal HR dipping (blunted) | Fatal and nonfatal CV events | HR 1.8 (1.13 to 2.86) for lowest quartile of night-time HR drop vs highest quartile. Nondipping defined as under 10% drop | PAMELA cohort, 2,021 people, 148 months follow-up | Cuspidi 2018, J Hypertens. [doi:10.1097/HJH.0000000000001703](https://doi.org/10.1097/HJH.0000000000001703) | Single cohort. Measured with 24 h blood pressure cuff monitor, not a wearable. Strong effect, thin evidence. |
| 9 | Arterial stiffness (aortic pulse wave velocity, PWV) | Total CV events, CV mortality, all-cause | RR 2.26 (1.89 to 2.70), 2.02 (1.68 to 2.42), 1.90 (1.61 to 2.24) high vs low PWV. Per +1 m/s: +14%, +15%, +15% | 17 studies, 15,877 people | Vlachopoulos 2010, J Am Coll Cardiol. [doi:10.1016/j.jacc.2009.10.061](https://doi.org/10.1016/j.jacc.2009.10.061) | Real aortic PWV, not a PPG estimate. |
| 9b | Aortic PWV | CHD, stroke, CVD | After adjusting for risk factors: CHD HR 1.23 (1.11 to 1.35), stroke 1.28 (1.16 to 1.42), CVD 1.30 (1.18 to 1.43) per 1 SD of log aortic PWV | 17,635 people, 1,785 events | Ben-Shlomo 2014, J Am Coll Cardiol. [doi:10.1016/j.jacc.2013.09.063](https://doi.org/10.1016/j.jacc.2013.09.063) | Adds to standard risk factors. The abstract says the association gets weaker with age (values 1.89, 1.77, 1.36, 1.23 across age groups 50 or under, 51 to 60, 61 to 70, over 70). |
| 9c | PPG pulse wave features (finger) | Risk class, not events | Overnight PPG pulse wave algorithm found high-risk (ESH/ESC class 4 to 5) people with sensitivity 74.5%, specificity 76.4% in the validation set | 520 people with suspected sleep apnea, validation n = 390 | Sommermeyer 2014, J Hypertens. [doi:10.1097/HJH.0000000000000039](https://doi.org/10.1097/HJH.0000000000000039) | Cross-sectional, clinic sample, ties to risk scores, not to outcomes. |
| 9d | PPG stiffness index (finger) | CV events | **Negative result.** Adjusted HR 1.02, P = 0.535. Pulse pressure also null (HR 1.00). MRI aortic distensibility did predict events (HR 0.61 per log unit) | UK Biobank, 8,435 people, 86 events, 2.8 years follow-up | Cecelja 2022, J Am Heart Assoc. [doi:10.1161/JAHA.122.026361](https://doi.org/10.1161/JAHA.122.026361) | Short follow-up and few events. Still, it is a warning not to claim PPG waveform shape predicts heart disease. |

**Honest take on the waveform.** Arterial stiffness predicts events when measured properly (rows 9 and 9b). A simple finger-PPG stiffness index did not in UK Biobank (row 9d). So for the pitch: show the live pulse waveform as signal quality and engagement, and as a future direction. Do not claim it measures arterial stiffness or predicts disease.

**Strongest five links for the deck** (large and replicated, and measurable by this band):
1. Resting HR: +10 bpm, CVD RR 1.15 (1.11 to 1.18).
2. Low HRV: lowest RMSSD quartile, mortality HR 1.56 (1.32 to 1.85). Low SDNN, first CVD event RR 1.35.
3. Short sleep: CVD RR 1.16 (1.10 to 1.23), plus irregular sleep MACE HR 1.26 (1.16 to 1.37).
4. Steps: 7,000 vs 2,000 steps, CVD incidence HR 0.75 (0.67 to 0.85).
5. Nocturnal hypoxia: top hypoxic burden quintile, CVD mortality HR 1.96 (1.11 to 3.43), with the caveat that the band gives only a proxy.

## 2. Evidence-weighted strain model (wellness index, not a risk score)

Idea: for each night, measure how far each signal is from that person's own recent normal, in the direction the research links to worse outcomes. Weight each signal by how strongly and how reliably the research ties it to CVD. Add them up. Several bad nights in a row trigger a nudge.

### Step 1: personal baseline
For person p, metric i, night t: baseline `b` = median of the prior 14 nights (minimum 3 nights, else no score yet). Spread `s` = 1.4826 x MAD of those nights, with a floor so a very steady person is not flagged for noise.

`z(p,i,t) = d_i * (x(p,i,t) - b(p,i)) / max(s(p,i), s_floor_i)`

`d_i` is +1 if a higher value is worse and -1 if a lower value is worse. Clip to `0 <= z <= 3` so only the adverse direction counts and one wild night cannot dominate.

| Metric i | Night value used | d | Adverse direction | s_floor (engineering choice, not from literature) |
|---|---|---|---|---|
| RHR | `sleep_resting_heart_rate_bpm` | +1 | up | 2 bpm |
| HRV | `sleep_resting_hrv_rmssd_ms` (log-transformed first) | -1 | down | 0.10 in log units |
| SpO2 | share of sleep readings under 90% | +1 | up | 1 percentage point |
| Resp rate | mean sleep respiratory rate | +1 | up | 0.5 per min |
| Sleep duration | asleep minutes | -1 | down | 30 min |
| Sleep regularity | absolute shift of sleep onset time vs baseline | +1 | up | 30 min |
| Steps | daily steps | -1 | down | 1,000 steps |
| HR dip | (day mean HR minus sleep mean HR) / day mean HR | -1 | down (smaller drop) | 2 percentage points |

### Step 2: weights from published hazard ratios
`w_i = ( ln(HR_i) x q_i ) / sum_j ( ln(HR_j) x q_j )`

`HR_i` is the headline adverse-direction hazard or risk ratio from section 1. `q_i` is an evidence quality factor I chose: 1.0 for meta-analysis of many cohorts, 0.75 for one very large cohort, 0.5 for one or two smaller or clinic cohorts. This is a judgment call, so state it openly. Weights sum to 1.

| Metric | HR used | Source row | q | Weight w |
|---|---|---|---|---|
| RHR | 1.15 (per 10 bpm) | 1 | 1.0 | 0.081 |
| HRV | 1.35 (low vs high SDNN, first CVD event) | 2 | 1.0 | 0.175 |
| Sleep SpO2 under 90% | 1.34 | 3b | 0.5 | 0.085 |
| Resp rate | 1.57 | 6 | 0.5 | 0.132 |
| Short sleep | 1.16 | 4 | 1.0 | 0.087 |
| Sleep irregularity | 1.26 | 4c | 0.75 | 0.101 |
| Low steps | 1/0.75 = 1.33 | 7 | 1.0 | 0.168 |
| Blunted HR dip | 1.8 | 8 | 0.5 | 0.171 |
| Sleep efficiency, PPG waveform shape | none | 5, 9d | 0 | 0 (context only) |

Known flaw: the HRs use different units (per 10 bpm, quartile contrasts, cutoffs), and I put them on one scale anyway. So read weights as relative priorities, not literal risk shares. Say this on the slide notes or in Q&A.

### Step 3: nightly strain score
`S(p,t) = sum_i w_i * z(p,i,t)`

If all eight signals are 1 SD adverse, S = 1.0. Show it as a 0 to 3 gauge.

### Step 4: flags and streaks (defaults, tune on the room data)
- Strained night: `S >= 0.75`, or any two metrics with `z >= 2`.
- Streak 1 (watch): 2 strained nights in a row. Tell the wearer in plain words.
- Streak 2 (nudge): 3 strained nights in a row. Route a message to the person they chose (partner, coach, care team) through Signal Studio rules or your own notifier.
- Recovery: 2 nights below `S < 0.5` clears the streak.
- Needs at least 5 nights of data before any nudge. The hackathon export covers Nov 24 to Dec 4, which is enough for most wearers, so test with leave-last-night-out baselines.

### Language rules
Say "overnight strain trend" and "worth a check-in." Do not say risk of heart attack, diagnosis, or detect heart disease. Add: "Wellness index based on published population associations. Not a medical device. Not a validated risk score."

## 3. Datasets to sanity-check this weekend

I checked each PhysioNet page and file URL on Dec 4, 2026. "Instant" means a plain download with no account.

| Dataset | What it has | Access | Notes |
|---|---|---|---|
| [BIDMC PPG and Respiration](https://physionet.org/content/bidmc/1.0.0/) | 53 recordings, 8 min each, PPG, ECG, respiration at 125 Hz, plus HR, RR, SpO2 at 1 Hz | **Instant.** Open license. File URL returned HTTP 200, `bidmc_data.mat` is 29.8 MB | Best for testing the PPG pipeline, HR and RR extraction, and signal quality. ICU patients, so not healthy baselines. No outcomes. |
| [Pulse Transit Time PPG](https://physionet.org/content/pulse-transit-time-ppg/1.1.0/) | 22 healthy people, 3 activities, multi-site PPG, ECG, accelerometer, BP and SpO2 numerics | **Instant.** Open license, 2.9 GB | Useful for PPG wave shape and pulse timing ideas. Small. |
| [Autonomic Aging](https://physionet.org/content/autonomic-aging-cardiovascular/1.0.0/) | ECG and continuous blood pressure at rest, 1,121 healthy volunteers | **Instant.** Open, 5.9 GB | Good for age-related HRV norms. No PPG. |
| [Apnea-ECG](https://physionet.org/content/apnea-ecg/1.0.0/) | Overnight ECG with apnea labels | **Instant.** Open, 580.6 MB | Sleep-time HRV and breathing pattern checks. |
| [MIMIC-III Waveform Matched Subset](https://physionet.org/content/mimic3wdb-matched/1.0/) | ICU bedside waveforms (PPG, ECG, resp) linked to clinical records | **Instant** (page says anyone can access) but **2.4 TB**, so pull a few records only | Only worth it for outcome labels. Too big for a weekend. |
| [MIMIC-IV Waveform v0.1.0](https://physionet.org/content/mimic4wdb/0.1.0/) | ICU PPG, ECG, resp, BP | **Instant**, 12.8 GB | The credentialed MIMIC-IV clinical tables are a separate, gated product (credentialed users with a signed data use agreement only). |
| [NSRR MESA Sleep](https://sleepdata.org/datasets/mesa) and [SHHS](https://sleepdata.org/datasets/shhs) | MESA: 2,237 people, overnight polysomnography plus 7 day actigraphy, with CVD follow-up. SHHS: 5,804 people, polysomnography, with CVD and mortality outcomes | **Gated but free.** Create an account, click Request Data Access, sign the data use agreement. Typically a few days, free for 3 years (from NSRR pages and the SleepECG docs) | Not realistic before Sunday 4 PM, but you can file the request now and cite it as the validation plan. The same cohorts produced rows 3, 4c and 6 above. |
| UK Biobank | Accelerometer, 15 s ECG, outcomes for 500,000 people | **Gated and closed.** UK Biobank's page (updated Oct 22, 2026) says it is not accepting new project applications, with reopening planned for late 2026. Fees run 3,000 GBP and up (500 GBP for students) | Not available this weekend. Cite only as published evidence (rows 2c, 4c, 7c, 9d). |

**Weekend plan for sanity checks:** run your RR and HR extraction on BIDMC (it has ground-truth breath annotations and 1 Hz HR/RR/SpO2), and run your streak logic on the real room export. Say in the pitch that outcome validation on MESA and SHHS is the next step.

## 4. Apple Health

There is no Apple Health web API. HealthKit data lives on the iPhone, and only a native iOS app can read it, after the user grants permission for each data type. Two options for this weekend: (a) wearers use Health, Summary, profile, Export All Health Data, and you parse `export.xml` (heart rate, resting heart rate, HRV); (b) build an iOS app later. Apple reports HRV as SDNN, while Sensor Bio gives RMSSD, so they cannot be mixed without conversion. Sources: Apple Developer docs on HealthKit authorization, Apple Support export steps, Thryve and Syncky explainers (all read Dec 4, 2026).

## 5. Science slide (3 lines)

1. Higher resting heart rate, lower HRV, short or irregular sleep and low daily steps each go with more heart disease in large studies (resting HR: 15% higher CVD risk per +10 bpm, 87 studies).
2. Silent Strain turns those signals into a personal overnight trend, compares you to your own normal, and weights each signal by its published hazard ratio.
3. After 3 strained nights in a row it nudges someone who cares. Wellness index from published population links, not a diagnosis or validated risk score.

## 6. Gaps and unverified items

- Full texts not read, abstracts only.
- Row 3b: unit for the HR per variable is not stated in the abstract (UNVERIFIED).
- Jarczok 2022 abstract does not say which mortality type the 1.56 refers to. It says the paper tested all-cause and cardiac mortality (UNVERIFIED which).
- No study of consumer-wearable PPG RMSSD against CVD outcomes was found, so the RMSSD-to-SDNN gap stays open.
- The q factors, s_floor values, and streak thresholds are my engineering choices, not published values.
