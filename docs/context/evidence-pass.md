# Evidence pass: score weights, habits and norms

Written Dec 6, 2026. Research only. No code, score, citation or eval was changed by this pass. Everything under "Proposed changes" is for Adam to accept or reject.

Vitals is a wellness strain index. It is not a risk score and not a diagnosis. Nothing here supports saying that a habit lowers heart disease risk. The strongest claim the evidence allows is "this habit moves this signal".

## How this was done

Three research passes ran in parallel on Dec 6: signals to outcomes (part 1), habits to signals (part 2), and norms and datasets (part 3). Each was told to read every number from a source opened in that session and to mark anything else UNVERIFIED. Their reports are included below in full.

Many papers were read as abstracts only, because PubMed web pages, PubMed Central, BMJ and Lancet blocked fetching. Each part says which. Treat an abstract-only number as needing a full-text read before it goes on screen.

### Spot checks

After the passes finished, eight headline numbers were checked again against the source, independently of the passes.

| Claim | Source | Result |
| --- | --- | --- |
| Low RMSSD, hazard ratios 1.16 to 1.29 for outcomes | Orini 2023, PubMed abstract | Confirmed. The specific interval for the 1.29 (1.10 to 1.51) is from the full text and was not re-checked. |
| Sleeping heart rate 56.4 on placebo, 65.0 after alcohol | Pabon 2022, PMC full text, table 2 | Confirmed |
| RMSSD down 2.0, 5.7 and 12.9 ms by alcohol dose | Pietila 2018, PMC full text | Confirmed |
| CVD RR 1.06 (1.03 to 1.08) per hour of sleep under 7 | Yin 2017, PubMed abstract | Confirmed |
| Resting heart rate norms from 92,457 adults | Quer 2020, PubMed abstract | Confirmed |
| Sleep variability 57 to 31 min, RMSSD 34 to 42 ms | Gonzales 2025, PubMed abstract | Confirmed |
| 1,126 more steps a day (787 to 1,466) at 4 months or less | Step-monitor meta-analysis 2020, PubMed abstract | Confirmed |
| Caffeine cuts total sleep by 45.3 min | Gardiner 2023 | Not re-checked. No abstract text on PubMed and not in PubMed Central. |

Seven of eight confirmed. That is a sample, not a full audit.

## What cannot be known

- **No outcomes.** About 50 bands, about two weeks, and no health events. The score cannot be tested against anything, so "accurate" is not a word this project can use about it.
- **No study links a wrist band's overnight readings to heart outcomes** for any of the eight signals. Part 1 looked and found none. Every weight comes from a study that measured the signal another way (chest ECG, a cuff, a sleep lab, self-report).
- **A link between a signal and disease does not show that moving the signal changes the disease.** The plan can cite trials that a habit moves a signal. It can go no further.
- **Norms from one device may not transfer to another.** The three usable norm sets are all from Fitbit devices.
- **No open dataset pairs a wrist band's full overnight signals with heart outcomes.** NHANES has wrist movement with linked mortality. The sleep cohorts have sleep-lab signals. Neither matches the band.

## Proposed changes

Ranked by how much each improves honesty or accuracy on screen. Each points at the part that supports it.

### Score weights and citations (part 1)

1. **HRV: weight by Orini 2023, not Hillebrand 2013.** Orini used RMSSD, the statistic the band reports, in 51,628 people without heart disease. Hillebrand used SDNN. Keep Hillebrand and Jarczok as context. Add a caveat that the relation is U-shaped.
2. **Sleep length: use the per-hour figure.** Yin 2017 gives CVD RR 1.06 per hour under 7 hours, and a wrist-accelerometer cohort (Zhou 2024) lands on the same number. The current 1.16 is short versus normal sleep, which over-weights sleep length by more than half for the way the app scores minutes below baseline.
3. **Steps: add the age caveat.** Paluch 2023 found no clear link between steps and cardiovascular events under age 60. For a student user base this is the most important caveat missing from the screen.
4. **Night-time heart-rate drop: keep its weight low.** One cohort found the drop adds little once night-time heart rate is in the model, and the score already counts resting heart rate. The two partly double count.
5. **Four wording fixes in `lib/citations.ts`**, none a wrong number: Trzepizur's outcome includes all-cause death, Ding's 0.75 rests on six studies, Jarczok's 1.56 is a sub-analysis, and one Chaput interval in the indexed abstract looks like a typo and should not be copied.

All ten numbers the app cites today matched their sources.

### Game plan (part 2)

6. **Split "No late alcohol, and no caffeine after 2:00 PM" into two habits.** Alcohol moves sleeping heart rate and HRV (randomized crossover trials, plus large wearable datasets). Caffeine moves sleep length (about 45 minutes, meta-analysis of crossover trials) and does not raise sleeping heart rate or lower HRV in trials. One trial found heart rate fell. Today the caffeine half sits under the wrong signals.
7. **Drop breathing rate as a target of any habit.** Nothing was found for it.
8. **"Lights out by 10:00 PM": target sleep length only.** Trials of an earlier or longer time in bed add 21 minutes to 1.2 hours of sleep in short sleepers. The trials that measured HRV found no change. Consider wording it relative to the person ("in bed 30 to 60 minutes earlier than usual"), because no trial tested a fixed 10:00 PM.
9. **"Same wake time": target regularity, not sleep length.** A fixed schedule roughly halved night-to-night variability in two small studies and did not add sleep. One trial of 16 people saw HRV rise, measured in the morning in a lab, not overnight.
10. **"No hard training": remove steps from its targets** and keep it as a one-day rule for a strained day. A hard session raised sleeping heart rate by about 3 bpm that night in small crossover trials. Over weeks, regular training lowers resting heart rate, so a standing rule would work against the signal.
11. **Show one evidence line under each habit**, in the form "In [study type] of N people, [habit] changed [signal] by X". Part 2 drafts one per habit. Label observational figures as observational.
12. **"7,000 easy steps": cite what is supported.** Step targets with a counter raise steps by about 1,100 a day in the first months, fading within a year. There is no intervention evidence for the number 7,000.

### Norms and data (part 3)

13. **An age-and-sex percentile is possible for three signals only** (resting heart rate, HRV, breathing rate asleep), would need the app to collect age and sex, and would rest on another maker's device. Not recommended until Sensor Bio norms exist or the transfer is checked.
14. **A first real test is cheap:** NHANES 2011 to 2014 wrist accelerometer data with linked mortality is an open download. It can test only the movement signals (steps, sleep timing), not the heart signals.

### Order to do them in

Changes 6 to 10 change what the Plan screen claims and should come first. Changes 1 and 2 change the score itself, so they move the demo's 72 and the eval fixtures, and need Adam's OK on the evals. Change 11 is the largest visible gain.

---

## Evidence pass, part 1: eight signals vs cardiovascular outcomes

Done Dec 6, 2026. Research only, no repository file was changed.

This is support for a wellness index. Every figure below is a group-level association from an observational study. None of it is a personal risk estimate, and none of it supports a diagnostic claim.

### How to read this file

- **Source access.** "Full text" means I opened the article body in this session (Europe PMC full-text XML, or a licensed full-text passage service). "Abstract" means I read only the PubMed or Europe PMC abstract in this session.
- **Every number** was read from a source opened in this session. Anything I could not confirm is marked UNVERIFIED. Numbers I calculated myself are marked "my arithmetic".
- **Blocked sources.** Publisher pages for BMJ (jech.bmj.com), The Lancet (thelancet.com) and the PubMed Central web site returned HTTP 403 or a browser check, so Chaput 2025, Ding 2025 and Baumert 2019 could be read as abstracts only. Aune 2017, Hillebrand 2013, Jarczok 2022, Trzepizur 2022, Itani 2017 and Cuspidi 2018 are not open access: abstract only.

### Re-verification of the ten entries in `lib/citations.ts`

| id | Figure in the file | Found in source | Access | Result |
|---|---|---|---|---|
| aune-2017 | CVD RR 1.15 per +10 bpm, 87 studies (35 for CVD) | RR 1.15 (95% CI 1.11 to 1.18), I2 84.3%, n = 35; 87 studies included | Abstract | Match |
| hillebrand-2013 | First CVD event RR 1.35, lowest vs highest, 8 studies, 21,988 people | RR 1.35 (1.10 to 1.67) lowest vs highest SDNN; 8 studies, 21,988 participants | Abstract | Match |
| jarczok-2022 | Mortality HR 1.56, lowest RMSSD quartile, 32 studies plus 2 datasets, 38,008 people | HR 1.56 (1.32 to 1.85), lowest quartile of 5-min RMSSD vs other quartiles; 32 studies and 2 individual datasets, 38,008 participants | Abstract | Match. Note: the 1.56 comes from a sub-analysis of the studies that used that contrast, not from all 32 studies. Which mortality type (all-cause or cardiac) is still UNVERIFIED. |
| trzepizur-2022 | MACE HR 1.34, sleep time under 90%, 5,358 people | HR 1.34 (1.16 to 1.55) for sleep time with saturation under 90%; hypoxic burden HR 1.21 (1.07 to 1.38); 592 of 5,358 had MACE | Abstract | Match. Two notes: the unit or contrast of the 1.34 is not in the abstract (UNVERIFIED), and the abstract defines MACE as a composite that includes all-cause death, so "MACE" here is not purely cardiovascular. |
| itani-2017 | CVD RR 1.16, short sleep, 153 studies, 5,172,710 people | CVD RR 1.16 (1.10 to 1.23); 153 studies, 5,172,710 participants | Abstract | Match |
| chaput-2025 | MACE HR 1.26, irregular vs regular, 72,269 people over 8 years | HR 1.26 (1.16 to 1.37) irregular vs regular; 72,269 people followed 8 years | Abstract | Match. The indexed abstract prints the moderately irregular group as HR 1.08 (1.01 to 1.70), which looks like a typographical slip in the upper bound. Not used by the app, flagged only so nobody copies it. |
| baumert-2019 | CV mortality HR 1.57, nightly rate 16 or more, MrOS 2,686 men | MrOS HR 1.57 (1.14 to 2.15); SOF HR 2.58 (1.41 to 4.76); 2,686 men and 406 women | Abstract | Match |
| ding-2025 | CVD HR 0.75, 7,000 vs 2,000 steps, 31 studies from 24 cohorts | CVD incidence HR 0.75 (0.67 to 0.85), I2 38.3%, six studies; 31 studies from 24 cohorts across all meta-analyses | Abstract | Match. Precision note: the 0.75 itself rests on six studies; "31 studies from 24 cohorts" is the whole meta-analysis. |
| cuspidi-2018 | CV events HR 1.8, smallest night-time drop, PAMELA 2,021 people | HR 1.8 (1.13 to 2.86), lowest vs highest quartile of night-time HR dip; 2,021 people, 148 +/- 27 months | Abstract | Match |
| cecelja-2022 | Null: HR 1.02 for finger pulse stiffness index, 8,435 people | Multivariable HR 1.02 (0.95 to 1.10), P = 0.535; 8,435 participants, 86 events | Full text | Match |

