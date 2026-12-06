# Judging criteria and rules

Compiled December 4, 2026 from the kickoff PDF (`Hack the Waveform Kickoff.pdf`) and checked against the platform overview video only where it helps with data access. The YouTube video Adam sent, [Sensor Bio - Platform Overview](https://www.youtube.com/watch?v=G_5n6vVRl5g), is not the live kickoff talk. It does not state judging criteria, prizes, or deadlines.

Times below are quoted as printed on the slides. The slides do not print a timezone. The event is in Austin, so these are almost certainly Central Time (America/Chicago).

## What organizers say to build

Slide 3, "What to build," title: "Make biometric data fun, useful, and shareable."

1. "Projects that use the Sensor Bio SDK in a new way"
2. "Data that’s fun to collect or show off"
3. "Something that could help people’s health"
4. "A demo worth filming and posting"

Slide 4 lists optional project-idea prompts (heartbeat into music, running playlist that follows heart rate, breathing-controlled game, sleep during finals, recovery coach or fatigue alert, study planner that adjusts when you’re tired). These are not named tracks, and the slide does not require you to pick one of them.

There are no named prize tracks or category awards in the deck. Only 1st, 2nd, and 3rd place.

## Exact judging criteria

From slide 7, "How you’ll be judged." Three criteria, shown equally, with no scores or weights:

- **Inventive:** "Is it something new?"
- **Innovative:** "Does it solve a real user problem?"
- **Health outcome:** "Could it improve or save lives?"

Decision rule, quoted from the same slide: "3 min pitch + 2 min Q&A. Winners chosen by majority vote of the judges."

Unclear: the deck never says how the three questions are combined (equal vote, discussion, or a hidden rubric). "Majority vote of the judges" is the only stated decision method. Judges are not named in this PDF or in the platform overview video.

## Demo format

From slides 7 and 9:

- 3 minute pitch
- 2 minute Q&A
- Then winners (slide 9, step 4: "3 min pitch + 2 min Q&A, then winners")

Slide 3 also asks for "A demo worth filming and posting." Slide 10’s hashtag is `#HackTheWaveform`.

## Weekend schedule and deadlines

From slides 2 and 9:

**Friday, Dec 4**
- 5:30 PM: Check-in
- 6:00 PM: Kickoff
- After: Pizza and start building

**Saturday, Dec 5**
- All day: Build
- 24/7: "House stays open"

**Sunday, Dec 6**
- **4:00 PM: Submissions due** (slide 2 and slide 9: "Submit your project by 4:00 PM")
- 5:30 PM: "Arrive by 5:30 PM to set up"
- 6:00 PM: "Demos start at 6:00 PM" / "Demos and judging"
- ~8:00 PM: "Winners announced"

Hard deadline to treat as binding, based on these slides: Sunday 4:00 PM for submission, then be on site by 5:30 PM for setup.

## Submission requirements

The deck only says "Submit your project by 4:00 PM." Submission is on Devpost. See "Devpost rubric and rules" below for where and what.

## Prizes

From slide 8:

- 1st place: $2,500 "+ paid internship opportunity at Sensor Bio"
- 2nd place: $1,500 "+ mentorship opportunity with Garage Bio"
- 3rd place: $1,000 "+ mentorship opportunity with Garage Bio"

Unclear: "opportunity" is the word on the slide, so this is not described as a guaranteed internship or mentorship. The slide does not say the internship is a summer role, and it does not describe the Garage Bio mentorship.

## Rules on data use

From slide 5, title: "You can use everyone’s data."

The only explicit restriction on that slide: "No firmware access."

The data portal named on the slide is platform.sensorbio.com. Slide 6 says to log in there, open Developer Tools in the left panel, create API and SDK keys, and read developers.sensorbio.com.

The deck does not spell out consent, identifiability, or whether "everyone’s data" means all hackathon wearers in one org, only computed metrics, or raw waveforms too. The platform overview video shows an organization Remote Monitoring view with member emails, scores, and metrics, plus PDF/CSV export of recovery, sleep, activity, steps, and vital trends, and a toggle between computed metrics and raw data. See `data-access.md`.

## Other constraints

- No firmware access (slide 5).
- The kickoff materials do not state a "wellness only, no diagnostic claims" rule. That limit still matters because this is a wearable wellness/clinical-platform product, and "Health outcome: Could it improve or save lives?" can tempt over-claiming. Do not present the project as diagnosing or treating disease unless organizers explicitly allow it.
- The platform overview video is a product tour, not a rules document.

## Devpost rubric and rules (added December 5, 2026)

Read from https://hackthewaveform.devpost.com/ and its Rules page on the evening of December 5. Lines marked "relayed" came from Adam's notes on the event Slack, emails and consent form, and were not read directly by an agent.

### There are two rubrics, and they do not match

The kickoff deck (slide 7) says: Inventive, Innovative, Health outcome, "Winners chosen by majority vote of the judges."

Devpost says, quoted from the Rules page:

- Creativity: 35 points
- SDK and biometric data: 25 points
- Working demo: 20 points
- Polish: 20 points

"Each of three judges rates each criterion from 1 to 5, and the rating is scaled to that criterion's points. The three judges' scores are averaged. Ties go to the higher Creativity score."

Devpost also says, twice: "Using the Sensor Bio SDK/API is part of the judging." It does not define "SDK and biometric data" any further.

Which rubric the judges will actually score with is not stated anywhere. Devpost is the written rulebook with numbers, so treat it as the score sheet, and treat the three slide 7 questions as what the judges were told to look for. Ask an organizer if there is a chance.

Relayed: an organizer wrote in Slack on December 3, "The best projects will probably use data from more than one person."

### Submission

- Where: Devpost, https://hackthewaveform.devpost.com/
- Deadline: Sunday, December 6, 2026, 4:00 PM Central Time. Devpost says "All times are Central Time (Austin)." The project can be edited until then (relayed).
- Required: a Devpost project with a description of what was built, the team number, and a link to the GitHub repository. Then the live 3 minute pitch and 2 minute Q&A.
- Not required anywhere found: a live URL, a video, slides, a length limit.

### Judges

Three judges. Devpost says "Judges to be announced", from "Sensor Bio and Silicon Hills Project". Relayed from the consent form: demo data is seen by "Judges, Sensor Bio staff and invited investors."

### Data handling (Devpost Rules, quoted)

- "Use the data only for your project."
- "Never post raw files publicly."
- "Remove names and emails when sharing outside your team."
- "Delete downloaded data by Dec 13, 2026."
- "Devices are returned the week of Dec 7."

Relayed: the consent form suggests labels like "Team 9 wearer". Raw sensor data (PPG waveform, accelerometer, skin temperature, interbeat intervals) can be exported from the dashboard under Remote Monitoring, Download, choosing "Raw sensor data", 7 days at a time, as a ZIP from the Data Download Jobs page.

### Other rules

- Code of conduct: the Hack Code of Conduct, https://hackcodeofconduct.org
- Eligibility on Devpost: invited teams, "Teams are exactly 3 people."
- Relayed from the consent form: the promo release "covers promotion only, not ownership of your project."
- Devpost prize wording differs slightly from the deck: 1st is "$2,500 and summer paid internships with Sensor Bio", 2nd and 3rd are "startup mentorship from GarageBio".

## What is still not known

- Which of the two rubrics the judges score with
- Judge names
- Demo order, how to present (own laptop, HDMI, phone mirroring), whether slides are allowed, whether 3 minutes is a hard stop
- Whether judges or the audience wear paired bands
- Rules on pre-built code, AI tools or outside APIs
- Anything said only out loud at the live kickoff
