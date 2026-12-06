# Vitals: the 3-minute pitch

Rewritten Dec 5, 2026 for the three-screen app. The earlier outline ("Silent Strain", with a coach and a waveform) no longer matches what ships.

Format: 3 minute pitch, 2 minute Q&A, majority vote. Judged on Inventive ("Is it something new?"), Innovative ("Does it solve a real user problem?"), Health outcome ("Could it improve or save lives?").

The script is about 420 words. At a normal speaking pace that leaves around 10 to 15 seconds for taps and pauses, so it is tight. If you run long, cut the forecast line in section 3 first. Say it out loud with a timer before Sunday.

## The one sentence

Vitals reads your Sensor Bio band, shows the one thing straining your heart most, and gives you a plan to bring it down. Your own nights show whether it is working.

## Script

Lines in brackets are what to do on the phone, not words to say.

### 1. Hook (0:00 to 0:25)

On Tuesday my recovery was 70. Two days later it was 28. My HRV had halved, 50 down to 25. My resting heart rate went from 61 to 71.

I had the number. I had no idea what to do about it.

### 2. Problem (0:25 to 0:45)

That's the problem with every wearable. You get a score. You don't get the one thing to change.

And it matters, because heart disease is the number one cause of death and it builds for years without a symptom.

### 3. Number (0:45 to 1:25)

[Open vitals.run. Tap "See your heart score".]

So I built Vitals on the Sensor Bio band. One number, Heart Strain 72. One thing to change first, my overnight HRV. One action, lights out by 10.

[Flip "At my normal" under Overnight HRV. The page returns to the number and it counts down.]

And it tells me what that's worth. If my HRV gets back to my normal, 72 becomes 32.

[Tap the number.]

And this is how it got there. Each signal is compared with my own normal, not an average person's. My HRV was 25 against a normal of 45. How much each signal counts comes from a published study.

[Tap "See the beats".]

And these are my real heartbeats, from the band's raw recording. Almost flat on the bad night. Moving on a normal one.

### 4. Plan (1:25 to 2:05)

[Tap Plan.]

Then it gives me a plan, built from the number. HRV is worth up to 40 of my 72, so the habits aimed at HRV come first. Start any day.

[Point at the effect cards.]

**If I ticked items and two nights have synced since:** I started on [day on screen]. Here's what my heart did since. [Read the two numbers on the screen.] One person, a few nights. It's not proof. It's the first time an app showed me my own before and after.

**If I have not started, or it shows no change:** Here are my two hard nights against my normal. HRV down 18. That's the size of the hole. I haven't started the plan yet, so the app claims nothing. The result shows up here two nights after I tick the first box.

### 5. Others (2:05 to 2:30)

[Tap Others.]

And it isn't just me. These are 15 real bands from this weekend, read live from Sensor Bio. No names, ever. Some of you are on this list.

[Point at the top lever.]

This is the one change most of them should make first.

### 6. Close (2:30 to 2:55)

Every band in this room already measures what large studies tie to heart disease. Vitals turns that into one thing to do tonight, and then checks that it worked.

It's live at vitals.run. Heart disease is silent until it isn't.

## How it answers the three questions

| Question | The line that answers it | Where it shows |
| --- | --- | --- |
| Is it something new? | Weighted by published heart studies, against your own normal, then tested on you. | The sheet behind the number |
| Does it solve a real user problem? | "I had the number. I had no idea what to do about it." | Number screen: one lever, one action |
| Could it improve or save lives? | Every lever cites an outcome study, and there is a page to take to a doctor. | Citation chips, Plan screen |

## Q&A prep