**No entry failed re-verification.** Four entries deserve a wording tweak (Jarczok, Trzepizur, Chaput, Ding), listed at the end.

---

### 1. Resting heart rate

**Current citation.** Aune 2017, re-verified, match (abstract).

**Best candidate to add: Raisi-Estabragh et al. 2020, PLoS One.** https://doi.org/10.1371/journal.pone.0233898 (full text read)
- Population: UK Biobank, 502,534 people, 7 to 12 years of follow-up.
- Effect, per +10 bpm: cardiovascular mortality sub-distribution HR 1.17 (95% CI 1.13 to 1.21) in men and 1.14 (1.07 to 1.22) in women. All-cause mortality HR 1.22 (1.20 to 1.24) in men and 1.19 (1.16 to 1.22) in women.
- Measurement: seated pulse from an Omron 705 IT blood pressure cuff at the assessment visit (full text). A band reads the lowest stable heart rate during sleep from wrist PPG, so the two are related but not the same quantity.

**Closest to "measured asleep", smaller studies (all abstract only):**
- Johansen et al. 2013, Eur Heart J. https://doi.org/10.1093/eurheartj/ehs449 Copenhagen Holter Study, 653 people aged 55 to 75, 48 h ambulatory ECG. Night-time heart rate (a 15 min window, 2:00 to 2:15 a.m.) was the only heart-rate measure that stayed linked to cardiovascular events after full adjustment: HR 1.17 (1.05 to 1.30). The unit of that HR is not stated in the abstract (UNVERIFIED).
- Hozawa et al. 2008, J Hypertens. https://doi.org/10.1097/HJH.0b013e3283041172 Ohasama, 1,444 people, 12 years. Night-time heart rate, all-cause mortality: relative hazard 1.29 (1.07 to 1.54) per +10 bpm. Neither day nor night heart rate predicted cardiovascular mortality in this cohort.
- Kario et al. 2023 (online 2022), Clin Res Cardiol. https://doi.org/10.1007/s00392-022-02051-w JAMP, 6,359 patients with at least one risk factor, 306 events. A +10 bpm night-time heart rate went with a 36 to 47% higher risk of total CVD, stroke and heart failure. No confidence intervals in the abstract (UNVERIFIED).

**Also re-checked:** Zhang 2016, CMAJ (row 1b of the evidence doc): RR per +10 bpm 1.09 (1.07 to 1.12) all-cause and 1.08 (1.06 to 1.10) cardiovascular mortality, 46 studies. Match (abstract).

**No wearable-PPG resting heart rate study with cardiovascular outcomes was found** (one PubMed search and one semantic paper search, generic terms).

**Recommendation: leave Aune 2017 as the weighted entry, add Raisi-Estabragh 2020 beside it.** Aune is the only dose-response meta-analysis with a CVD outcome, and the UK Biobank figure (same unit, half a million people) confirms the size. Update the Aune caveat to say that the few studies of night-time heart rate (Johansen, Hozawa, Kario) point the same way.

### 2. Overnight HRV (band reports RMSSD from wrist PPG)

**Current citations.** Hillebrand 2013 (weighted, SDNN) and Jarczok 2022 (context, RMSSD). Both re-verified, match (abstracts).

**Best candidate: Orini et al. 2023, Scientific Reports.** https://doi.org/10.1038/s41598-023-45988-2 (full text read)
- Population: UK Biobank, 51,628 people without cardiovascular disease, median follow-up 11.5 years.
- Effect: RMSSD in the lowest quintile vs the 2nd to 4th quintiles, adjusted HR 1.29 (95% CI 1.10 to 1.51) for major adverse cardiac events and 1.16 (1.01 to 1.34) for mortality. Per 1 SD lower RMSSD, stroke HR 1.10 (1.02 to 1.19).
- Honest limits from the full text: the link between RMSSD and MACE was U-shaped, and the linear per-SD model for MACE and mortality was not significant (confidence intervals between 0.99 and 1.10). Models were adjusted for resting heart rate and standard risk factors.
- Measurement: RMSSD from a 15 second resting ECG, awake. The band measures RMSSD from wrist PPG over a night. Same statistic, different sensor, posture and time of day.

**Other things found:**
- Schaarup et al. 2025, Diabetes Obes Metab. https://doi.org/10.1111/dom.16566 (abstract). ADDITION-PRO, 1,627 people at high diabetes risk, multiday wearable recording. Per 1 SD higher multiday SDNN: MACE rate ratio 0.82 (0.69 to 0.97), all-cause mortality 0.79 (0.66 to 0.94). This is the closest to free-living wearable HRV, but it is SDNN, not RMSSD.
- Sluyter et al. 2019, Int J Cardiol. https://doi.org/10.1016/j.ijcard.2018.10.026 (abstract). Pulse-derived RMSSD in 5,000 adults: HIGH RMSSD (over 100 ms) predicted atrial fibrillation and stroke, because very high beat-to-beat variability often marks an irregular rhythm. This is a warning that "higher RMSSD is better" does not hold at the top end.
- **No study of consumer wrist-PPG RMSSD, or of overnight RMSSD, against cardiovascular events was found.** The gap named in the evidence doc is still open.

**Recommendation: replace Hillebrand 2013 with Orini 2023 as the weighted HRV entry, and keep Hillebrand and Jarczok beside it as context.** Orini is the only large study that uses the band's own statistic (RMSSD) with a cardiovascular outcome in people without heart disease. Suggested `q` 0.75 (one very large cohort). By my arithmetic this lowers the raw HRV weight from ln(1.35) x 1.0 = 0.30 to ln(1.29) x 0.75 = 0.19. Add the U-shape to the caveat.

### 3. Overnight oxygen (SpO2)

**Current citation.** Trzepizur 2022, re-verified, match (abstract). See the two notes in the table above.

**Best candidate to add: Baumert et al. 2020, Eur Heart J.** https://doi.org/10.1093/eurheartj/ehy838 (abstract only)
- Population: MrOS Sleep, 2,840 community-dwelling older men, 8.8 +/- 2.7 years, 185 cardiovascular deaths.
- Effect: time below 90% saturation (T90), cardiovascular death, adjusted HR 1.16 (P = 0.004). T90 over 12 minutes: HR 1.59 (P = 0.006). The abstract gives P values, not confidence intervals, and does not state the unit of the 1.16 (UNVERIFIED).
- Measurement: overnight oximetry from a sleep study, finger probe, continuous. The band samples SpO2 sparsely at the wrist.

**Also re-checked:** Azarbarzin 2019, Eur Heart J (row 3 of the evidence doc): MrOS top two quintiles HR 1.81 (1.25 to 2.62) and 2.73 (1.71 to 4.36); SHHS top quintile HR 1.96 (1.11 to 3.43). Match (abstract).

**Recommendation: leave Trzepizur 2022 as the weighted entry, add Baumert 2020 beside it.** Baumert uses the same "time under 90%" measure in a community cohort instead of a sleep clinic, but its abstract has no confidence intervals, so it cannot carry the weight until the full text is read. No meta-analysis in a general population was found.

### 4. Breathing rate asleep

**Current citation.** Baumert 2019, re-verified, match (abstract).

**Best candidate to add: Padros-Valls et al. 2026, JACC: Advances.** https://doi.org/10.1016/j.jacadv.2026.103436 (full text passages read)
- Population: Sleep Heart Health Study, 5,679 adults (52.4% women, mean age 63), 190 deaths at 3 years and 1,276 at 15 years.
- Effect: 3-year all-cause mortality, groups built from the night's median breathing rate and its within-night spread. Mid group vs low: adjusted HR 1.52 (95% CI 1.09 to 2.10). High group (both raised) vs low: adjusted HR 2.80 (1.88 to 4.15). The paper describes the link as graded, not a threshold. A per-breath hazard ratio was not in the passages I read (UNVERIFIED whether one is reported). Cardiovascular mortality at 3 years differed only at the extremes.
- Measurement: chest effort belt during an in-home sleep study, 30 second resolution. A band estimates breathing rate from the PPG signal.

