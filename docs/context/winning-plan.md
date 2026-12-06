# Vitals: the winning plan

## The demo story (rewritten Dec 5 for the three-screen app)

The script is in [slides-outline.md](slides-outline.md). The builder is the patient.

1. **Land on vitals.run, tap "See your heart score."** One number, Heart Strain 72. One thing to change first. One action for tonight.
2. **Tap the number.** A sheet shows how it was made: each signal, your own normal, how much it counts, and the study behind that weight.
3. **Proof.** The 48-hour experiment: four checkboxes a day, then the effect on your own nights. "I did what it said, here's what my heart did."
4. **Others.** Real anonymous bands from the org, read live, with the one change most of them should make first.
5. **Polish.** Installable, fast, opens offline from the last saved copy.

Added on the evening of Dec 5: a what-if forecast on each lever ("72 to 32 if HRV returns to your normal", arithmetic, not a promise), and the coach back as a sheet opened from the Number screen. The what-if then became touchable (spec 002): an "At my normal" switch on each lever moves the big number, labelled "What if", and the ring now carries one word for the night (Strained, Raised or Steady). Later that evening the coach got a real model: Claude Haiku 5.5, given only one night's numbers and the cited studies. Medical questions never reach it, and any failure falls back to the scripted answers in `lib/coach.ts`.

Added late on Dec 5 (spec 001): "See the beats" on the HRV row of that sheet. Two 15 second stretches of the builder's real pulse recording, the hard night and a normal night, with the band's own beat times marked and the gap between beats in ms. It reads the raw export, which stays outside the repository.

Cut on Dec 5 at Adam's call: the coach as its own screen, and the waveform screen. The phone alert still works but is not in the 3-minute script.

## Judging checklist (kickoff slide 7, unweighted, majority vote; 3 min pitch + 2 min Q&A)
| Criterion | Why Vitals checks it |
| --- | --- |
| Inventive: "Is it something new?" | Each signal is weighted by a published heart outcome study and compared with your own normal, then the change is tested on you in 48 hours. The weak spot: it uses the read API and one band's raw recording, not the live SDK. |
| Innovative: "Does it solve a real user problem?" | People get a score and no next step. Vitals answers "what one thing do I change tonight", and the Others screen shows it works for more than one band. |
| Health outcome: "Could it improve or save lives?" | Each lever is tied to outcome studies (see heart-evidence.md): RHR about 15% higher risk per +10 bpm, lowest HRV quartile HR 1.56, irregular sleep HR 1.26, 7k steps HR 0.75. There is a page to take to a doctor. One weekend on one person is not proof, and the app says so. |

## Slide 3 asks
- **New use of the SDK/API:** whole-org read through the API, turned into an anonymous comparison, plus the raw beat-to-beat recording for one band. No live SDK stream.
- **Data fun to show off:** a real recovery crash, your own before and after, where you sit among the other bands.
- **Health help:** one lever, one action, citations, the doctor page.
- **A demo worth filming:** before and after on a real body, and real bands from the audience on screen.

## Risks and counters
- Looks like "dashboard plus chatbot": lead with the one lever and the experiment. There is no chatbot now.
- Experiment shows no change: frame honestly ("one weekend; here's the 14-day trend").
- Flashier hardware team: the live alert plus real body data.
- "Is this a diagnosis?": no. It's an evidence-weighted wellness index, not a medical device or diagnosis.

## Live alert (already configured on the platform)
A Signal Studio rule "Vitals strain streak (demo)" targets a one-person group only. Logic ANY: resting HR above baseline by 15%, nocturnal HRV below baseline by 30%, sleep under 6.5 h, held 1 hour. Push + SMS to the monitored user's registered phone (Signal Studio can't text arbitrary numbers). Daily, lifetime cap 2 per user, quiet hours 22:00 to 07:00. Plan: pause Saturday night, re-activate Sunday around 5 PM CT so it fires near the 6 PM demo; keep a screenshot as backup. The app should show a "Signal Studio" panel explaining the rule and its status (read-only in the app).
