# Heart disease landscape for Vitals

Written Dec 4, 2026 (CT) for the Sensor Bio "Hack the Waveform" team. Purpose: show what already exists (datasets, open code, products, research, hackathon winners) so Vitals can borrow the right pieces this weekend and say clearly what is new.

Rules for this file: every number comes from a page I read today (search result text or a fetched page). Where I only have a search summary, the link goes to the primary page so you can check it. Links were checked with an HTTP request at the end (see "Link check" at the bottom). Vitals is a wellness tool, not a diagnostic device, so none of the below changes that framing.

Related files in this folder: `heart-evidence.md` (effect sizes for each lever), `competitor-gap-analysis.md`, `winning-plan.md`.

---

## 1. The Kaggle dataset from the reel

**What it is.** [UCI Heart Disease Data on Kaggle](https://www.kaggle.com/datasets/redwankarimsony/heart-disease-data), uploaded by Redwan Sony, about 6 years ago. It repackages the [UCI Heart Disease dataset](https://archive.ics.uci.edu/dataset/45/heart+disease) (donated 1989, DOI 10.24432/C52P4X) as four CSV files, one per hospital: `cleveland.csv`, `hungarian.csv`, `switzerland.csv`, `va_long_beach.csv`. Together they hold 920 patients. Kaggle shows 4 files and 56 columns across them, and the usual modeling subset is 13 features plus a target.

**Columns most people use (14):** age, sex, cp (chest pain type), trestbps (resting blood pressure on admission), chol (serum cholesterol), fbs (fasting blood sugar over 120), restecg (resting ECG result), thalach (maximum heart rate reached on the stress test), exang (exercise angina), oldpeak (ST depression), slope, ca (vessels colored by fluoroscopy), thal, and `num` (target: 0 means under 50% artery narrowing, 1 to 4 means disease; most people binarize it).

**Gotchas.** A zero in `chol` or `trestbps` means missing (noted on the TabBioMed copy of this dataset on Hugging Face; I dropped that link because it returned 401 to my check). UCI's own page lists only 303 rows because only the Cleveland file is the "processed" one. The labels come from angiography in 1980s hospital patients in four sites, so it is old and not representative of healthy young adults.

**Does it fit Vitals? Honestly, no.** It is clinical data (blood pressure, cholesterol, stress-test ECG, angiography) from sick or suspected-sick patients at one moment. We have none of those fields. Our data is continuous wearable signals from healthy people. Nothing in it can validate our Heart Strain score, our RHR or HRV baselines, or our levers. Only two columns even touch ours: age and thalach (max heart rate), and thalach is a stress-test peak, not resting or overnight.

**Where it is useful:**
- As the "everyone builds this" foil. The reel's recipe (clean table, logistic regression, random forest, XGBoost, Streamlit form) is the default heart hackathon project. Our one-line contrast: "A form that guesses from a clinic visit, versus your own heart, measured every night."
- The reel's one good idea: judge on recall, not accuracy, because missing a sick person is worse than a false alarm. We can borrow that for our alert (see steal list item 5).
- Do not train a model on it and show the result. It would look off-theme and invite the diagnosis question.

---

## 2. Open datasets that match wearable signals

Ranked by how useful they are this weekend (open and small first). "Open" means a download with no application. "Credentialed" means you must apply and wait, so skip it for this weekend. I did not register for anything.

| Dataset | What is in it | Size | Access | Use for Vitals this weekend |
|---|---|---|---|---|
| [BIDMC PPG and Respiration](https://physionet.org/content/bidmc/1.0.0/) (PhysioNet) | 53 recordings of 8 minutes each from ICU patients. PPG, respiration and ECG at 125 Hz, plus HR, respiratory rate and SpO2 at 1 Hz. Age and sex included. | about 28 MB for the `.mat` file | Open (check the license line on the page) | Smallest and fastest. Good fixture to test beat detection and IBI on a clean PPG with an ECG next to it, and to feed the waveform replay if Sensor Bio data fails. ICU patients, so not typical. |
| [PPG-DaLiA](https://archive.ics.uci.edu/dataset/495/ppg-dalia) (UCI, DOI 10.24432/C53890) | 15 people, wrist PPG (Empatica E4, 64 Hz) and chest ECG (700 Hz) during daily activities: driving, cycling, stairs, walking, lunch, working, table soccer. Also wrist accelerometer, EDA, temperature. | 2.7 GB zip. A MATLAB-format copy split by activity is on [Zenodo](https://zenodo.org/records/12793711) (385 MB, CC BY 4.0) | Open | Best realistic wrist-PPG set with ECG ground truth. Use it to check that our PPG to heart rate and RMSSD pipeline stays close to the ECG answer, including during movement. Gives us a real validation sentence for the pitch. |
| [Autonomic Aging](https://physionet.org/content/autonomic-aging-cardiovascular/1.0.0/) (PhysioNet) | Resting ECG and blood pressure from 1,121 healthy volunteers, ages 18 to 92 in age groups, with sex. | 5.9 GB (5.2 GB zip) | Open, ODbL license | Derive RR intervals and RMSSD by age and sex to get a sanity range for "what is normal HRV at your age". Caveat: short supine ECG, not overnight wrist PPG, so use as context only, not as exact percentiles. |
| [NHANES minute-level step counts](https://physionet.org/content/minute-level-step-count-nhanes/1.0.3/) (PhysioNet, v1.0.3 posted Dec 2, 2026) | Minute-level step counts and activity from the 2011 to 2014 US national survey, 14,693 participants. CDC also publishes [linked mortality files](https://www.cdc.gov/nchs/linked-data/mortality-files/index.html). | 3.0 GB | Open, CC0 | Real population distribution of daily steps by age and sex for a "your steps vs people like you" percentile. Matches our steps lever (7k threshold). Heavy for a weekend; do it only if time allows. |
| [WESAD](https://archive.ics.uci.edu/dataset/465/wesad+wearable+stress+and+affect+detection) (UCI, DOI 10.24432/C57K5T) | 15 people, wrist E4 (BVP 64 Hz, EDA, temp, accel) and chest sensors, labeled baseline, stress, amusement, meditation. | 2.5 GB zip (hosted by University of Siegen, linked from [the authors' page](https://kristofvl.github.io/usi/data_wesad.html)) | Open | Labeled states let us test whether HRV and HR move the way we expect under stress. Good for the "why your HRV dropped" story. Lab study, small. |
| [PPG-BP](https://figshare.com/articles/dataset/PPG-BP_Database_zip/5459299) (Figshare, [paper](https://www.nature.com/articles/sdata201820)) | 219 subjects, 657 recordings of 2.1 seconds of fingertip PPG, with cuff blood pressure, heart rate and listed conditions. | small (spreadsheet plus short signals) | Open | Waveform shape versus blood pressure and disease labels. Too short for HRV. Useful only for a pulse-shape illustration. We have no BP, so low priority. |
| [PulseDB](https://github.com/pulselabteam/PulseDB) (MIMIC-III and VitalDB based) | 5,245,454 ten-second segments of ECG, fingertip PPG and arterial BP from 5,361 ICU subjects, 125 Hz, with age and sex. | very large | Check the repo README for how to get it and the terms | Benchmark for waveform models. Too big and ICU-based for this weekend. Mention as future work. |
| [Capture-24](https://ora.ox.ac.uk/objects/uuid:99d7c092-d865-4a19-b096-cc16440cd001) (Oxford) | Wrist accelerometer (100 Hz) from 151 people, about 3,883 hours, with 2,562 hours labeled by activity and sleep diaries. | not checked | Open, CC BY 4.0 | Sleep and activity from a wrist. No heart data. Only for checking step or sleep logic. Low priority. |
| [DREAMT](https://physionet.org/content/dreamt/2.2.0/) (PhysioNet) | 100 sleep clinic patients wearing an Empatica E4 during overnight polysomnography: BVP, accel, EDA, temperature, HR, IBI, with 30-second sleep stage labels. | not checked | Restricted: needs a PhysioNet account and signed data use agreement | Closest to "overnight wrist PPG with a sleep truth", but it needs sign-up, so we skip it. |
| [LifeSnaps](https://zenodo.org/records/6826683) (Zenodo, [paper](https://www.nature.com/articles/s41597-022-01764-x)) | 71 people, more than 4 months of Fitbit Sense data (activity, sleep, HR, SpO2, temperature, stress) plus surveys. | 71 million Fitbit rows | Files are access-restricted on Zenodo | Would be ideal for baseline and lever checks, but it needs a request. Skip. |
| [MESA Sleep](https://sleepdata.org/datasets/mesa) (NSRR) with events from [BioLINCC](https://biolincc.nhlbi.nih.gov/studies/mesa/) | 2,237 adults with overnight polysomnography, 7 days of wrist actigraphy and a sleep questionnaire. 93 incident CVD events over 4.4 years in a published analysis ([JAHA](https://www.ahajournals.org/doi/10.1161/JAHA.122.025252)). | multi-GB | Credentialed: NSRR review can take up to 3 weeks | The gold-standard sleep plus cardiovascular outcome data. Cite it, do not wait for it. |
| [Sleep Heart Health Study](https://sleepdata.org/datasets/shhs) (NSRR) | 6,441 adults aged 40+ (1995 to 1998) with overnight polysomnography and adjudicated heart outcomes. 5,804 participants are in the shared data. | multi-GB | Credentialed (account plus data request) | Same: cite only. |
| [UK Biobank wrist accelerometer](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0169649) | 103,712 people wore a wrist accelerometer for 7 days (100 Hz), linked to health outcomes. Open analysis code in [biobankAccelerometerAnalysis](https://github.com/OxWearables/biobankAccelerometerAnalysis). | very large | Approved application needed | Cite for the movement and risk story. No access this weekend. |
| [MyHeart Counts](https://www.nature.com/articles/s41597-019-0016-7) (Stanford, via [Synapse](https://www.synapse.org/Synapse:syn11269541)) | Activity, sleep, heart rate, blood pressure and questionnaires, data on about 50,000 people from the 2015 enrollment. | not checked | Needs a Synapse account, certification and a use statement | Cite only. |
| [All of Us Fitbit data](https://www.researchallofus.org/data-tools/data-access/) (see [paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC9811842/)) | Fitbit heart rate, steps and sleep for more than 68,000 participants in release v9, linked to health records. | huge | Registered Tier: needs registration and training on the Researcher Workbench | Cite only. This is where a real "wearables to outcomes" study would happen after the hackathon. |

**Population norms we can use without downloading anything.** The Apple Heart and Movement Study posted [Heart Health Trends (Feb 11, 2026)](https://appleheartandmovementstudy.bwh.harvard.edu/heart-health-trends-2026/). For 207,609 people with 14 or more resting heart rate values (Jan 2021 to Feb 2025), average RHR for men starts at 65.5 bpm at age 18 to 19, peaks slightly at 30 to 49, and falls to 57.8 bpm at 80 to 89. Women run higher, from 66.8 bpm at 18 to 19, up to 68.9 and 68.3 at 30 to 49, then 61.6 at 80 to 89. Sleeping heart rate (57,582 people) for men averages 59.6 at 18 to 19, 56.6 at 20 to 29, and 55.4 at 80 to 89. The page also gives VO2 max by age, which we cannot measure. These are Apple Watch wearers, so treat them as a rough yardstick, not a clinical reference.

**Bottom line on data.** For a weekend: BIDMC for a quick pipeline test, PPG-DaLiA to validate wrist-PPG heart rate and RMSSD against ECG, and the Apple published table for age and sex context. Everything that links wearables to heart outcomes at scale (MESA, SHHS, UK Biobank, All of Us, MyHeart Counts) needs an application, so cite the published results (already in `heart-evidence.md`) instead.

---

## 3. Open-source repos to learn from or reuse

Stars and last push come from the GitHub API on Dec 4, 2026 (CT), except HeartPy and pyhrv, which I looked up through search.

**HRV and PPG processing**

| Repo | What it does | Stars | Last push | Note |
|---|---|---|---|---|
| [neuropsychology/NeuroKit](https://github.com/neuropsychology/NeuroKit) (NeuroKit2) | Python toolbox for ECG, PPG, EDA, respiration. PPG peak detection, HRV time, frequency and nonlinear metrics, signal quality. MIT. | 2,448 | Nov 29, 2026 | First choice. Active, one call gives RMSSD and friends from peaks. |
| [paulvangentcom/heartrate_analysis_python](https://github.com/paulvangentcom/heartrate_analysis_python) (HeartPy) | Heart rate and HRV from noisy PPG and ECG, built for wearable-style signals. `hp.process(data, fs)` returns bpm, RMSSD and more. | 1,156 | Dec 30, 2025 | Simple and good with noisy PPG. Less active. |
| [Aura-healthcare/hrv-analysis](https://github.com/Aura-healthcare/hrv-analysis) | Python package for HRV from RR intervals: outlier and ectopic cleaning, time and frequency features. | 467 | Nov 10, 2026 | Good for the cleaning step on Sensor Bio IBI data. |
| [PGomes92/pyhrv](https://github.com/PGomes92/pyhrv) | HRV toolbox with a wide metric set and report output. | 342 | Jun 17, 2026 | Reference for metric definitions. |
| [godamartonaron/GODA_pyPPG](https://github.com/godamartonaron/GODA_pyPPG) (pyPPG, [docs](https://pyppg.readthedocs.io/en/latest/)) | Finds fiducial points on a PPG pulse and computes 74 pulse-wave biomarkers. Built for finger PPG. | 79 | Apr 28, 2025 | Pulse shape features for a waveform panel. Our wrist PPG is 50 Hz and green, so expect noisy results. |
| [peterhcharlton/ppg-beats](https://github.com/peterhcharlton/ppg-beats) | MATLAB library that benchmarks PPG beat detectors. | 89 | Apr 14, 2025 | Reading list, not for the app. |
| [MIT-LCP/wfdb-python](https://github.com/MIT-LCP/wfdb-python) | Reads PhysioNet waveform files (needed for BIDMC). | 864 | Dec 4, 2026 | Use to load BIDMC. |
| [im-ethz/flirt](https://github.com/im-ethz/flirt) | Feature extraction for wearable data, built around WESAD-style signals. | 83 | Mar 28, 2024 | Idea source, stale. |
| [OxWearables/biobankAccelerometerAnalysis](https://github.com/OxWearables/biobankAccelerometerAnalysis) and [OxWearables/capture24](https://github.com/OxWearables/capture24) | Code behind UK Biobank movement and sleep measures, and the Capture-24 benchmark. | 255 and 61 | Nov 10, 2025 and Nov 19, 2024 | For sleep and activity logic only. |
| [dpwindred/sleepreg](https://github.com/dpwindred/sleepreg) | Sleep Regularity Index from accelerometer or sleep/wake data. | 21 | Apr 3, 2024 | Matches our sleep regularity lever. Small code, easy to port. |

**Open-source heart risk calculators** (these use blood pressure, cholesterol and similar clinical inputs, which we do not have, so they are for context and a "take this to your doctor" handoff, not for our score)

| Repo | What it does | Stars | Last push |
|---|---|---|---|
| [martingmayer/preventr](https://github.com/martingmayer/preventr) | R package for the AHA PREVENT equations (10 and 30 year total CVD, ASCVD, heart failure, CHD, stroke). | 49 | Oct 31, 2026 |
| [lhegstrom/PyPREVENT](https://github.com/lhegstrom/PyPREVENT) | Rust and Python PREVENT calculator, single and batch. MIT. | 3 | Nov 29, 2026 |
| [m-aljasem/PyCVDRisk](https://github.com/m-aljasem/PyCVDRisk) | Python package with PREVENT and QRISK3, says it was checked against the AHA calculator and preventr. MIT. Brand new. | 0 | Dec 3, 2026 |
| [YanLiUK/QRISK3](https://github.com/YanLiUK/QRISK3) | R package for QRISK3. | 7 | Jul 20, 2023 |
| [sisuhealthgroup/qrisk3](https://github.com/sisuhealthgroup/qrisk3) | JavaScript QRISK3 port (LGPL-3.0). | 8 | Jan 5, 2023 |

**Dashboards and app starters**

| Repo | What it does | Stars | Last push |
|---|---|---|---|
| [the-momentum/open-wearables](https://github.com/the-momentum/open-wearables) | MIT, self-hosted platform that normalizes Garmin, Oura, Whoop and Apple Health data into one schema and one REST API (PostgreSQL, Redis, Celery, SvelteKit portal). See [openwearables.io](https://openwearables.io/). | 2,852 | Dec 4, 2026 |
| [tcgoetz/GarminDB](https://github.com/tcgoetz/GarminDB) | Pulls Garmin data into SQLite and builds summaries and plots. GPL-2.0. | 3,370 | Dec 4, 2026 |
| [ResearchKit/ResearchKit](https://github.com/ResearchKit/ResearchKit) | Apple's open framework for health studies on iOS (consent, surveys, tasks). | 5,761 | Sep 23, 2026 |
| [nixfred/apple-health-dashboard](https://github.com/nixfred/apple-health-dashboard) | Self-hosted Apple Health dashboard with 13+ charts and a recovery score. | 18 | Sep 26, 2026 |
| [PulsHealth/pulshealth](https://github.com/PulsHealth/pulshealth) | Apple Health into your own database, with dashboards and AI hooks. | 33 | Dec 5, 2026 |

I did not find a well-known open-source WHOOP or Oura clone. Searches for "whoop clone" and "oura dashboard" returned nothing worth listing, so I am not inventing one. WHOOP and Oura publish how their scores work in white papers (section 4).

---

## 4. Products, research and hackathon winners

**Big studies on wearable heart signals**
- **Apple Heart Study** ([NEJM](https://www.nejm.org/doi/full/10.1056/NEJMoa1901183)): 419,297 participants, 2,161 got an irregular pulse notification. Of 450 who returned an ECG patch, 34% had atrial fibrillation. When a notification happened during patch wear, 84% were confirmed (72 of 86). Proof that wrist PPG at huge scale can flag a heart problem. Needs AFib-type features we do not have.
- **Fitbit Heart Study** ([Circulation](https://www.ahajournals.org/doi/10.1161/CIRCULATIONAHA.122.060291)): large-scale AFib detection from Fitbit PPG. See the paper for numbers.
- **Apple Heart and Movement Study** ([npj Digital Medicine](https://www.nature.com/articles/s41746-024-01187-5)): ongoing; its 2026 posts give RHR and sleep HR norms (section 2) and a medRxiv preprint on sleep consistency linked to more activity, lower resting heart rate and higher HRV ([preprint](https://www.medrxiv.org/content/10.64898/2026.06.09.26355325v1)). That preprint backs our sleep regularity lever. I only read its search summary, so read the abstract before quoting it.
- **Google** ([hypertension blog, Nov 5, 2026](https://research.google/blog/detecting-signs-of-hypertension-using-wearable-sensors/)): AI-PPG-ACC-HTN uses 15-second PPG plus accelerometer waveforms from a consumer smartwatch, trained on 492,347 hours from 2,109 people, and averaged over days. In a 196-person study against 24-hour ambulatory BP it reached 65.8% sensitivity and 90.0% specificity in initial screening. Google stresses it is exploratory and not a diagnosis. Lesson: they average over days to wash out noise, which is the same logic as our 48-hour experiment. Also [loss of pulse detection on Pixel Watch 3](https://research.google/blog/loss-of-pulse-detection-on-the-google-pixel-watch-3/).
- **Samsung** ([vascular load and preventive care](https://news.samsung.com/global/how-galaxy-watchs-innovative-sensor-breaks-new-ground-in-preventative-care)): uses PPG shape during sleep to estimate vascular load as a wellness metric, not a diagnosis. Its [sleep apnea feature](https://news.samsung.com/global/samsungs-sleep-apnea-feature-on-galaxy-watch-first-of-its-kind-cleared-by-us-fda) was FDA-authorized (De Novo).

**Consumer scores built on the same signals**
- **Oura Cardiovascular Age** ([white paper](https://ouraring.com/blog/wp-content/uploads/2024/05/FINAL_Oura_Cardiovascular_Age_White_Paper.pdf), [blog](https://ouraring.com/blog/cardiovascular-age/)): reads the pulse wave shape for arterial stiffness and turns it into an age-like number. An independent 2026 study ([PLOS Digital Health](https://journals.plos.org/digitalhealth/article?id=10.1371%2Fjournal.pdig.0001329)) of 160 healthy adults got a mean absolute error of about 7.25 years against chronological age (not against a clinical stiffness measure).
- **WHOOP Healthspan** ([white paper](https://assets.ctfassets.net/rbzqg6pelgqa/3ONehqJslbqxI7CQlwGjfT/36429d6f66940e1fd866a772ed5bfc93/WHOOP_2025_White_Paper_Healthspan__6_.pdf), [explainer](https://www.whoop.com/us/en/thelocker/how-healthspan-on-whoop-helps-you-optimize-longevity/)): uses six months of data over nine metrics (including sleep consistency, steps, RHR, VO2 max). It turns each metric's published mortality hazard ratio into "age impact" and sums them. Pace of Aging projects the last 30 days forward. This is the closest cousin to our evidence-weighted levers. It is about all-cause mortality and "age", not specifically the heart, and it does not run a short experiment with you.

**AI-ECG and clinical AI (shows where the money is, not where we compete)**
- [Anumana](https://anumana.ai/anumana-receives-u-s-fda-510k-clearance-for-ecg-ai-algorithm-to-detect-low-ejection-fraction/): FDA 510(k) for a 12-lead ECG-AI that screens for low ejection fraction (LVEF 40% or lower). [Eko](https://www.ekohealth.com/blogs/newsroom/fda-clears-low-ejection-fraction-ai) has an FDA-cleared digital stethoscope version. [Mayo](https://newsnetwork.mayoclinic.org/discussion/mayo-researchers-use-ai-to-detect-weak-heart-pump-via-patients-apple-watch-ecgs/) showed Apple Watch single-lead ECG can find a weak pump (research, not a product).
- All need ECG or other clinical inputs. Sensor Bio has PPG only, so we cannot and should not claim any of this.

**Heart and wearable hackathon winners (what the bar looks like)**
- [**Immortal**](https://devpost.com/software/immortal-nzbtml): winner at the Anthropic x Maryland Hackathon (Apr 2026). Syncs Apple HealthKit HRV, sleep, RHR and steps, learns 7, 30 and 90 day baselines, flags anomalies with z-scores, runs **self-experiments** with pre/post effect sizes, and has an LLM coach, with every threshold cited in an `EVIDENCE.md`. **This is the closest thing to Vitals that I found, and it overlaps with our experiment view, evidence file and coach.** Judges who saw it will notice. What it does not have (per its page): a heart-specific score ranked by published CVD effect sizes, raw PPG waveform, an org-wide room view, or platform alerting. Their own lesson: "Population norms are nearly useless, individual baselines are everything", which we should respect by weighting personal baseline change heavily.
- [**Kairos**](https://devpost.com/software/kairos-xyv1ho): winner of the "Heart Health At Warp Speed" prize at VenusHacks 2026. Pregnancy to long-term heart health app with mock HealthKit data, a chatbot and camera BP. Won on a clear human problem and self-advocacy features, not on real data.
- [**InsuLink**](https://devpost.com/software/insulink): first place (standard division) at natHacks 2025. Wearable armband with ECG, EMG and cameras for diabetic patients' heart health. Won on live hardware streaming and a clear patient.
- Pattern: winners pair a **specific person with a specific problem** and a **live demo**. Evidence-citing and closed-loop (Immortal) also scored.

### The gap Vitals fills

1. Consumer devices give one score and stop. Vitals ranks **your** levers for **heart risk** using published effect sizes, then tests the top one with you over 48 hours and shows what moved.
2. It runs on real overnight data from the band on the presenter's wrist, with the raw PPG waveform on screen, not mock HealthKit data.
3. It uses the platform end to end: org API (room board), raw PPG export, Signal Studio alerts, plus our own push for unlimited alerts.
4. It is honest: a wellness index with citations, no diagnosis. The big labs also average over days and call their work exploratory, so this is consistent with the field.

**Risk to prepare for.** If a judge asks "how is this different from Immortal or WHOOP Healthspan?", the answer is: they score age or readiness in general, we rank heart levers by published CVD effect sizes and prove one with a live 48-hour experiment on a real wearer, with a room-wide view and live alert. Keep that sentence ready. I could not verify what those products do beyond their own pages.

---

## 5. What we should steal for Vitals this weekend (7 items)

| # | Steal | From | Effort | Strengthens |
|---|---|---|---|---|
| 1 | **Age and sex context line.** Show "your resting HR vs average for your age and sex" using the published Apple Heart and Movement tables (hardcode a small lookup, label it "Apple Watch users, n=207,609"). | [Apple Heart and Movement 2026](https://appleheartandmovementstudy.bwh.harvard.edu/heart-health-trends-2026/) | 1 hour | Innovative (makes the number mean something to a user) |
| 2 | **Pre/post effect size on the experiment screen.** Compare experiment days to the 7 and 30 day baseline, show the change in plain units and a simple effect size, and say how many nights it is based on. | Immortal's self-experiment engine | 2 hours | Inventive and Health outcome (shows the loop actually worked) |
| 3 | **One public-data validation slide.** Run our PPG to HR and RMSSD code on BIDMC and PPG-DaLiA and report the error against ECG. Only quote numbers after we run it. Use NeuroKit2 or HeartPy as a cross-check. | [BIDMC](https://physionet.org/content/bidmc/1.0.0/), [PPG-DaLiA](https://archive.ics.uci.edu/dataset/495/ppg-dalia), [NeuroKit2](https://github.com/neuropsychology/NeuroKit) | 3 hours | Health outcome (trust) and Inventive |
| 4 | **Pulse shape panel on the waveform replay.** Mark the pulse peak and notch on the real PPG and show a few shape numbers (pulse width, upstroke). Caption it "exploratory, shape only, not blood pressure", citing Google's pulse width and d/a ratio work. Expect noise at 50 Hz wrist green, so fall back to the plain waveform if it looks bad. | [Google hypertension research](https://research.google/blog/detecting-signs-of-hypertension-using-wearable-sensors/), [pyPPG](https://pyppg.readthedocs.io/en/latest/) | 3 to 4 hours | Inventive (waveform becomes insight, not decoration) |
| 5 | **Recall-first alert framing.** Tune and describe the alert like the reel says: missing a strained night is worse than a false alarm. Replay the alert rule on the room's data and report how often it fires, and say we picked sensitivity on purpose. | The reel (recall over accuracy), our Signal Studio rule | 1 hour | Health outcome |
| 6 | **"Take this to your doctor" handoff.** At the end of the coach flow, link to the AHA PREVENT calculator or a plain note that says clinical calculators need blood pressure and cholesterol, which we do not measure. Shows we know our limits and where we sit in the care path. | [PREVENT implementations](https://github.com/martingmayer/preventr), clinical calculators | 30 minutes | Health outcome (responsible path to care) |
| 7 | **Stretch: steps percentile from NHANES.** Compute steps per day by age and sex from the 2011 to 2014 minute-level data and rank the user. Only if everything else is done, since it is a 3 GB download. | [NHANES steps](https://physionet.org/content/minute-level-step-count-nhanes/1.0.3/) | 4 to 6 hours | Innovative |

**Do not do:** train anything on the Kaggle UCI file (section 1), wait on credentialed data (MESA, SHHS, UK Biobank, All of Us, MyHeart Counts, DREAMT, LifeSnaps), or claim blood pressure, AFib or diagnosis from PPG.

---

## Link check

Checked Dec 4, 2026 (CT) with an HTTP request. 57 of 70 links answered 200 (the Kaggle page was among them). The rest did not fail because the page is gone; each one is a site that blocks scripts or was erroring, and every one of them appeared in live search results today, so I kept them:

- Return 403 to scripts (publisher or CDN bot blocks), pages exist: figshare PPG-BP, Mayo news, AHA Journals (Fitbit Heart Study, JAHA MESA), CDC mortality files, Eko, NEJM, WHOOP explainer, Zenodo (PPG-DaLiA MATLAB copy and LifeSnaps).
- `sleepdata.org` (MESA, SHHS): the server returned errors or refused connections from my tools at check time. The search index showed the MESA and SHHS page text today, so the pages exist, but open them in a browser to confirm.
- Dropped: the Hugging Face dataset page (401).
- The Kaggle page itself loads for scripts, but Kaggle rate-limited my page fetch, so the dataset description above comes from search results of the page and from UCI.