- **Is this a diagnosis?** No. It's a wellness strain index. It doesn't detect or treat anything, and it tells you to see a clinician for symptoms. The scale is ours, not a validated risk score.
- **You only have a week of data.** Yes. That's why each person is scored against their own earlier nights, and the weights come from studies of thousands of people, not from our data.
- **Did you use the SDK or the raw data?** The API and the raw recording, not the live SDK. *[Tap the number, then "See the beats".]* Daily summaries come from the read API for every paired band, read-only. For my own band I also read the raw recording: 110,284 heartbeats with the gap between each, and the pulse waveform. The live SDK is for native phone apps and this is a web app, so that stream is the next source to plug in.
- **Why not AFib or blood pressure from the waveform?** The band has no ECG and no cuff, and we would not claim what we can't measure. The waveform is there to show the heartbeats under the HRV number, nothing more. The score is built on the signals that have outcome studies.
- **Why is the beat view 18 and 43 when the HRV says 25 and 45?** The 25 and 45 are the platform's figures for the whole night. The beat view is 15 seconds of each night, worked out from the band's own beat gaps, and it is labeled that way.
- **How is the comparison private?** Each band is stored as a strain number under a salted hash. No user id, name or email. Nothing shows until five bands have a score.
- **Only 15 of 50 bands?** A band needs four synced nights before it can be scored against its own normal. The rest show up as they sync.
- **Is 72 to 32 a prediction?** No. It's arithmetic. It's what the number would be if that one signal sat at my normal. Whether lights out by 10 gets me there is what my own nights on the plan will show.
- **Is the coach AI?** Yes. *[Tap "Ask the coach", then "Why did I get this number?"]* A small Claude model writes the answer, but it only gets my one night of numbers and the cited studies, with no name or account. Medical questions never reach it. They go straight to "contact a clinician". If the model is down, the app falls back to answers it works out itself.
- **What if the plan changes nothing?** Then it says so. The screen labels the effect small, medium or large and says a few nights on one person is not proof.
- **What's next?** Live streaming from the SDK, alerts to someone you choose, and a longer baseline than one week.

## Before you say it

These are Adam's to confirm. None of them is checked by the app.

- "I had no idea what to do about it" is your own experience. Change it if the Sensor Bio app did give you advice.
- "Some of you are on this list" is only true if judges or the audience wear paired bands. Drop it otherwise.
- "Number one cause of death" is sourced as of Dec 5: the WHO cardiovascular diseases fact sheet says CVDs are the leading cause of death globally, an estimated 19.8 million deaths in 2022, about 32% of all deaths. The /why page links to it. Say "cardiovascular disease" or "heart disease and stroke" if you quote the number, because 19.8 million covers both.
- The Plan screen (spec 004, Dec 5) has no fixed dates. It shows an effect only after you tick an item and two nights sync after that day. Tick only what you really did. Open the Plan screen Sunday morning and pick the matching version of section 4.
- "72 becomes 32" is the demo week. The card now shows "would be 32" on the switch row, and the full "72 becomes 32" line appears under the ring once the switch is on.
- The "At my normal" switch is new on December 5 (spec 002). Flipping it shows the same arithmetic as the sentence, on the big number. Tapping the number to open the sheet turns every switch off, so flip first, then tap. If the switch has not been tried on your phone on the live site, skip the flip and just say the line.
- The "See the beats" line is new on December 5 and swaps in for "This one is 8 studies and about 22,000 people", which moved to Q&A. Say it only if the beat view has been opened on your phone on the live site. It is a draft in your voice, so change the words if they are not yours.
- The coach is not in the 3 minutes. It is a Q&A move. It is a real model now (Claude Haiku 5.5), so it can say something wrong. Tap one of the preset questions, which were tested, and do not type a new one live.
- The coach needs Wi-Fi for model answers. Offline it gives the scripted answer and labels it that way.
- The live count on the Others screen may not be 15 on Sunday. Read the number off the screen.

## Backup if the Wi-Fi dies

The app is installed on the phone and opens offline from the Home Screen. It shows the last copy of each screen it saved. Open all three screens once on Wi-Fi before the pitch so the saved copies are fresh. If it drops, say "this is the saved copy" and carry on.
