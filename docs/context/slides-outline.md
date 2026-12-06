# Vitals: the 3-minute pitch

Wording updated Dec 6, 2026 (afternoon): the number is now Heart Recovery, higher is better, so 72 is said as 28 and "72 becomes 32" as "28 becomes 68". Only names and numbers changed, the script is otherwise the morning version.

Rewritten Dec 6, 2026 for what is live: the study link under the top signal, the beats before the plan, the Data panel on Others, and the new landing headline. The Dec 5 version opened the plan before the beats and never said how the data was read.

Format: 3 minute pitch, 2 minute Q&A. Devpost scores Creativity 35, SDK and biometric data 25, Working demo 20, Polish 20, and ties go to Creativity. The kickoff deck asks Inventive, Innovative, Health outcome. So the study link and the real beats come first, and the data use is said out loud.

The script is about 400 words. At a normal speaking pace that leaves around 15 seconds for taps. If you run long, cut the Hillebrand line in section 3 first, then "That's arithmetic, not a promise." Say it out loud with a timer twice.

## The one sentence

Vitals reads your Sensor Bio band, shows how well your heart recovered overnight and the one thing holding it back most, and gives you a plan to bring the number up. Your own nights show whether it is working.

## Script

Lines in brackets are what to do on the phone, not words to say.

### 1. Hook (0:00 to 0:25)

On Tuesday my recovery was 70. Two days later it was 28. My HRV had halved, 50 down to 25. My resting heart rate went from 61 to 71.

I had the number. I had no idea what to do about it.

### 2. Problem (0:25 to 0:40)

That's every wearable. You get a score. You don't get the one thing to change, or where the score came from.

And heart disease is the world's number one killer. It builds for years without a symptom.

### 3. Number and beats (0:40 to 1:25)

[Open vitals.run. Tap "See the demo".]

So I built Vitals on the Sensor Bio band. One number, Heart Recovery 28 out of 100. Higher is better. One thing to change first, my overnight HRV.

[Point at "Why it counts: Hillebrand 2013".]

Every signal links to the study behind it. Nothing here is a black box.

[Point at the pulse behind the gauge. Tap the number, then "See the beats".]

And these are my real heartbeats that night, from the band's raw recording. Almost flat on the bad night. Moving on a normal one.

### 4. Plan (1:25 to 2:00)

[Tap Plan.]

Then it gives me a plan built from the number. HRV is holding back up to 40 points, so the HRV habits come first. If HRV gets back to my normal, 28 becomes 68. That's arithmetic, not a promise.

**If I have not started the plan:** Ticking a box never moves the score. Only my own nights do. I haven't started yet, so the app claims nothing. The result shows up two nights after my first tick.

**If I ticked items and two nights have synced since:** I started on [day on screen]. Here's what my heart did since. [Read the two numbers on the screen.] One person, a few nights. It's not proof.

### 5. Others and data (2:00 to 2:35)

[Tap Others.]

And it isn't just me. These are [read the number] real bands from this weekend, read live from Sensor Bio. No names, ever.

[Scroll to "Where the numbers come from".]

Here's exactly what we used. The read API for every band, and the raw pulse recording from mine, 110,000 heartbeats. Not the live SDK stream. That needs a phone app, and it's the next thing to plug in.

### 6. Close (2:35 to 2:55)

Every band in this room already measures what large studies tie to heart health. Vitals turns that into one thing to do tonight, and shows you whether it worked.

Heart disease takes years. Start tonight. It's live at vitals.run.

## How it answers the three questions

| Question | The line that answers it | Where it shows |
| --- | --- | --- |
| Is it something new? | Weighted by published heart studies, against your own normal, then tested on you. | The sheet behind the number |
| Does it solve a real user problem? | "I had the number. I had no idea what to do about it." | Number screen: one lever, one action |
| Could it improve or save lives? | Every lever cites an outcome study, and there is a page to take to a doctor. | Citation chips, Plan screen |

## Q&A prep