**Recommendation: leave Baumert 2019 as the weighted entry, add Padros-Valls 2026 beside it.** Baumert has the cardiovascular-specific outcome; Padros-Valls is about twice the size, includes women and middle-aged adults, and supports treating breathing rate as graded, which fits a personal-baseline z-score better than the 16 per minute cutoff.

### 5. Sleep length

**Current citation.** Itani 2017, re-verified, match (abstract).

**Best candidate for the weight: Yin et al. 2017, J Am Heart Assoc.** https://doi.org/10.1161/JAHA.117.005947 (abstract only; the journal is open access but I did not open the body)
- Population: dose-response meta-analysis of prospective cohorts in generally healthy people. Number of studies and participants is not in the abstract (UNVERIFIED).
- Effect: below about 7 hours, total cardiovascular disease RR 1.06 (95% CI 1.03 to 1.08) per 1 hour less sleep; all-cause mortality RR 1.06 (1.04 to 1.07) per 1 hour less. Above 7 hours, CVD RR 1.12 (1.08 to 1.16) per 1 hour more.
- Measurement: mostly self-reported sleep.

**Best wrist-measured candidate: Zhou et al. 2024, Sleep.** https://doi.org/10.1093/sleep/zsae157 (abstract only)
- Population: UK Biobank, 92,261 people, median 7.0 years, 13,167 incident CVD, 1,079 CVD deaths.
- Effect: under 7 hours vs 7 to 9 hours: incident CVD HR 1.06 (1.02 to 1.10); CVD mortality HR 1.29 (1.14 to 1.47). Over 9 hours was not linked to higher risk.
- Measurement: 7 days of wrist accelerometer, the same class of sensor as the band.

**Recommendation: replace Itani 2017 with Yin 2017 as the weighted entry, and add Zhou 2024 beside it.** The app scores minutes below a personal baseline, so a per-hour figure fits the model better than a short-vs-normal contrast, and the wrist-accelerometer cohort lands on the same 1.06. Be aware this is a real change: by my arithmetic the raw sleep-length weight drops from ln(1.16) = 0.15 to ln(1.06) = 0.06. Also note Zhou found no added risk for long sleep, which supports scoring only the short side.

### 6. Sleep timing regularity

**Current citation.** Chaput 2025, re-verified, match (abstract only; full text was blocked, so the SRI cutoffs and the continuous dose-response figures stay UNVERIFIED).

**Best candidate to add: Huang, Kianersi et al. 2025, J Am Heart Assoc.** https://doi.org/10.1161/JAHA.124.040027 (full text read)
- Population: UK Biobank, 86,219 people free of CVD, 636,258 person-years (median 7.5 years), 2,310 major events (1,183 myocardial infarction, 1,175 stroke).
- Effect, per 1 hour more night-to-night SD of sleep duration: CVD HR 1.19 (95% CI 1.10 to 1.27) adjusted for sociodemographics and family history; 1.15 (1.07 to 1.24) after lifestyle and comorbidities; 1.13 (1.05 to 1.22) after sleep-related factors as well. By category vs SD of 30 min or less: 1.10 (0.97 to 1.26) for 31 to 45 min, 1.19 (1.04 to 1.37) for 46 to 60 min, 1.33 (1.15 to 1.53) for 61 to 90 min, 1.40 (1.18 to 1.65) for over 90 min.
- Measurement: 7 days of wrist accelerometer. Note this is variability of sleep LENGTH, while the app scores the shift in sleep ONSET time.

**Closest match to what the app actually scores (onset timing): Huang et al. 2020, J Am Coll Cardiol.** https://doi.org/10.1016/j.jacc.2019.12.054 (abstract; already row 4c of the evidence doc)
- MESA, 1,992 people, 7-day wrist actigraphy, median 4.9 years, 111 events. Sleep-onset timing SD vs 30 min or less: HR 1.16 (0.64 to 2.13) for 31 to 60 min, 1.52 (0.81 to 2.88) for 61 to 90 min, 2.11 (1.13 to 3.91) for over 90 min. Sleep duration SD over 120 min vs 60 or less: HR 2.14 (1.24 to 3.68), matching the evidence doc.

**Mortality studies, same UK Biobank accelerometer data:**
- Windred et al. 2024, Sleep. https://doi.org/10.1093/sleep/zsad253 (full text read). 60,977 people, 1,859 deaths. Cardiometabolic mortality vs the least regular SRI quintile, minimal model: HR 0.65 (0.49 to 0.86), 0.54 (0.40 to 0.73), 0.43 (0.31 to 0.60), 0.45 (0.33 to 0.61) for the 2nd to 5th quintiles. All-cause, same model: 0.72, 0.62, 0.54, 0.52. Fully adjusted, the paper reports 22 to 57% lower cardiometabolic mortality across the top four quintiles.
- Cribb et al. 2023, eLife. https://doi.org/10.7554/eLife.88359 (full text read). 88,975 people, 3,010 deaths, mean 7.1 years. All-cause mortality vs median SRI: HR 1.53 (1.41 to 1.66) at the 5th percentile and 0.90 (0.81 to 1.00) at the 95th. CVD mortality "followed a similar pattern" (no figure in the text I read).
- No published meta-analysis of sleep regularity and cardiovascular outcomes was found (only a 2026 protocol).

**Recommendation: leave Chaput 2025 as the weighted entry, add Huang, Kianersi 2025 beside it.** Chaput is the largest study with a cardiovascular-event outcome on a wrist device, and Huang, Kianersi adds an independent analysis with a per-hour dose-response and full adjustment detail. In the caveat, say plainly that the app scores onset-time shift, that the only study of onset-time variability itself is MESA with 111 events, and that all of these measure regularity over 7 days, not one night against a baseline.

### 7. Daily steps

**Current citation.** Ding 2025, re-verified, match (abstract only; the Lancet page was blocked).

**Candidates read (all abstract only):**
- Del Pozo Cruz et al. 2022, JAMA Intern Med. https://doi.org/10.1001/jamainternmed.2022.4000 UK Biobank, 78,500 people, median 7 years, wrist accelerometer, 664 CVD deaths and 10,245 incident CVD events. Per +2,000 steps a day, up to about 10,000: change in log hazard for CVD mortality -0.10 (95% CI -0.15 to -0.06), all-cause -0.08 (-0.11 to -0.06). By my arithmetic exp(-0.10) is a hazard ratio of about 0.90 per 2,000 steps. The incident CVD figure is not in the abstract (UNVERIFIED). This is the closest match to a wrist band.
- Paluch et al. 2023, Circulation. https://doi.org/10.1161/CIRCULATIONAHA.122.061288 8 cohorts, 20,152 adults, 1,523 CVD events, harmonized individual data. Adults 60 and over, vs the lowest quartile: HR 0.80 (0.69 to 0.93), 0.62 (0.52 to 0.74), 0.51 (0.41 to 0.63) for quartiles 2 to 4. **Adults under 60: no clear link**, HR 0.79 (0.46 to 1.35), 0.90 (0.64 to 1.25), 0.95 (0.61 to 1.48).
- Stens et al. 2023, J Am Coll Cardiol. https://doi.org/10.1016/j.jacc.2023.07.029 12 studies, 111,309 people. Incident CVD vs 2,000 steps: HR 0.89 (0.79 to 0.999) at 2,735 steps and 0.49 (0.45 to 0.55) at 7,126 steps. The abstract says risk reductions were more pronounced for hip-worn accelerometers than for wrist-worn ones and pedometers.
- Banach 2023 (row 7b of the evidence doc) re-checked: +1,000 steps all-cause HR 0.85 (0.81 to 0.91); +500 steps CV mortality HR 0.93 (0.91 to 0.95); 17 cohorts, 226,889 people. Match. The abstract notes a published erratum, which I did not read.
- Sheng et al. 2021, J Sport Health Sci. https://doi.org/10.1016/j.jshs.2021.09.004 16 publications; in accelerometer studies the third quartile (9,500 steps) had a 35.05% lower risk of cardiovascular events than the first (3,500 steps). No confidence interval in the abstract.

**Recommendation: leave Ding 2025 as the weighted entry, add Paluch 2023 and Del Pozo Cruz 2022 beside it.** Ding is the newest and largest dose-response meta-analysis and its 7,000 vs 2,000 contrast is the most conservative of the three meta-analyses. Paluch matters for honesty: the step link to cardiovascular events was not seen in adults under 60, which is most of a young user base, and Stens suggests wrist devices show smaller effects. Both belong in the caveat. Consider lowering the steps `q` from 1.0 for that reason.

### 8. Night-time heart-rate drop (dipping)

**Current citation.** Cuspidi 2018, re-verified, match (abstract).

**Candidates read (all abstract only):**
- Ben-Dov et al. 2007, Arch Intern Med. https://doi.org/10.1001/archinte.167.19.2116 3,957 patients referred for 24 h blood pressure monitoring (58% treated for hypertension). All-cause mortality, lowest vs highest decile of heart-rate dip: HR 2.67 (95% CI 1.31 to 5.47). Among the heart-rate measures, only the dip showed a robust linear relation across deciles. Nondipping was defined as (awake minus sleep) / awake under 0.1, the same formula the app uses.
- Eguchi et al. 2009, J Hypertens. https://doi.org/10.1097/HJH.0b013e328330a938 457 patients treated or evaluated for hypertension, 72 +/- 26 months. Night/day heart-rate ratio over 0.90: CVD events HR 2.37 (1.22 to 4.62). Not linked to all-cause mortality.
- Kario et al. 2023, Clin Res Cardiol (cited under signal 1). 6,359 patients, 306 events. Heart-rate nondipper and riser patterns were linked to CVD and especially heart failure, independent of blood pressure dipping (P under 0.001). No hazard ratio in the abstract (UNVERIFIED).
- Hozawa et al. 2008 (cited under signal 1). General population, 1,444 people. The dip ratio was related to all-cause mortality, but when night-time heart rate and the dip ratio were in the same model, only night-time heart rate remained significant.

