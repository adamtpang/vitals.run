# Event context

Context for Vitals at the SHP x Sensor Bio "Hack the Waveform" hackathon. The build spec is [../product-spec.md](../product-spec.md). The eval gate is [../evals.md](../evals.md). The visual target is [../design-brief.md](../design-brief.md). This folder is background, not the spec.

Copied from [adamtpang/sensor](https://github.com/adamtpang/sensor) at commit `c02538a049dd746843434b78bf094ed41b52f8f9`, plus the memos below. `team-and-data.md` is not here. It names teammates and must stay out of this repo.

## From the sensor repo

- [event.md](event.md): public Luma page details, confirmed dates and times, and the wellness-device boundary
- [api-sdk.md](api-sdk.md): Sensor Bio API and SDK reference, with each fact tagged by source
- [ideas.md](ideas.md): seven ranked ideas from before the rubric was posted
- [judging-and-rules.md](judging-and-rules.md): judging questions, rules, and schedule from the kickoff deck
- [kickoff-deck.md](kickoff-deck.md): slide-by-slide text of the Hack the Waveform kickoff PDF
- [data-access.md](data-access.md): what the kickoff materials say about data access and API or SDK keys
- [kickoff-transcript.md](kickoff-transcript.md): transcript of the Sensor Bio platform overview video (not the live kickoff talk)
- [strategy.md](strategy.md): read on what the judges reward, with idea scores labeled as judgment

## Memos added for Vitals

- [winning-plan.md](winning-plan.md): the 3-minute demo and the judging checklist. This is the acceptance test. The phone buzz is specified in the product spec, because Signal Studio caps alerts at 2 per user.
- [platform-data.md](platform-data.md): API results, export columns, raw PPG and beat-to-beat findings, granularity values, and the SDK token call. No participant names or emails.
- [heart-evidence.md](heart-evidence.md): published effect sizes and the evidence-weighted strain model
- [heart-landscape.md](heart-landscape.md): datasets, open code, products, and hackathon winners, plus the steal list
- [reel-transcript.md](reel-transcript.md): transcript of the public "heart disease prediction" reel. The video file is not in this repo.
- [competitor-gap-analysis.md](competitor-gap-analysis.md): what consumer wearables expose to developers, and the gap Vitals uses
- [slides-outline.md](slides-outline.md): 3-minute pitch outline (the deck still says "Silent Strain"; the product name is Vitals)

The typed Python client and export loader live in `sensorbio/`, with tests in `tests/unit/test_sensorbio.py` and a synthetic fixture (not a recording) in `sensorbio/fixtures/`.