- **Is this a diagnosis?** No. It's a wellness index. It doesn't detect or treat anything, and it tells you to see a clinician for symptoms. The scale is ours, not a validated risk score.
- **You only have a week of data.** Yes. That's why each person is scored against their own earlier nights, and the weights come from studies of thousands of people, not from our data.
- **Did you use the SDK or the raw data?** The API and the raw recording, not the live SDK. *[Tap the number, then "See the beats".]* Daily summaries come from the read API for every paired band, read-only. For my own band I also read the raw recording: 110,284 heartbeats with the gap between each, and the pulse waveform. The live SDK is for native phone apps and this is a web app, so that stream is the next source to plug in.
- **Why not AFib or blood pressure from the waveform?** The band has no ECG and no cuff, and we would not claim what we can't measure. The waveform is there to show the heartbeats under the HRV number, nothing more. The score is built on the signals that have outcome studies.
- **Why is the beat view 18 and 43 when the HRV says 25 and 45?** The 25 and 45 are the platform's figures for the whole night. The beat view is 15 seconds of each night, worked out from the band's own beat gaps, and it is labeled that way.
- **How is the comparison private?** Each band is stored as one number under a salted hash. No user id, name or email. Nothing shows until five bands have a score.
- **Only 15 of 50 bands?** A band needs four synced nights before it can be scored against its own normal. The rest show up as they sync.
- **Why is your 28 the same as the band's own recovery score of 28?** Coincidence on that night. Heart Recovery is Vitals' own number, built from my signals against my own normal with study weights. It is not the band maker's recovery score.
- **Is 28 to 68 a prediction?** No. It's arithmetic. It's what the number would be if that one signal sat at my normal. Whether lights out by 10 gets me there is what my own nights on the plan will show.
- **Is the coach AI?** Yes. *[Tap "Ask the coach", then "Why did I get this number?"]* A small Claude model writes the answer, but it only gets my one night of numbers, my answers to the seven setup questions, and the cited studies, with no name or account. Medical questions never reach it. They go straight to "contact a clinician". If the model is down, the app falls back to answers it works out itself.
- **What if the plan changes nothing?** Then it says so. The screen labels the effect small, medium or large and says a few nights on one person is not proof.
- **What's next?** Live streaming from the SDK, alerts to someone you choose, and a longer baseline than one week.

## Before you say it

These are Adam's to confirm. None of them is checked by the app.

- "I had no idea what to do about it" is your own experience. Change it if the Sensor Bio app did give you advice.
- "Some of you are on this list" is only true if judges or the audience wear paired bands. Drop it otherwise.
- "Number one cause of death" is sourced as of Dec 5: the WHO cardiovascular diseases fact sheet says CVDs are the leading cause of death globally, an estimated 19.8 million deaths in 2022, about 32% of all deaths. The /why page links to it. Say "cardiovascular disease" or "heart disease and stroke" if you quote the number, because 19.8 million covers both.
- The Plan screen (spec 004, Dec 5) has no fixed dates. It shows an effect only after you tick an item and two nights sync after that day. Tick only what you really did. Open the Plan screen Sunday morning and pick the matching version of section 4.
- "28 becomes 68" is the demo week. The screens were flipped to Heart Recovery on Dec 6, so read the numbers off the screen and check the "At my normal" row on your phone before you say the line.
- The hook says "my recovery was 70, then 28". That is the band's own recovery score. Vitals' Heart Recovery is also 28 on that night, by coincidence. If that confuses the room, say "the band's recovery score" in the hook.
- The Plan screen now opens with seven setup questions (age, gender, five habits) if you have not answered them on that phone. Answer them before the pitch, or they will be the first thing on the Plan tab.
- The "At my normal" switch is new on December 5 (spec 002). Flipping it shows the same arithmetic as the sentence, on the big number. Tapping the number to open the sheet turns every switch off, so flip first, then tap. If the switch has not been tried on your phone on the live site, skip the flip and just say the line.
- The "See the beats" line is new on December 5 and swaps in for "This one is 8 studies and about 22,000 people", which moved to Q&A. Say it only if the beat view has been opened on your phone on the live site. It is a draft in your voice, so change the words if they are not yours.
- The coach is not in the 3 minutes. It is a Q&A move. It is a real model now (Claude Haiku 5.5), so it can say something wrong. Tap one of the preset questions, which were tested, and do not type a new one live.
- The coach needs Wi-Fi for model answers. Offline it gives the scripted answer and labels it that way.
- The live count on the Others screen may not be 15 on Sunday. Read the number off the screen.

## Backup if the Wi-Fi dies

The app is installed on the phone and opens offline from the Home Screen. It shows the last copy of each screen it saved. Open all three screens once on Wi-Fi before the pitch so the saved copies are fresh. If it drops, say "this is the saved copy" and carry on.