**No meta-analysis of heart-rate dipping was found**, and no wearable-based outcome study. All four cohorts used the pulse reading from a 24 h cuff monitor.

**Recommendation: leave Cuspidi 2018 alone as the weighted entry, add Ben-Dov 2007 beside it.** Cuspidi is still the only general-population study with a cardiovascular-event outcome. Keep `q` at 0.5 or lower: the Hozawa result suggests the dip may carry little information beyond night-time heart rate, which the index already scores as resting heart rate, so the two signals partly double count.

---

### Citations that failed re-verification

None. All ten headline figures in `lib/citations.ts` matched their sources (nine on the abstract, Cecelja 2022 on the full text).

Wording issues worth fixing, none of them a wrong number:
1. **trzepizur-2022**: the label says MACE, but the abstract defines the outcome as a composite that includes all-cause death. The contrast behind the 1.34 is still UNVERIFIED.
2. **ding-2025**: the population line "31 studies from 24 cohorts" describes the whole meta-analysis. The 0.75 for cardiovascular disease comes from six studies.
3. **jarczok-2022**: the 1.56 is from the subset of studies using the lowest-quartile contrast, not all 32 studies, and the mortality type is UNVERIFIED.
4. **chaput-2025**: fine as used. Do not copy the moderately irregular interval (1.01 to 1.70) from the indexed abstract, it looks like a typographical slip.

### The three changes I would make first

1. **HRV: make Orini 2023 the weighted entry** (RMSSD, 51,628 people without heart disease, lowest quintile MACE HR 1.29, 95% CI 1.10 to 1.51, full text read), with `q` 0.75 and a caveat about the U-shape. Keep Hillebrand and Jarczok as context. This puts the weight on the statistic the band actually reports.
2. **Sleep length: switch the weighted figure from Itani's 1.16 (short vs normal) to the per-hour dose-response of 1.06** (Yin 2017, CVD RR 1.06, 1.03 to 1.08 per hour under 7 hours), backed by the wrist-accelerometer result in Zhou 2024 (HR 1.06, 1.02 to 1.10). It matches how the app scores minutes below baseline, and it stops sleep length from being over-weighted.
3. **Steps: keep Ding 2025 but add the age caveat from Paluch 2023** (no clear link under age 60: quartile 4 HR 0.95, 0.61 to 1.48) and the wrist-device note from Stens 2023, and consider a lower `q`. For a young user base this is the most important honesty fix on screen.

Still open after this pass: the full texts of Chaput 2025, Ding 2025, Baumert 2019 and 2020, Yin 2017, Jarczok 2022 and Trzepizur 2022 were not read, and no study links consumer wrist-PPG readings of any of these eight signals taken overnight to cardiovascular outcomes.

---

## Evidence pass, part 2: does each habit move its signal?

Date of search: 2026-12-06. Sources opened this session through a research paper index (abstracts plus full-text passages where licensed), NCBI E-utilities (PubMed abstracts, PMC XML). PubMed web pages and Europe PMC full text were blocked, so some papers are abstract only, as marked.

Rules followed: every number below was read from a source opened in this session. Anything I could not confirm is marked UNVERIFIED. Claims are only "this habit moves this signal". Nothing here is a claim about disease.

Strength scale: strong (meta-analysis of trials), moderate (single trials), weak (observational only), none found.

Reading note: "Full text" below means I read the relevant results passages or tables of the full text, not every page.

---

### Summary table

| Habit | Signal | Best evidence | Size of change | Strength |
|---|---|---|---|---|
| 1. Lights out by 10 PM | Sleep length | Sleep extension RCTs (earlier, longer time in bed) | +21 min to +1.2 h per night | moderate (single RCTs, one meta-analysis that mixes RCT and non-RCT) |
| 1. Lights out by 10 PM | Overnight HRV | Meta-analysis found no HRV change from behavioral sleep interventions | none shown | none found |
| 1. Lights out by 10 PM | Sleep regularity | No trial of a fixed clock bedtime | n/a | none found |
| 2. Same wake time | Sleep regularity | Crossover trial, n=16, plus pre-post n=23 | sleep duration SD 57 to 31 min | moderate (small) |
| 2. Same wake time | HRV, resting HR | Same crossover, n=16 | RMSSD 34 to 42 ms, RHR 65 to 62 bpm (morning lab ECG, not overnight) | moderate (one small trial, abstract only) |
| 2. Same wake time | Sleep length | Trials show no change | none | none found |
| 3. 7,000 easy steps | Daily steps | Meta-analysis of step-monitor RCTs | +1,126 steps/day at up to 4 months | strong (for "a step target raises steps", not for 7,000) |
| 4. No hard training (strained day) | Resting HR that night | Small crossover trials plus large wearable study | +3 bpm after hard vs easy or none | moderate (small trials) |
| 5a. No late alcohol | Resting HR | Randomized crossover lab trials plus 2 large wearable studies | +8.6 bpm at a high dose; +1.4 to +8.7 bpm by dose | moderate |
| 5a. No late alcohol | Overnight HRV | Same | RMSSD -2.0 to -12.9 ms by dose (observational); lab trials confirm direction | moderate |
| 5a. No late alcohol | Breathing rate | Nothing on breaths per minute | n/a | none found |
| 5b. No caffeine after 2 PM | Sleep length (not a current target) | Meta-analysis of crossover trials | -45 min total sleep time | strong |
| 5b. No caffeine after 2 PM | Resting HR, HRV, breathing rate | Trials show no rise in sleeping HR, one shows a fall | wrong direction or null | none found |

---

### Habit 1. "Lights out by 10:00 PM" (targets sleep length, sleep regularity, overnight HRV)

No study tested a 10:00 PM bedtime as such. The closest intervention evidence is sleep extension: people are told to go to bed earlier or spend longer in bed.

#### Source 1a. Tasali E, Wroblewski K, Kahn E, Kilkus J, Schoeller DA. 2022. JAMA Internal Medicine. https://doi.org/10.1001/jamainternmed.2021.8098
- Design: single-center randomized clinical trial, n=80 adults (age 21 to 40, BMI 25.0 to 29.9, habitual sleep under 6.5 h).
- Dose: one individualized sleep hygiene counseling session aiming for 8.5 h in bed, then 2 weeks.
- Change: sleep duration up by about 1.2 h per night (95% CI 1.0 to 1.4 h) vs control.
- Time to appear: within the 2-week intervention.
- Measured by: wrist actigraphy.
- Read: abstract plus methods passages.

#### Source 1b. Al Khatib HK, Hall WL, Creedon A, Ooi E, Masri T, McGowan L, Harding SV, Darzi J, Pot GK. 2018. American Journal of Clinical Nutrition. https://doi.org/10.1093/ajcn/nqx030
- Design: parallel randomized controlled pilot, n=42 habitual short sleepers (5 to under 7 h), 4 weeks, free-living.
- Dose: one behavioral consultation on sleep hygiene.
- Change vs control: time in bed +55 min (95% CI 37 to 72 min), sleep duration +21 min (95% CI 6 to 36 min).
- HRV: the paper states no effect on heart rate variability.
- Measured by: wrist actigraphy.
- Read: abstract plus a discussion passage.

#### Source 1c. Mostafa SA, Hanif W, Balanos G, Nirantharakumar K, Ellis JG, Tahrani AA. 2026. European Heart Journal Open. https://doi.org/10.1093/ehjopen/oeag006
- Design: systematic review and meta-analysis, 21 studies (n=1,222), 12 of them RCTs (n=688). The sleep extension subset mixes RCTs with single-arm crossover studies, so it is not a pure meta-analysis of trials.
- Change: sleep extension interventions extended sleep by an average of 49 min. Heart rate in 4 sleep extension studies (n=164) fell by 1.24 bpm (CI printed as 0.44 to 2.44; P=0.04).
- HRV: "No significant changes in HRV were observed." The four HRV studies were all CBT-I or sleep hygiene, none was sleep extension, so sleep extension and HRV is untested here.
- Duration: sleep extension studies averaged 3.3 weeks.
- Measured by: heart rate mostly clinic or daytime readings, not overnight wearable (measurement method per study UNVERIFIED).
- Read: abstract plus results and discussion passages.

#### Supporting (adolescents, earlier bedtime specifically). Dewald-Kaufmann JF, Oort FJ, Meijer AM. 2014. Journal of Child Psychology and Psychiatry. https://doi.org/10.1111/jcpp.12157
- RCT, n=55 adolescents with chronic sleep reduction. Gradual bedtime advance plus sleep hygiene advice. By week 3 the extension group had earlier bedtimes and slept longer than control. Minutes not given in the abstract (UNVERIFIED). Actigraphy. Abstract only.

#### Caution on regularity (observational). "Deviations from normal bedtimes are associated with short-term increases in resting heart rate." 2020. npj Digital Medicine. https://doi.org/10.1038/s41746-020-0250-6 (author list not captured this session)
- 557 college students, 255,736 nights, Fitbit Charge HR. Going to bed 30 minutes later than one's normal bedtime was associated with higher resting HR through sleep (+0.18 bpm, 95% CI +0.11 to +0.26). Bedtimes at least 1 hour earlier than normal were also associated with higher resting HR during sleep.
- Meaning for this habit: what the data support is a bedtime close to the person's own usual time, not a fixed 10:00 PM for everyone. Observational. Abstract only.

