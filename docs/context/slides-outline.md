# Silent Strain: pitch slide outline (3 min pitch + 2 min Q&A)

Judging: Inventive (is it new?), Innovative (real user problem?), Health outcome (could it improve or save lives?). Majority vote. Submit on Devpost by Sun Dec 6, 4:00 PM CT.

## 1. Hook (20 sec)
"Three days ago my recovery was 70. By Thursday it was 28. My HRV halved, 50 to 25 ms. My resting heart rate climbed 61 to 71. No app said a word."
Visual: Adam's real Dec 1 to 3 chart.

## 2. The problem (20 sec)
Heart disease is the number one cause of death, and it builds silently. Wearables give you a score nobody acts on.
Visual: one big stat plus a flat "recovery 28" screen with no action.

## 3. The insight (20 sec)
Every signal on the band is already tied to heart disease risk in large published studies. Nobody connects them for you.
Visual: science slide (from heart-evidence.md):
- Resting HR: about 15% higher CVD risk per +10 bpm (Aune 2017, 87 studies)
- Low HRV (RMSSD): 56% higher risk in the lowest quartile (Jarczok 2022, 38,008 people)
- Short sleep: 16% higher CVD risk (Itani 2017, 153 studies)
- Steps: 7,000 vs 2,000 a day, about 25% lower CVD risk (Ding 2025)

## 4. The product: Silent Strain (30 sec)
- Heart Score 0 to 100, scored against your own baseline, weighted by published evidence
- Your percentile in the room
- Your top 3 levers, ranked by impact, each with its citation
- AI coach that explains heart disease from first principles
Visual: phone screens (score ring, levers, coach).

## 5. Live demo (60 sec)
1. Open Adam's personal link: score, percentile, strain streak flagged Dec 1 to 3.
2. Levers: the one change that matters most, with the study.
3. Ask the coach one question live.
4. Room board: all participants' hearts across the weekend, anonymized.
5. Pulse waveform view: the raw signal behind it.

## 6. Why Sensor Bio (15 sec)
Only Sensor Bio opens the raw pulse waveform, the whole-group view, and alert routing to developers. WHOOP, Oura and Apple stop at scores.
Visual: gap table (from competitor-gap-analysis.md).

## 7. Where it goes (15 sec)
Native SDK live streaming, Signal Studio alerts to a partner or care team, employers, clinics, white-label partners, Apple Health.
Close: "Heart disease is silent until it isn't. Silent Strain makes it speak up."

## Q&A prep
- Is it a diagnosis? No. It's a wellness strain index weighted by published effect sizes. Thresholds are our design choices, and we tell people to see a clinician.
- Only 6 days of data? Yes. That's why we score against each person's own baseline, and the evidence weights come from studies of millions.
- Why not AFib or blood pressure? The band has no ECG and no cuff. We build on what's real and validated.
- Privacy? Anonymized room board, private per-person links, nothing personal in the public repo.
