# Vitals: the 100-point target and the plan to reach it

Written the evening of December 5, 2026. The score sheet is the Devpost rubric (see
[judging-and-rules.md](judging-and-rules.md)). Three judges rate each criterion 1 to 5, the rating is
scaled to the points, and the three are averaged. Ties go to Creativity.

The "today" ratings below are one agent's estimate, not a judge's score. Nobody has scored Vitals.

## What a 5 out of 5 looks like, and where Vitals is

### Creativity, 35 points

A 5: a judge has not seen this before, can repeat the idea in one sentence an hour later, and saw one
moment in the demo that surprised them.

- Today, about 3.5: weights from published heart studies, scored against your own normal, a what-if
  number, a 48-hour test on yourself, and an anonymous view of the other bands.
- What holds it back: from the back of the room it can read as "a health score with a chatbot". The
  48-hour result does not exist yet. Nothing on screen is something only this band can show.
- What a 5 needs: the real result of the weekend experiment on screen, the real heartbeats behind the
  HRV number, and the other bands' data shown live with the room watching.

### SDK and biometric data, 25 points

A 5: the project uses the deepest data the band gives (raw pulse waveform and beat-to-beat intervals,
not only daily summaries), from more than one person, and the judge can see that on screen and hear
it named in the pitch. Devpost says "Using the Sensor Bio SDK/API is part of the judging." An
organizer wrote that the best projects "will probably use data from more than one person."

- Before spec 001, about 2.5: the read API only, daily summaries, read-only, for every paired band
  (15 scored when last checked). No raw data. No SDK.
- Spec 001 was built on the evening of December 5: the beat view reads one band's raw recording
  (110,284 heartbeats, two 15 second stretches shown). Not yet deployed or opened on a phone.
- What holds it back: asked "did you use the raw data or the SDK?", the true answer is no.
- What a 5 needs: spec 001 (the beats behind the number) live, and the pitch naming the API, the
  band count and the raw beats in plain words. A live SDK stream is out of reach: the SDK is for
  native phone apps and Vitals is a web app.

### Working demo, 20 points

A 5: it is live, the data is real, a judge can open it on their own phone during the pitch, and
nothing breaks or is faked.

- Today, about 4.5: live at vitals.run, real bands, real model coach, opens offline from the saved
  copy, 13 of 13 blocking checks passing.
- What holds it back: the latest build has not been opened on a real phone. The coach needs Wi-Fi.
  The Proof screen has no weekend numbers until the band syncs on Sunday.
- What a 5 needs: a phone run-through on the live site, the Proof numbers in, and the three screens
  opened once on venue Wi-Fi before the pitch.

### Polish, 20 points

A 5: it looks finished, it is fast, there are no rough edges, and the pitch lands inside 3 minutes
without rushing.

- Today, about 4: design evals pass, installable, fast. Spec 002 (built on its branch Dec 5, not yet
  merged or deployed) adds a bigger ring with one state word, what-if switches on the levers, and a
  tidier lower half.
- What holds it back: the pitch has not been timed out loud. There is no Devpost page yet. One commit
  on main is not deployed.
- What a 5 needs: the pitch timed twice, the Devpost description written to the four criteria, one
  final deploy.

### Rough total

| Criterion | Points | Today (estimate) | With the plan (estimate) |
| --- | --- | --- | --- |
| Creativity | 35 | 3.5 of 5, about 24 | 4.5, about 31 |
| SDK and biometric data | 25 | 2.5 of 5, about 12 | 4, about 20 |
| Working demo | 20 | 4.5 of 5, about 18 | 5, 20 |
| Polish | 20 | 4 of 5, about 16 | 4.5, about 18 |
| Total | 100 | about 70 | about 89 |

An honest 100 is not reachable this weekend. The last points on "SDK and biometric data" would need
a native app streaming from the band, and raw data from more than one band. Saying otherwise would
break the honest-zero rule.

## The plan, in order of points gained per hour

1. **The beats behind the number (spec 001).** Raises the 25-point row and Creativity together.
   Blocked: the raw export is not on this computer. Adam pulls a 7-day raw export for his own band
   (dashboard, Remote Monitoring, Download, "Raw sensor data") into the git-ignored `data/` folder.
2. **The real 48-hour result.** Raises Creativity and Working demo. Only Adam can do this: follow the
   four items tonight, sync the band Sunday morning.
3. **Say the data out loud.** Free points on the 25-point row. Rewrite two pitch lines and the
   hackathon page so they name the Sensor Bio API, the number of bands and the raw beats.
4. **Devpost page.** Required to be judged at all. Description written to the four criteria, team
   number, repository link. A draft saved before Sunday noon.
5. **Phone run-through and final deploy.** Protects the 40 points for demo and polish.

Not doing: new screens, a native SDK app, age and sex percentiles, more coach features. None of them
moves the score sheet as much as items 1 to 5, and each one risks the working demo.

## Working back from the deadline (Central Time)

| When | What | Who |
| --- | --- | --- |
| Saturday night | Pull the raw export. Create the Devpost draft. Do the four protocol items. Ask an organizer which rubric the judges use. | Adam |
| Saturday night | Plan, task list and build of spec 001 once the export is here. Draft the Devpost description and the two pitch lines. | Agent, one Spec Kit step at a time |
| Sunday by 9:00 AM | Band synced. Proof numbers checked on screen. Pick the matching pitch version. | Adam |
| Sunday by 11:00 AM | Evals pass. Merge. One production deploy, with Adam's go. | Agent, Adam |
| Sunday by 12:00 PM | Feature freeze. Live site opened on a real phone, all three screens and the beat view. | Adam |
| Sunday by 2:00 PM | Pitch timed out loud twice. Devpost final. | Adam |
| Sunday 4:00 PM | Submission deadline. | |
| Sunday 5:30 PM | On site. Open all three screens once on venue Wi-Fi. | Adam |
| Sunday 6:00 PM | Demos. | |

## If the raw export cannot be pulled

Spec 001 is dropped, not faked. Items 2 to 5 still run. The 25-point row is then argued on what is
true: the read API across every paired band, turned into an anonymous comparison.