#### Rating
- Sleep length: moderate. Two RCTs and a mixed meta-analysis show that an earlier or longer time in bed adds 21 to 72 minutes of measured sleep in short sleepers within 2 to 4 weeks.
- Overnight HRV: none found. The one trial that measured it (1b) and the meta-analysis (1c) found no change.
- Sleep regularity: none found for a fixed bedtime.

#### Suggested sentence
"In a randomized trial of 80 short sleepers, moving to a longer time in bed added about 1.2 hours of measured sleep per night within two weeks."

---

### Habit 2. "Same wake time, within 30 minutes" (targets sleep length, sleep regularity, overnight HRV)

#### Source 2a. Gonzales JU, Narvaez G. 2025. Sleep Medicine 133:106643. https://doi.org/10.1016/j.sleep.2025.106643
- Design: randomized crossover, n=16 adults (35 +/- 10 years). 12 nights of regular sleep timing vs 12 nights of habitual sleep.
- Change: sleep duration irregularity (SD) 57 +/- 14 to 31 +/- 14 min (P<0.001), with similar average sleep duration (P=0.27). Resting heart rate 65 +/- 7 to 62 +/- 9 bpm (P=0.005). RMSSD 34 +/- 17 to 42 +/- 20 ms (P=0.009). No confidence intervals in the abstract.
- Time to appear: after 12 nights.
- Measured by: wrist actigraphy for sleep. Heart rate and HRV from a short resting ECG in the lab the morning after each period, not overnight.
- Read: abstract only (full text not open). Whether the protocol fixed wake time, bedtime, or both is UNVERIFIED.

#### Source 2b. "The impact of structured sleep schedules prior to an in-laboratory study." 2020. PLOS ONE. https://doi.org/10.1371/journal.pone.0236566 (author list not captured this session)
- Design: within-person pre-post, n=23 healthy young adults, 1 week unstructured then 2 weeks with consistent bed and wake times.
- Change: structured sleep reduced night-to-night variability in sleep timing and duration. Sleep duration and quality were unchanged. Bed and wake times moved earlier by 34 +/- 44 and 44 +/- 41 min.
- Read: abstract only. Not randomized.

#### Negative result worth knowing. Windred DP, Stone JE, McGlashan E, Cain SW, Phillips A. 2021. Behavioral Sleep Medicine. https://doi.org/10.1080/15402002.2020.1860989
- Randomized control intervention, n=22 least regular sleepers out of 45 students, 4 weeks of personalized feedback. No significant improvement in Sleep Regularity Index. So advice alone did not move regularity. Abstract only.

#### Second tier (observational, wearable). Holmes KE, Kim J, Fielding F, Zeitzer JM, von Hippel W. 2026. Sleep 49(2):zsaf318. https://doi.org/10.1093/sleep/zsaf318
- Pre-post quasi-experimental, 38,838 adults, wrist band, 31-day challenge of four other behaviors (morning light, time-restricted eating, zone 2 training, breathwork). Sleep consistency, resting HR and HRV improved vs matched controls (F statistics only, no units in the abstract). Not a test of a fixed wake time. Abstract only. Authors include band-maker staff.

#### Rating
- Sleep regularity: moderate, small. One randomized crossover (n=16) and one pre-post study (n=23) show that a fixed schedule cuts night-to-night variability by about half within 2 weeks.
- HRV and resting HR: moderate but thin. One trial of 16 people, morning lab ECG, abstract only. It has not been shown on an overnight wearable.
- Sleep length: none found. Both studies report no change in average sleep duration.

#### Suggested sentence
"In a randomized crossover trial of 16 adults, 12 nights on a regular sleep schedule cut night-to-night sleep variability from 57 to 31 minutes, and morning HRV (RMSSD) rose from 34 to 42 ms."

---

### Habit 3. "7,000 easy steps" (targets daily steps)

The habit and the signal are the same thing here, so the honest question is whether setting a step target with a tracker raises steps.

#### Source 3a. "The effects of step-count monitoring interventions on physical activity: systematic review and meta-analysis of community-based randomised controlled trials in adults." 2020. International Journal of Behavioral Nutrition and Physical Activity. https://doi.org/10.1186/s12966-020-01020-8 (author list not captured this session)
- Design: meta-analysis of RCTs in community-dwelling adults. Primary analysis used 32 change-from-baseline studies. Total participants UNVERIFIED.
- Change vs control (multivariate model): +1,126 steps/day at 4 months or less (95% CI 787 to 1,466), +1,050 at about 6 months (602 to 1,498), +464 at 1 year (301 to 626), +121 at 2 years (-64 to 306, not significant), +434 at 3 to 4 years (191 to 676).
- Note: simple pedometer interventions did better than body-worn trackers and apps (difference -927 steps, 95% CI -1,633 to -190), and added counselling did not help.
- Measured by: objectively measured step counts.
- Read: full text (results passages).

#### Source 3b (walking and resting heart rate, not a current target). "Is there evidence that walking groups have health benefits? A systematic review and meta-analysis." 2015. British Journal of Sports Medicine. https://doi.org/10.1136/bjsports-2014-094157 (author list not captured this session)
- Design: meta-analysis of 42 walking-group studies (1,843 participants), mixed designs (RCTs, controlled trials, pre-post). The pooled figure is baseline to end of intervention within the walking arms, not walking vs control.
- Change: resting HR -2.88 bpm (95% CI -4.13 to -1.64), n=252.
- Dose: 168 to 8,580 minutes of walking over 3 weeks to 1 year.
- Read: full text (results passages).

#### Rating
- Daily steps: strong that a monitored step target raises steps by about 1,100 a day in the first months, with the effect fading to under 500 by a year. None found for the specific number 7,000 (the 7,000 figure comes from outcome cohorts, which this app must not cite as a benefit claim).

#### Suggested sentence
"Across 32 randomized trials, people given a step counter and a target walked about 1,100 more steps a day than controls over the first four months."

---

### Habit 4. "No hard training" on a strained day (targets resting heart rate; the code also lists steps)

#### Source 4a. Thomas C, Jones H, Whitworth-Turner C, Louis J. 2020. European Journal of Applied Physiology. https://doi.org/10.1007/s00421-019-04280-w
- Design: randomized, counterbalanced crossover, n=8 endurance-trained runners. Three conditions ending 3.5 h before bed: 1 h high-intensity intervals (6 x 5 min at 90% VO2peak), 1 h low intensity (45% VO2peak), no exercise.
- Change: average nocturnal HR 50 +/- 5 bpm after the hard session vs 47 +/- 5 after the easy session (P=0.02 in abstract) and 47 +/- 5 after no exercise (P=0.028). Easy vs none: no difference (P=0.882). Nocturnal HRV did not differ between conditions.
- Time to appear: the same night.
- Measured by: two-lead ECG overnight, with polysomnography.
- Read: full text (PMC XML).

#### Source 4b. Myllymaki T, Rusko H, Syvaoja H, Juuti T, Kinnunen ML, Kyrolainen H. 2012. European Journal of Applied Physiology. https://doi.org/10.1007/s00421-011-2034-9
- Design: within-subject crossover, n=14 healthy men, five runs starting at 6 PM (30 min at easy, moderate, vigorous; 30, 60, 90 min at moderate).
- Change: higher intensity raised nocturnal HR vs control day (P<0.001) but did not change nocturnal HRV. The 90-min run raised nocturnal HR and lowered nocturnal HRV vs control (P<0.01). No bpm values in the abstract (UNVERIFIED).
- Read: abstract only.

#### Source 4c. Hynynen E, Vesterinen V, Rusko H, Nummela A. 2010. International Journal of Sports Medicine. https://doi.org/10.1055/s-0030-1249625
- Design: within-subject, n=10 active men. Rest day vs moderate endurance session vs marathon.
- Change: nocturnal HR rose to 109 +/- 6% of rest-day value after moderate exercise and 130 +/- 11% after a marathon. RMSSD fell to 87 +/- 10% and 55 +/- 16%.
- Measured by: R-R intervals over a 4-hour window starting 30 min after bedtime.
- Read: abstract only. Not randomized.

#### Second tier (observational, wearable). Leota J, Presby DM, Le F, Czeisler ME, Mascaro L, Capodilupo ER, Wiley JF, Drummond SPA, Rajaratnam SMW, Facer-Childs ER. 2025. Nature Communications 16:3297. https://doi.org/10.1038/s41467-025-58271-x
- 14,689 active people, 4,084,354 person-nights, wrist band. Later timing and higher strain of evening exercise were associated with higher nocturnal resting HR, lower nocturnal HRV, later sleep onset and shorter sleep. Bouts ending 4 or more hours before sleep onset were not associated with changes in sleep. Effect sizes in bpm not in the abstract (UNVERIFIED). Abstract only.

#### The opposite direction over weeks (important for wording). Reimers AK, Knapp G, Reimers CD. 2018. Journal of Clinical Medicine. https://doi.org/10.3390/jcm7120503
- Meta-analysis of 191 controlled studies (215 samples, 12,952 people; 82.8% of samples randomized). Median programme 12 weeks, 3 sessions a week.
- Change: resting HR fell 3.3 bpm more in exercising groups than controls across all exercise types; endurance training 2.7 to 5.8 bpm depending on sex.
- Read: full text (results passages).
- So training lowers resting HR over months, while a hard session raises it for the next night. The habit is right only as a one-day rule on a strained day.

#### Rating
- Resting HR, same night: moderate. Three small within-person studies (n=8, 14, 10) agree, and a very large wearable dataset points the same way. About +3 bpm after a hard session vs an easy one.
- Steps: none found, and it is not a sensible target. Skipping training does not raise steps.

