# Strategy notes for our team

This is a take on the kickoff materials, not a rule. Judging language is quoted from the deck. Idea scores are judgment, and they are labeled as such.

## What the judges appear to reward

There is no numeric rubric. Slide 7 asks three questions, shown equally, and says winners are "chosen by majority vote of the judges" after a "3 min pitch + 2 min Q&A."

The three questions are: "Is it something new?" (Inventive), "Does it solve a real user problem?" (Innovative), and "Could it improve or save lives?" (Health outcome).

Slide 3 adds a tone that will likely shape that vote: "Make biometric data fun, useful, and shareable," including a new use of the SDK, data that is fun to collect or show off, something that could help people’s health, and "a demo worth filming and posting." Slide 10’s hashtag is `#HackTheWaveform`. Official idea prompts on slide 4 are a mix of playful (heartbeat as music, breathing game, HR playlist) and health-adjacent (sleep during finals, recovery coach or fatigue alert, study planner when tired).

So a winning pitch probably has to do four things in three minutes: look new rather than like a reskin of the Sensor Bio dashboard, show a problem a person actually has, tell a credible health-outcome story, and be visually obvious on stage or on camera.

Two implications from the sources:

1. Do not rebuild what the platform already is. The overview video already shows org-wide Remote Monitoring, a near-real-time Live Dashboard (heart rate, HRV, respiratory rate, battery), adherence, and Signal Studio, which is a threshold-alert builder, not a waveform lab. A project that is "if recovery is low, send a notification" is close to a built-in feature.
2. "You can use everyone’s data" (slide 5) is a real opening if the org dashboard actually includes other hackathon wearers. A cohort view (sleep, strain, or adherence over this weekend) can be more demoable than a single-band chart. Confirm access and what is identifiable (the video’s table includes emails) before depending on this. No firmware access.

The health-outcome question uses strong language ("improve or save lives"). That is a chance and a trap. The device and platform are biometric/wellness infrastructure. These kickoff materials do not authorize diagnostic or treatment claims. Keep the story in prevention, awareness, recovery, and behavior, not disease detection.

## How the existing idea candidates score

Scores below are a qualitative read against the three official questions plus demo-ability and "new use of the SDK." They are not official weights.

### Live ease-vs-strain app (spot check plus posture or guitar warmup)

- Inventive: medium. Live biofeedback is not brand new, but a clear ease-versus-strain ritual (spot check, warmup, posture) can still feel new if the interaction is distinctive.
- Innovative: strong. You can show a real, felt problem in the room.
- Health outcome: medium. Overload, recovery, and "know when to back off" can be a genuine health story. It does not naturally reach "save lives" without over-claiming.
- Demo: strong. This is built for a 3-minute live pitch.
- Watch-out: stay on the useful side of Signal Studio. The value should be the live experience and the framing, not a threshold email.

### Raw-PPG waveform workbench

- Inventive: medium-low as a standalone product. The platform already exports raw data for "custom analysis" and says that data "requir[es] specialized tools for analysis" (video at 2:38 to 2:50). A workbench is closer to that missing tool than to a user-facing hack.
- Innovative: weak for a general user; stronger only if aimed at researchers, and even then the "real user problem" has to be very sharp.
- Health outcome: indirect unless the workbench clearly enables a health workflow.
- Demo: the waveform can look great and fits the event name, but a 3-minute "here is a plot" pitch is easy for judges to shrug at.
- Watch-out: do not lead with this. Using raw or live signal under the hood of a product is different, and can make a live demo more distinctive.

### Sports readiness

- Inventive: low. This category is crowded and will look familiar.
- Innovative: real for athletes.
- Health outcome: medium if framed as readiness and not overtraining diagnosis.
- Demo: weaker unless there is a live effort, or a team board. Recovery and readiness also tend to need more than a night or two of data, which the deck and this video do not promise will be complete for every wearer by Sunday.
- If "everyone’s data" is real, a team or room readiness board for this weekend is more interesting than a single-user Whoop clone. Official prompts already include a recovery coach and a running playlist.

### 10 PM sleep onset

- Inventive: low to medium.
- Innovative: real problem.
- Health outcome: stronger than most candidates, because sleep is clearly health-related. Still do not claim clinical treatment.
- Demo: hard to act out live on Sunday evening, unless you show this weekend’s actual sleep (ideally cohort-level) or a crisp plan/intervention UI.
- Closest official prompt: "How does sleep change during finals?" A "how does sleep change during a hackathon" cut could be timely if the data is there.

### Flow-state detector

- Inventive: high.
- Innovative: fuzzy. "Flow" is easy to hand-wave.
- Health outcome: weak, and it sits close to diagnostic language.
- Demo: medium.
- Watch-out: fun, but it is the easiest of these to lose the "real user problem" and "improve or save lives" votes.

## Recommended direction

Lead with a live ease-versus-strain recovery coach, not a raw-PPG workbench and not a generic sports-readiness clone.

Build something a judge can feel in three minutes: a spot check or short warmup (guitar, posture, or a brief physical effort) that makes strain versus ease visible, then a simple coaching loop for when to push and when to recover. That hits "new use of the SDK," a real user problem, a filmable demo, and a health story that stays on the wellness side of the line. If you confirm org-wide access tonight, add a small "room" or team view of sleep, strain, or wear-time over the weekend so "everyone’s data" shows up in the pitch. Use raw or live waveform under the hood if it makes the live demo more trustworthy, but do not make the workbench the product. Avoid diagnostic claims, even though one judging question is "could it improve or save lives?"
