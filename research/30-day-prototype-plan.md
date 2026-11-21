# 30-day prototype plan

**PROPOSAL.** Nothing in this file is approved work, a medical product, or a change to the live site. It is a plan Adam can accept, cut, or ignore.

Checked against the constraint in the request: runway into about mid-January 2027, and a job search in progress. The budget is about one hour a day, for 30 days, so about 30 hours. Pick the start day. Do not treat the 30 days as a reason to pause the search. If a day is lost, the prototype shrinks. It does not spill into a second month inside this proposal.

The live application stays as it is. This plan does not deploy, does not add a dependency, and does not create an account or an API key.

## What the prototype is

A personal research engine for heart disease, in the sense optimism.fun already uses: an agent may draft, and a human merges only a sourced change.

Three pieces, all local notes:

1. **A literature and trials pass.** A frontier model, fed pages retrieved with Firecrawl or an equivalent fetch, reads a small heart-disease corpus and writes candidate hypotheses. Each hypothesis is one sentence plus the URL of the sentence it rests on. Example shape: "Pelacarsen lowered Lp(a) and did not reduce MACE in HORIZON (hazard ratio 1.02)." That sentence is allowed only because the NEJM abstract states it. The corpus for the month is PubMed, ClinicalTrials.gov, bioRxiv, medRxiv, and Semantic Scholar. OpenAlex is out until decision 2.
2. **A checker that can fail a number.** A second pass, in a fresh session that sees the claim and the URL and not the drafter's reasoning, opens the page and answers yes or no: is this figure on the page, with the same endpoint and population? If no, the figure is deleted. The Kosmos audit in the playbook is the model: one of three hypotheses was false, and that was the useful output.
3. **A weekly evidence digest.** Two digests in the month, each a few pages, each claim linked, each failed check listed. The digest may rank open questions. It may not rank treatments for a person.

A fourth piece is optional and stays a sketch unless decision 3 says otherwise: a public explainer of Lp(a) and the HORIZON result, written as research notes. Not a calculator, not a "what is my risk" form, not advice.

## What "rank open hypotheses" means

An open hypothesis is a question the fetched sources leave unresolved. Examples already supported by [heart-disease-landscape.md](heart-disease-landscape.md), so the first digest does not have to rediscover them:

- Does lowering Lp(a) with a different mechanism (siRNA or an oral small molecule) change events, given that pelacarsen did not? The outcome trials are still running.
- Does inflammation still change events if the drug and the stage of disease change, given CANTOS and two colchicine trials on one side and ZEUS and CLEAR SYNERGY on the other?
- What can be measured decades before a first event (Lp(a) once in adulthood, plaque imaging, a polygenic score) that the big outcome trials, which enrolled people who already had disease, did not test?

The rank is "which question has a near-term public readout," not "which question is most fundable." Near-term, on the registry fields already fetched: ORION-4 results are described by the design paper as early 2027. Olpasiran's OCEAN(a)-Outcomes primary completion field is March 2028. Those dates are registry and paper fields. They move.

## The 30 hours

Each block is about seven or eight hours. Stop at the hour. Leave a one-line log of what was fetched and what failed the checker.

### Days 1 to 7: a question list and a source map

Write ten questions, no more. At least six should already be answerable from the landscape note, so the first week tests the checker on known figures (WHO 9.5 million, CDC 683,491, SELECT hazard ratio 0.80, HORIZON hazard ratio 1.02, ZEUS hazard ratio 0.99, DAPA-HF hazard ratio 0.74). For each question, store the URL, the access date, and a short quote. Do not add a number that the quote does not contain.

Hour-sized tasks: pick the ten questions; fetch WHO and CDC once and save the quotes; fetch the five trial abstracts; make a single markdown table of claim, quote, URL.

### Days 8 to 14: a small corpus, not a platform

Add current registry pages for the three Lp(a) outcome trials and ORION-4, plus one preprint server search on Lp(a) outcomes since 1 November 2026. Save the pages as notes with the retrieval date. Status fields get a date because they change. Skip OpenAlex. Skip any login.

Build a repeatable prompt: "Here is a page. List only claims that a sentence on the page supports. Quote the sentence. If you want a number that is not in the quote, omit it." Run it on five pages. That prompt is the drafter.

### Days 15 to 21: the checker, aimed at the drafter

Open a fresh session. Paste a claim and a URL. Ask only: "Does this page state this figure for this endpoint? Quote the sentence or say no." Compare with the drafter. Record every miss in a list called "checker failures." The week succeeds if at least one real miss is found and removed. A week with zero misses is a weak test, not a clean bill. If the drafter was perfect, plant one wrong number on purpose and confirm the checker catches it. Say in the log that the error was planted.

Do not "fix" a miss by smoothing the prose. Delete the figure or replace it with the quote.

### Days 22 to 30: two digests, then stop

Digest 1, days 22 to 25: ten claims, all checked, plus the open questions ranked by whether a named trial is scheduled to report. Include the checker-failure list.

Digest 2, days 26 to 28: only what changed, or a deeper pass on one question. Empty is allowed. optimism.fun's rule applies: if there is no sourced change, there is no digest padding.

Days 29 and 30: a one-page retrospective. What the hour could not cover. Whether decision 3 is even worth asking. Stop. Do not start a lab, a cohort, or a payment flow.

## The consumer wedge, if it is ever more than a sketch

**PROPOSAL, and not the default.** A single public page that explains, with the links already in the landscape note:

- Ischaemic heart disease is the WHO's leading cause. U.S. "heart disease" is a broader death-certificate group.
- LDL-lowering drugs and, in SELECT's population, semaglutide have reduced events in trials, with the absolute and relative figures both shown.
- HORIZON cut Lp(a) sharply and did not reduce MACE. Other Lp(a) outcome trials have not reported.
- The page does not say whether a reader should be tested, treated, or reassured.

That page is a writing project, not a model of the reader. It stays off the site until decision 3. Nucleus's wedge was a personal risk report. That is the part not to copy first. See [nucleus-genomics-model.md](nucleus-genomics-model.md).

## Three decisions for Adam

These are the greenlights. Default if there is no answer: do not start, do not create a key, do not publish a page.

1. **Run the 30-day engine, or do not.** Scope if yes: public literature only, about one hour a day, notes in this repo or a private folder, no patient data, no change to the Next.js app, no deploy. The first week re-checks figures already in the landscape note before it adds new ones.
2. **Create an OpenAlex API key, or do not.** OpenAlex has required a key for production use since 13 February 2026. A key is an account. This plan works without it, using PubMed, ClinicalTrials.gov, bioRxiv, medRxiv, and Semantic Scholar. Create a key only with an explicit yes. Do not put the key in the repo.
3. **Publish an Lp(a) and heart-risk explainer, or keep it internal.** Default is internal until two digests exist and the checker has a written failure log. A public page, if approved later, is citations and limits, not a risk tool and not medical advice.

## What this plan does not do

- It does not hire, incorporate, or raise.
- It does not promise a user, a revenue number, or a trial.
- It does not recommend a drug, a test, or a diet.
- It does not scrape behind a login or store anyone's health data.
- It does not treat a model summary as a source. The source is the page the checker opened.