#### Suggested sentence
"In a crossover trial of 8 runners, a hard interval session raised sleeping heart rate that night by 3 bpm (50 vs 47 bpm), while an easy session did not."

---

### Habit 5. "No late alcohol, and no caffeine after 2:00 PM" (targets resting heart rate, overnight HRV, breathing rate)

The two halves of this habit have very different evidence, and they move different signals.

#### 5a. Alcohol

##### Source 5a-1. Pabon E, Greenlund IM, Carter JR, de Wit H. 2022. Alcoholism: Clinical and Experimental Research 46(10):1875-1887. https://doi.org/10.1111/acer.14921
- Design: randomized, placebo-controlled crossover, n=31 men and women, two overnight lab visits.
- Dose: 1.0 g/kg (men) or 0.85 g/kg (women), drunk 8 to 9 PM. This is a high dose.
- Change: nocturnal HR 56.4 (SEM 1.6) bpm on placebo vs 65.0 (SEM 2.0) bpm on alcohol, P<0.001, a difference of 8.6 bpm. Total sleep time 436.6 vs 421.3 min (P<0.05). Sleep efficiency 91.2% vs 88.0%. No confidence intervals reported.
- Time to appear: the same night.
- Measured by: polysomnography with ECG.
- Read: full text (PMC XML, Table 2).

##### Source 5a-2. de Zambotti M, Forouzanfar M, Javitz H, Goldstone A, Claudatos S, Alschuler V, Baker FC, Colrain IM. 2021. Sleep 44(1):zsaa135. https://doi.org/10.1093/sleep/zsaa135
- Design: counterbalanced 3-night lab crossover with placebo, n=26 healthy adults (30 to 60 years, 11 women).
- Dose: low (1 drink women, 2 men) and high (3 drinks women, 4 men) before bedtime.
- Change: overall increase in nocturnal HR, suppressed total and high-frequency HRV, pronounced after the high dose (p<0.05). bpm and ms values not in the abstract (UNVERIFIED).
- Measured by: ECG, impedance cardiography, beat-to-beat blood pressure during polysomnography.
- Read: abstract only (full text not open access through the routes I had).

##### Source 5a-3 (HRV in a trial). Greenlund IM, Bigalke JA, Tikkanen AL, Durocher JJ, Smoot CA, Carter JR. 2021. Sleep 44(11):zsab130. https://doi.org/10.1093/sleep/zsab130
- Randomized crossover, 23 enrolled, 16 analysed. Evening binge dose (4 to 5 drinks in 2 h) vs fluid control. RMSSD, pNN50 and high-frequency HRV were lower in N2, slow wave and REM sleep. ms values not in the abstract (UNVERIFIED). Abstract only.

##### Second tier, observational: Pietila J, Helander E, Korhonen I, Myllymaki T, Kujala UM, Lindholm H. 2018. JMIR Mental Health. https://doi.org/10.2196/mental.9519
- Design: within-person comparison of days with and without alcohol, n=4,098 Finnish employees, free-living. Observational.
- Change in the first 3 hours of sleep: HR +1.4 bpm (low, up to 0.25 g/kg, about 1 drink), +4.0 bpm (moderate, about 3 drinks), +8.7 bpm (high, about 7 drinks). RMSSD -2.0, -5.7, -12.9 ms. Figures show 99% CIs; numeric CIs not in the text I read.
- Measured by: beat-to-beat R-R recording (chest ECG device), self-reported drinks.
- Read: full text (results passages).

##### Second tier, observational: Grosicki GJ, Robinson AT, Joyner MJ, Carter JR, von Hippel W, Presby DM, Fielding F, Bigalke JA, Kim J, Chapman C, Holmes KE. 2026. PLOS Digital Health. https://doi.org/10.1371/journal.pdig.0001284
- Design: retrospective cohort, 20,968 people, 5,109,185 person-days, wrist band (PPG), self-reported drinks and time of last drink. Observational. Several authors work for the band maker.
- Change: one drink more than personal average vs one less: nocturnal resting HR +2.8 bpm in females (99.9% CI 2.7 to 2.9) and +2.4 bpm in males (2.3 to 2.4); HRV -3.8 ms in females (-4.1 to -3.5) and -3.3 ms in males (-3.5 to -3.1). Sleep duration also fell with dose.
- Timing (the "late" part): in females, drinking 60 min earlier than usual vs 60 min later was associated with -0.87 bpm (99.9% CI -0.94 to -0.80) and +1.5 ms HRV (1.3 to 1.7).
- Measured by: resting HR and HRV averaged over the main sleep episode, weighted to slow-wave sleep.
- Read: full text (results passages). Breathing rate was not an outcome.

##### Small prospective study: Struven A, Schlichtiger J, Hoppe JM, Thiessen I, Brunner S, Stremmel C. 2025. Nutrients. https://doi.org/10.3390/nu17091470
- 40 healthy adults, 9-day smartwatch protocol (3 baseline days, 3 evenings of 40 g/day for women or 60 g/day for men, 3 days after). Nocturnal resting HR 63.6 +/- 9.2 to 66.6 +/- 9.0 bpm (P<0.001), back to 64.9 +/- 9.3 after. Not randomized. Abstract only.

##### Breathing rate
- No trial or wearable study found that reports sleeping breaths per minute after alcohol. The only pooled trial evidence on breathing is about breathing pauses and oxygen, not rate: Kolla BP et al. 2018, Sleep Medicine Reviews, https://doi.org/10.1016/j.smrv.2018.05.007, a meta-analysis of 14 randomized trials (n=422). That is a clinical measure and should not be shown in the app.

##### Rating for alcohol
- Resting HR: moderate. Randomized crossover trials (n=31, n=26) and two very large observational datasets agree, with a clear dose response.
- Overnight HRV: moderate. Direction confirmed in randomized crossovers; the ms figures come from observational data.
- Breathing rate: none found.

##### Suggested sentence (alcohol)
"In a randomized crossover trial of 31 adults, an evening of heavy drinking raised sleeping heart rate from 56 to 65 bpm that night. In wearable data from 4,098 people, even about one drink went with +1.4 bpm and -2 ms HRV (observational)."

#### 5b. Caffeine

##### Source 5b-1. Gardiner C, Weakley J, Burke LM, Roach GD, Sargent C, Maniar N, Townshend A, Halson SL. 2023. Sleep Medicine Reviews. https://doi.org/10.1016/j.smrv.2023.101764
- Design: systematic review and meta-analysis of 24 controlled crossover studies in healthy adults.
- Change: total sleep time -45.3 min vs control (95% CI 29.0 to 61.5 min; k=37 effect sizes, n=340). Also sleep onset +9 min, wake after sleep onset +12 min, sleep efficiency -7%, deep sleep -11.4 min.
- Timing: the model puts the cut-off for one cup of coffee (107 mg) at 8.8 h before bed, which is 1:12 PM for a 10 PM bedtime. For a 217.5 mg pre-workout serve it is 13.2 h (8:50 AM). No cut-off for a cup of black tea (47 mg). A fixed dose at 3 PM vs 9 AM costs about 16 minutes more sleep.
- Time to appear: the same night.
- Measured by: polysomnography in most studies, activity monitors in three.
- Read: full text (results, discussion, limitations).

##### Source 5b-2. Chang YH, Cheng YC, Cheng WJ. 2025. Sleep Medicine 136:106874. https://doi.org/10.1016/j.sleep.2025.106874
- Meta-analysis of 22 controlled crossover trials (956 participants), polysomnography. Total sleep time -34.67 min, sleep efficiency -4.74%, sleep onset +8.35 min. No CIs in the abstract. Abstract only.

##### Source 5b-3. Gardiner CL, Weakley J, Burke LM, Fernandez F, Johnston RD, Leota J, Russell S, Munteanu G, Townshend A, Halson SL. 2025. Sleep. https://doi.org/10.1093/sleep/zsae230
- Randomized, double-blind, placebo-controlled crossover, n=23 men. 100 mg had no significant effect on sleep even 4 h before bed. 400 mg disrupted sleep when taken within 12 h of bedtime, more so closer to bed. Abstract only.

##### Caffeine and sleeping heart rate or HRV: the evidence does not support the current target
- Baur DM, Dornbierer DA, Landolt HP. 2024. Journal of Sleep Research. https://doi.org/10.1111/jsr.14140. Randomized double-blind crossover, n=21 young men, 160 mg delayed-release caffeine. Caffeine lowered sleeping heart rate by 3.24 +/- 0.77 bpm and raised high-frequency HRV in NREM sleep. That is the opposite of what the habit assumes. Abstract only.
- Ramos-Campo DJ et al. 2019. Nutrients. https://doi.org/10.3390/nu11092040. Randomized crossover, n=15 runners, 6 mg/kg caffeine in the evening. No difference in nocturnal cardiac autonomic activity, but worse sleep efficiency (P=0.003). Abstract only.
- Bonnet M, Tancer M, Uhde T, Yeragani VK. 2005. Depression and Anxiety. https://doi.org/10.1002/da.20127. n=15, 400 mg 30 min before bed vs placebo. LF/HF ratio higher in REM only. No bpm or RMSSD change reported in the abstract. Abstract only.
- Breathing rate: nothing found.

##### Rating for caffeine
- Sleep length: strong (two meta-analyses of crossover trials). The 2 PM cut-off fits the modelled 1:12 PM cut-off for one coffee and a 10 PM bedtime.
- Resting HR, HRV, breathing rate: none found. One trial points the other way for HR.

##### Suggested sentence (caffeine)
"Across 24 crossover studies, caffeine cut that night's sleep by about 45 minutes, and one coffee needed to be finished about 9 hours before bed to avoid it."

