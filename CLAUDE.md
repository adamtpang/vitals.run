# CLAUDE.md

Read `docs/product-spec.md` first, then `docs/context/`. The spec is what to build. The context folder is evidence, platform facts, and event rules. `docs/context/README.md` is the index.

Stack: Next.js App Router, TypeScript, Tailwind. Mobile-first installable PWA. Deploy on Vercel to vitals.run.

Rules:

- Never commit API keys, SDK keys, `.env`, token maps, or check-in stores. `.env.example` stays empty.
- Never commit participant names, emails, or real biometric exports. Room-board and fixture people are anonymous. The presenter's own daily row in `docs/context/platform-data.md` is the only real series allowed in a fixture, and it has no name and no email.
- No diagnostic claims. Do not say Vitals detects, diagnoses, treats, or prevents heart disease, atrial fibrillation, hypertension, or cardiac arrest. It is a wellness strain index, not a medical device and not a validated risk score.
- Sensor Bio calls are read-only. Do not call write, invite, notify, or Signal Studio activation endpoints.
- UI copy is plain words. No em dashes.
- Do not add `docs/context/team-and-data.md`. It names teammates and stays out of this public repo.
- Do not revive the previous site that used this repository (company dashboard, diet, sleep, train, or Lp(a) pages). This product replaces it.
