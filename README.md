# Vitals

Heart disease is silent until it isn't. Vitals reads a Sensor Bio band's resting heart rate, heart rate variability, sleep, overnight oxygen, breathing, and steps, scores them against your own baseline with weights from published studies, and ranks the few daily changes that would move that score the most. A 48-hour experiment turns those levers into a short protocol you check off, then shows the Heart Score and the underlying signals day by day.

Built for SHP x Sensor Bio "Hack the Waveform" (Austin, December 4 to 6, 2026) by team 19. Submissions are due Sunday, December 6, 2026, 4:00 PM CT on Devpost. Production domain: [vitals.run](https://vitals.run).

This is a wellness strain index. It is not a diagnosis, not a medical device, and not a validated risk score. See a clinician for symptoms.

## Layout

```
README.md                 project pitch and this map
CLAUDE.md                 rules for the coding agent that builds the app
docs/product-spec.md      build spec (screens, scoring, data, deploy)
docs/context/             event, platform, evidence, and pitch notes
sensorbio/                Python read client and synthetic fixtures
tests/                    client tests
pyproject.toml            Python package metadata
.env.example              empty SENSORBIO_API_KEY placeholder
```

The app is not in this tree yet. Build it from `docs/product-spec.md`. Env vars, the live-data switch, Vercel, and token links are specified there.