---

### Habits with no intervention evidence for a listed target

- Habit 1, overnight HRV: no trial shows an earlier bedtime or longer sleep raises overnight HRV. Tested and null.
- Habit 1, sleep regularity: no trial of a fixed clock bedtime.
- Habit 1, the specific time 10:00 PM: no evidence for that number.
- Habit 2, sleep length: both studies found a regular schedule did not change average sleep duration.
- Habit 3, the specific number 7,000: no intervention evidence that this threshold moves a band signal.
- Habit 4, steps: no evidence, and no reason to expect any.
- Habit 5, breathing rate: nothing for alcohol or caffeine in breaths per minute.
- Habit 5, caffeine on resting HR and HRV: none, with one trial in the wrong direction.

No habit is wholly without evidence. Every habit has at least one target with trial support.

### Suggested changes to wording or target signals

1. Split habit 5 into two habits. Alcohol moves resting HR and HRV (moderate). Caffeine moves sleep length (strong) and does not move resting HR or HRV in trials. As written, the caffeine half is aimed at the wrong signals.
2. Drop breathing rate ("resp") as a target of habit 5. Nothing found for it.
3. Habit 1: retarget to sleep length only, and drop HRV. Consider wording it relative to the person, for example "In bed 30 to 60 minutes earlier than usual", because the trials extended time in bed from each person's own baseline, and the wearable study found that a bedtime an hour earlier than a person's norm also went with a higher sleeping HR. A fixed 10:00 PM is not what was tested.
4. Habit 2: retarget to sleep regularity (and HRV with a "small trial" caveat), and drop sleep length. Wake-time regularity does not add sleep in the studies found. The one HRV result was a morning ECG, so the app should not promise an overnight HRV change.
5. Habit 3: keep, but the supportable sentence is about a step target raising steps, not about 7,000. Expect the gain to fade over a year.
6. Habit 4: keep the resting HR target, remove steps from its targets in `lib/protocol.ts`, and keep it clearly scoped to a strained day. Over weeks, regular training lowers resting HR by about 3 bpm (meta-analysis), so a standing "no hard training" rule would work against the signal.
7. Alcohol sentence: the trial number (56 to 65 bpm) is from a heavy dose. If the app wants a one-drink figure it must be labeled observational.

### Gaps in this pass

- PubMed web pages and Europe PMC full text were blocked, so de Zambotti 2021, Gonzales 2025, Greenlund 2021, Myllymaki 2012, Hynynen 2010, Leota 2025, Baur 2024 and Chang 2025 were read as abstracts only.
- Author lists for four papers (npj Digital Medicine 2020, PLOS ONE 2020, IJBNPA 2020, BJSM 2015) were not captured. The DOIs are confirmed. Fill in the names from the DOI page before citing.
- I did not find a meta-analysis of randomized trials on alcohol and nocturnal HR or HRV. One may exist.
- Several papers carry 2026 dates and involve authors employed by a band maker. Treat those as second tier.

---

## Part 3: wearable norms, outcome datasets, and what a percentile would need

Research date: 2026-12-06. Every number below was read from a page opened in this session. "UNVERIFIED" marks anything I could not confirm. "Read level" says how much of each source I actually read.

### Short answer

- Usable age-and-sex wearable norms exist for three signals: resting heart rate, HRV (RMSSD) and breathing rate asleep. All three come from one vendor's devices (Fitbit).
- Steps have good published distributions, but they are from research accelerometers, cover limited ages, and change a lot with the step-counting algorithm.
- I found no usable wearable norm tables by age and sex for overnight SpO2, night-time heart-rate drop, or sleep timing regularity. Sleep length has age and sex trends but I could only read the abstract.
- For testing a score against outcomes, NHANES 2011-2014 (open download, linked mortality) is the only one available the same day. NSRR is free with a request (up to 3 weeks). UK Biobank is paid and new applications are paused. All of Us needs an institution with a signed agreement.

### Task A: published norms

#### A1. Resting heart rate

- Source: Quer G, Gouda P, and 3 co-authors (last author Steinhubl SR; I did not read the two middle names). 2020. PLOS ONE. https://doi.org/10.1371/journal.pone.0227709 (PMC7001906)
- Device and method: Fitbit wrist trackers (Charge HR versions 1 to 3 65%, Blaze 21%, Alta HR 8%, Ionic 3%, Surge 2%, Versa 1%). One daily resting heart rate value from Fitbit's proprietary formula, from PPG interbeat intervals. Only days with at least 20 hours of wear.
- Sample: 92,457 US adults (57,836 women, 34,621 men), March 2016 to February 2018, median 320 days each, 32,741,021 daily values. Mean age 45.8 (SD 14.4).
- Breakdown published: mean by age bracket and sex, by BMI and by sleep length, but as figures (Fig 3A to 3C), not tables. Sex-specific 95% ranges are in the text.
- Example values:
  - Mean daily resting heart rate, everyone: 65.5 bpm (SD 7.7). Individual means ranged 39.7 to 108.6 bpm.
  - 95% of men: 50 to 80 bpm. 95% of women: 53 to 82 bpm.
  - Women higher than men in every age bracket. Average rises until about age 50, then falls.
  - Lowest resting heart rate at 7 to 7.5 hours average sleep.
- Where the numbers are: open paper, text and figures. Age-by-sex values would need to be read off Fig 3A or requested. No percentile table by age band.
- Read level: full text (abstract, methods, results). I did not view the figure images.

#### A2. HRV (RMSSD and others)

