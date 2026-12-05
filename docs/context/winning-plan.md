# Vitals: the winning plan

## The perfect version (3-minute demo story, the builder is the patient)
1. **Land on vitals.run, tap "See your heart score."** A token link opens your score in one tap: "Heart Strain 72, worse than 80% of the room." The top of the screen is your 3 ranked levers, not a chart. Every lever has a citation chip (study, effect size).
2. **AI heart coach prescribes a 48-hour protocol** from your top levers: e.g. lights out by 10 PM, same wake time, 7,000 easy steps, no hard training, no late alcohol or caffeine after 2 PM, wear the band overnight. Four checkboxes a day. First-principles, cited, never diagnoses. The coach is shown for about 10 seconds in the pitch.
3. **Experiment view is the hero:** Friday baseline vs Saturday and Sunday mornings, Heart Score plus resting HR, HRV (RMSSD) and sleep, with adherence shown beside it. "I did what it said, here's what my heart did."
4. **Live moment:** raw PPG waveform replay from the builder's own export, and a Signal Studio alert buzzing the builder's phone during the pitch.
5. **Room board:** all wearers anonymized, percentile spread, and the #1 lever across the room.
6. **Polish:** installable PWA, fast, one clean typeface, falls back to synthetic fixtures if Wi-Fi dies.

## Judging checklist (kickoff slide 7, unweighted, majority vote; 3 min pitch + 2 min Q&A)
| Criterion | Why Vitals checks it |
| --- | --- |
| Inventive: "Is it something new?" | WHOOP and Oura stop at a score. Nobody ranks *your* levers by published heart risk effect sizes, proves them with a 48-hour self-experiment, and closes the loop with platform alerting. |
| Innovative: "Does it solve a real user problem?" | People drown in metrics but don't know the one change that matters. Vitals answers "what should I do tonight," and the room board shows it generalizes. |
| Health outcome: "Could it improve or save lives?" | Heart disease is the #1 killer. Each lever is tied to outcome studies (see heart-evidence.md): RHR about 15% higher risk per +10 bpm, lowest HRV quartile HR 1.56, irregular sleep HR 1.26, 7k steps HR 0.75. It nudges years before symptoms. |

## Slide 3 asks
- **New use of the SDK/API:** whole-org API pull, raw PPG export for the waveform, Signal Studio as a live alert.
- **Data fun to show off:** a real recovery crash, the waveform, the room leaderboard.
- **Health help:** levers, protocol, citations.
- **A demo worth filming:** phone buzz on stage, before/after on a real body.

## Risks and counters
- Looks like "dashboard plus chatbot": lead with levers and the experiment, coach for 10 seconds.
- Experiment shows no change: frame honestly ("one weekend; here's the 14-day trend").
- Flashier hardware team: the live alert plus real body data.
- "Is this a diagnosis?": no. It's an evidence-weighted wellness index, not a medical device or diagnosis.

## Live alert (already configured on the platform)
A Signal Studio rule "Vitals strain streak (demo)" targets a one-person group only. Logic ANY: resting HR above baseline by 15%, nocturnal HRV below baseline by 30%, sleep under 6.5 h, held 1 hour. Push + SMS to the monitored user's registered phone (Signal Studio can't text arbitrary numbers). Daily, lifetime cap 2 per user, quiet hours 22:00 to 07:00. Plan: pause Saturday night, re-activate Sunday around 5 PM CT so it fires near the 6 PM demo; keep a screenshot as backup. The app should show a "Signal Studio" panel explaining the rule and its status (read-only in the app).