- Source: Natarajan A, Pantelopoulos A, Emir-Farinas H, Natarajan P. 2020. The Lancet Digital Health 2(12): e650 to e657. https://doi.org/10.1016/S2589-7500(20)30246-6 (PMID 33328029). Preprint: https://www.biorxiv.org/content/10.1101/772285v1.full
- Device and method: Fitbit wrist PPG interbeat intervals over one randomly selected 24 hours. RMSSD, SDRR, HF and LF power in 5 minute windows. Poincare S1 and S2 in 60 minute windows.
- Sample: 8,203,261 Fitbit users, data collected 1 September 2018.
- Breakdown published: the abstract says benchmark tables for RMSSD, SDRR, HF power, LF power, S1 and S2 are given "separately for different ages and sex" at two times of day. I could not open those tables (see read level).
- Example values:
  - Preprint Table 1, 24-hour mean scale value for a 30 year old: RMSSD 43.7 ms (female), 44.8 ms (male). SDRR 54.7 ms (female), 61.5 ms (male).
  - Preprint Table 1, age exponent of the power-law decline: RMSSD -0.666 (female), -0.804 (male).
  - Published abstract: in males, measured 06:00 to 07:00, mean LF power fell 66.5% and HF power fell 82.0% from age 20 to age 60. In females, 69.3% and 80.9%.
  - Published abstract: RMSSD showed no significant sex difference. SDRR and LF power did (LF at age 40 to 41: Cohen's d 0.33, higher in males).
- Where the numbers are: published paper tables (journal site). The preprint gives model parameters instead of percentile tables.
- Read level: published version abstract only. The journal full-text page returned no article body and the PDF link failed (too many redirects). Europe PMC lists it as not open access. Preprint: read in part (tables 1 and 2, discussion).
- Caution: this is a 5 minute window measured across 24 hours, with a strong daily cycle. It is not the same quantity as a whole-night average RMSSD.

Vendor figure, not peer reviewed, search snippet only: a WHOOP blog page states the average HRV across its users is 65 for men and 62 for women. I did not open the page. Treat as UNVERIFIED.

#### A3. Breathing rate asleep

- Source: Natarajan and 5 co-authors (I did not read the full author list). 2021. npj Digital Medicine. https://doi.org/10.1038/s41746-021-00493-6
- Device and method: Fitbit devices (Charge 3 22.5%, Versa 2 20.0%, Inspire HR 11.3%, Versa 10.0%, Charge 2 9.62%, Charge 4 7.68%, others under 5% each). Breathing rate estimated from the heart beat interval series during deep sleep (light sleep if no deep sleep). Validated against sleep studies: root mean squared error 0.648 per minute, mean absolute error 0.46 per minute.
- Sample: 10,000 users in the United States or Canada, nights of 1 to 14 November 2020, ages 20 to 69.
- Breakdown published: mean by age and sex as a figure (Fig 2a), 14-day coefficient of variation by age and sex (Fig 2b), 90% ranges in the text.
- Example values:
  - 90% of nightly values: 11.8 to 19.2 breaths per minute. Mean 15.4.
  - Females higher than males under age 50, no difference after. Falls slightly with age.
  - 14-day coefficient of variation: 4.65% (female) and 4.98% (male) at ages 20 to 25. 6.14% (female) and 7.41% (male) at ages 65 to 69.
- Where the numbers are: open paper, text and figures. No percentile table by age band that I saw.
- Read level: full text, in part (abstract, results on age and sex, methods for the population data set).

#### A4. Daily steps

Source 1 (best table found):
- Small SR and colleagues. 2024. Medicine and Science in Sports and Exercise 56: 1945. PMID 38768076, PMC11402590. https://pubmed.ncbi.nlm.nih.gov/38768076/ (DOI not read: UNVERIFIED)
- Device and method: UK Biobank wrist-worn research accelerometer, about 7 days, steps from an open self-supervised machine learning model.
- Sample: 75,263 UK adults aged 40 to 79.
- Breakdown published: median and interquartile range by sex and by 10-year age band, separately (not age crossed with sex), plus BMI, season, self-rated health.
- Example values, median (IQR) steps per day:
  - All: 9,156 (6,936 to 11,762). Female: 9,060 (6,878 to 11,600). Male: 9,278 (7,022 to 12,000).
  - Age 40 to 49: 9,406 (7,144 to 12,070). Age 60 to 69: 9,246 (7,022 to 11,828). Age 70 to 79: 8,578 (6,416 to 10,992).
- Where the numbers are: Table 1 of the open paper.
- Read level: Table 1 and figure captions only (as returned in the search excerpt of the PMC page). Not the methods.

Source 2 (shows how much the algorithm matters):
- "Comparing Step Counting Algorithms for High-Resolution Wrist Accelerometry Data in NHANES 2011-2014". arXiv 2410.11040. https://arxiv.org/abs/2410.11040 (author list not read)
- Device: ActiGraph GT3X+ on the wrist, NHANES 2011-2014.
- Example values: mean daily steps ranged from 2,453 to 12,169 depending on the algorithm, on the same people. The algorithms still correlated well (median 0.91) and predicted mortality similarly (median concordance 0.72). It also reports that an older hip-worn NHANES 2005-2006 analysis gave 9,676 steps (3,744 adults aged 20 and over), or 6,540 after a small change to the algorithm.
- Read level: abstract and introduction. Not the by-age results.

Source 3 (consumer device, not norms):
- Master H and colleagues. 2022. Nature Medicine. https://doi.org/10.1038/s41591-022-02012-w
- All of Us participants' own Fitbit devices. 6,042 people (73% female, 84% white), median 7,731.3 steps per day (IQR 5,866.8 to 9,826.8), 5.9 million person-days. No age-by-sex table in the abstract.
- Read level: abstract only.

Lead not read: "Normative percentile curves of accelerometer-measured daily step counts in Korean older adults" (2025, PMC12530987). Title seen only.

#### A5. Sleep length and sleep timing variability

- Source: Jonasdottir SS, Minor K, Lehmann S. 2021. Sleep 44(2): zsaa169. https://doi.org/10.1093/sleep/zsaa169 (PMID 32886772)
- Device and method: consumer wearable activity trackers (brand not named in the abstract).
- Sample: 69,650 adult non-shift workers aged 19 to 67, 47 countries, 11.14 million nights.
- Breakdown published: age trends by gender and BMI from mixed effects models. The abstract gives directions, not values: sleep length falls with age, men sleep less than women across the lifespan, sleep onset and length variability are nearly flat across ages, wake-time variability falls until age 35 to 39.
- Example values: none in the abstract. UNVERIFIED whether the full paper or supplement has tables by age band.
- Read level: abstract only (the journal page gave the abstract, not the body).

#### Signals with no usable wearable norms found

- Overnight SpO2: one search found only clinical oximetry statements (for example a review saying normal overnight mean saturation in healthy controls is 96%, search snippet only). No consumer-wearable table by age and sex.
- Night-time heart-rate drop (dipping): one search found a perspective article saying the dip weakens with age. No wearable reference values by age and sex.
- Sleep timing regularity: no reference table by age and sex found. The sleep paper above reports trends only.
- Sleep length: trends exist (A5) but no values I could read.
- Breathing rate: values exist (A3) but by-age numbers are in a figure, not a table.

These "not found" results come from a short search (one or two queries each), so they mean "not found quickly", not "does not exist".

### Task B: datasets with outcomes

| Dataset | Signals | Size | Outcomes | Access | Realistic time |
|---|---|---|---|---|---|
| NHANES 2011-2014 accelerometer + linked mortality | Wrist ActiGraph GT3X+, 80 Hz, 7 days, day and night. Steps and sleep can be derived. No heart rate, HRV or SpO2. | 14,693 people with raw files (6,917 in 2011-2012, 7,776 in 2013-2014), mean age 35.8 | Death (public-use linked mortality files cover NHANES 1999-2018). No non-fatal heart events. | Open download from CDC, no registration. Ready-made minute-level steps on PhysioNet, marked Open Access. | Same day |
| NSRR: SHHS | Overnight home sleep study (polysomnography). Summary HRV data sets exist. | 5,804 adults aged 40 and over on NSRR (6,441 enrolled), second study in 3,295 | Cardiovascular events and summary files are on NSRR. Outcomes tracked to 2010 or 2011. | Free. Online data request, reviewed by the NSRR team. | Up to 3 weeks |
| NSRR: MESA Sleep | Overnight sleep study plus 7-day wrist actigraphy, raw data available | 2,237 people (parent study 6,814) | A variable search for "cvd" on NSRR returned nothing. Other MESA data go through BioLINCC or the MESA Coordinating Center. | Same NSRR request. Outcomes need a second application elsewhere. | Up to 3 weeks for sleep data. Outcomes: UNVERIFIED |
| NSRR: MrOS Sleep | Overnight sleep study. NSRR copy has no actigraphy. | 2,911 men aged 65 and over | Study aims include mortality and vascular disease. Whether outcome variables are in the NSRR files: UNVERIFIED. | Same NSRR request. More variables on the separate "MrOS Online" site. | Up to 3 weeks |
| UK Biobank accelerometer sub-study | Wrist accelerometer, about 7 days. Steps, sleep length and regularity can be derived. No heart rate, HRV or SpO2. | Main collection "for 100,000 participants", June 2013 to January 2016. Raw file field covers 103,568 participants. | Linked health records and health outcomes (listed under Tier 1) | Application and review, paid. Tier 1: 3,000 pounds for 3 years plus VAT. Students and lower income countries: 500 pounds. Analysis only on the cloud platform, with compute costs. | New applications are paused. The site says it intends to accept them "in late 2026". Review time after that: UNVERIFIED |
| All of Us Fitbit | Participants' own Fitbit: heart rate, activity, sleep. Linked to health records. | Fitbit participant count not confirmed (the snapshot page did not load its numbers). One published study used 6,042. | Diagnoses from electronic health records | Registration, free. Your institution must have signed a Data Use and Registration Agreement. Work happens only inside the Researcher Workbench. 300 dollars of starting credits, then you pay for compute. | UNVERIFIED. Depends on whether the institution already has the agreement |

Details and sources:

- NHANES. Accelerometer documentation: https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2011/DataFiles/PAXDAY_G.htm (ActiGraph GT3X+, 7 days, 80 Hz; public files are ages 6 and over). Mortality linkage: https://www.cdc.gov/nchs/data-linkage/mortality-public.htm (public-use files for NHANES 1999-2018, labelled "2019 public-use"; restricted files updated through 31 December 2022 are only available through the NCHS Research Data Center for approved projects). The exact follow-up end date of the public file: UNVERIFIED. In the public file some follow-up times and causes of death are replaced with synthetic values; alive or dead status is not changed. PhysioNet steps: https://physionet.org/content/minute-level-step-count-nhanes/ (version 1.0.3).
- NSRR. https://sleepdata.org/datasets/shhs , https://sleepdata.org/datasets/mesa , https://sleepdata.org/datasets/mros , https://sleepdata.org/about ("provides all data cost-free to incoming users who complete an online data request"), https://sleepdata.org/data/requests/mesa/start ("allow up to three (3) weeks"). Two notices on the site today: a banner saying the repository "is under review for potential modification in compliance with Administration directives", and a US DOJ rule (28 CFR Part 202) denying access from listed countries. Whether the data use agreement allows commercial use: UNVERIFIED, I did not read it. I did not confirm on the pages which channels (ECG, oximetry) each sleep study records.
- UK Biobank. Fees: https://www.ukbiobank.ac.uk/use-our-data/fees/ . Apply: https://www.ukbiobank.ac.uk/use-our-data/apply-for-access/ (page says applications are paused, modified 2026-11-26; open to academic, charity, government and commercial researchers for health research in the public interest). Accelerometer category: https://biobank.ndph.ox.ac.uk/showcase/label.cgi?id=1008 . Which fee tier the accelerometer data sits in: UNVERIFIED.
- All of Us. https://www.researchallofus.org/data-tools/data-access/ , https://www.researchallofus.org/register/ , https://www.researchallofus.org/faq/ , https://www.researchallofus.org/data-tools/data-sources/ . The policy text says access is also meant for community scientists, but the register page says only researchers whose institutions have signed the agreement may use the Workbench. Registered and Controlled Tier data may not be redistributed.

None of these has a consumer wrist band's full signal set (overnight HRV, SpO2, breathing rate, steps) together with heart outcomes. The closest for overnight physiology is SHHS (sleep-lab signals, not a wrist band). The closest for a consumer device is All of Us.

### Task C: what an age-and-sex percentile would need

1. Collect age (or birth year) and sex from the user, with consent, since the app has neither today.
2. A reference table per signal giving percentiles (not just mean and SD) by age band and sex, measured the same way as the app measures it: same time window, same averaging, same sleep or rest definition.
3. Ideally norms from the same band and the same algorithm version, built from the app's own users once there are enough, with the sample size shown per cell.
4. Why another device's norms may not transfer: each maker defines the metric differently (Fitbit's resting heart rate is a proprietary daily value; the HRV norms are 5 minute windows across 24 hours, not a nightly average), and algorithms alone can move the number several-fold (mean steps 2,453 to 12,169 on the same people).
5. The reference group also differs: device owners who wear it 20 hours a day are a self-selected group (63% women in the heart rate study, 84% white in the All of Us step study), and sensor placement, sampling and skin or motion effects differ, so a percentile should be labelled as "against users of device X", not "against people your age".

### Sources I could not open

- The Lancet Digital Health full text and PDF for the HRV paper (abstract only).
- The Sleep journal full text for the sleep paper (abstract only).
- UK Biobank pages by direct fetch (403); read through a scraping tool instead.
- All of Us data snapshot numbers (page loaded without its figures).
