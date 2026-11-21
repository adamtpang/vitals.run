# AI for science playbook

Checked 21 November 2026. This note is about how teams use models on biology and materials, and what a sourced result actually is. It is not a claim that any of these systems can treat heart disease.

A result counts as published when a journal or a blind contest states it. A result counts as self-reported when the only page is the lab that did the work, or a funding announcement that repeats the lab. Several of the best-known efforts are in the second group. HORIZON, in the landscape note, is a reminder that a large biological effect on a marker can fail to move clinical events. An AI system that proposes a mechanism is earlier than that, not past it.

## A forecast, not a result

Dario Amodei's essay "Machines of Loving Grace" (October 2024) argues that powerful AI should be thought of as a virtual biologist who designs and runs experiments, not only as a tool that analyzes a spreadsheet. He guesses that this could give "at least 10x the rate" of major biological discoveries, and "the next 50-100 years of biological progress in 5-10 years," which he calls the compressed 21st century. The essay labels that a guess. It is not a measured speedup. The useful part for this company is the constraint list he puts in front of the guess: experiments take physical time, clean causal data are scarce, biological networks are hard to isolate, and trials add their own delay. A literature agent does not remove those constraints. It only shortens the time spent finding and checking what has already been written.

- [Amodei, Machines of Loving Grace, October 2024](https://darioamodei.com/essay/machines-of-loving-grace)

## Published or independently scored results

### AlphaFold

Jumper and colleagues (Nature, 2021) report AlphaFold in CASP14, a blind assessment on structures that had not been public. On CASP domains, AlphaFold's median backbone accuracy was 0.96 Å r.m.s.d.95 (95% CI 0.85 to 1.16 Å), against 2.8 Å for the next best method. The paper says this was competitive with experimental structures in a majority of cases, and that accuracy drops when the multiple-sequence alignment is shallow (median depth under about 30). DeepMind's public timeline says CASP organizers recognized the result on 30 November 2020. This is the cleanest "outside score" in this note: the test set was not the authors' private benchmark.

- [Jumper et al., Nature, 2021](https://www.nature.com/articles/s41586-021-03819-2)
- [Google DeepMind, AlphaFold timeline](https://deepmind.google/science/alphafold/)

### AlphaGenome

Avsec and colleagues (Nature, published 28 January 2026) describe AlphaGenome, a model that takes 1 Mb of DNA and predicts thousands of functional tracks (expression, splicing, chromatin, contact maps) at up to single-base resolution. The abstract says it matches or exceeds the strongest external models in 25 of 26 variant-effect evaluations, and that scoring across modalities recapitulates mechanisms of clinically relevant variants near TAL1. DeepMind's June 2025 announcement says the model was not designed or validated for personal genome prediction. A later model, AlphaGenome 2, was announced by DeepMind on 11 November 2026. That post says, on the TenK10K immune-cell set, the new model identified nearly twice as many causal variants as the original AlphaGenome fine-tuned on single-cell data (30% versus 16%). That comparison is the lab's own. The post also says the models are for research use and are not validated for clinical or diagnostic use.

- [Avsec et al., Nature, 2026](https://www.nature.com/articles/s41586-025-10014-0)
- [DeepMind, AlphaGenome announcement, 25 June 2025, updated January 2026](https://deepmind.google/blog/alphagenome-ai-for-better-understanding-the-genome/)
- [DeepMind, AlphaGenome 2, 11 November 2026](https://deepmind.google/blog/alphagenome-2-deciphering-how-cells-read-dna-to-better-understand-disease/)

### FutureHouse Robin

Ghareeb, Rodriques, and colleagues (Nature, 19 May 2026) describe Robin, a multi-agent system that proposes hypotheses, proposes experiments, and analyzes data, with people still running the lab. Applied to dry age-related macular degeneration, Robin proposed increasing retinal pigment epithelium phagocytosis and identified ripasudil and KL001 as candidates with in vitro activity. Ripasudil increased phagocytosis 1.89-fold versus DMSO in the analysis Robin's data agent produced. The paper says ROCK inhibition of phagocytosis was already known, that ripasudil had not to their knowledge been proposed for this disease, and that clinical use would require a disease model and a randomized trial. Nature's press material says the hypotheses, directions, analyses, and figures in the main text were produced by Robin. This is a lab-in-the-loop result from the system's authors, not an independent lab repeating the drug experiment. It is still a journal paper with a stated limit, which is a higher bar than a blog post.

- [Ghareeb et al., Nature, 2026](https://doi.org/10.1038/s41586-026-10652-y)
- [PubMed 42156546](https://pubmed.ncbi.nlm.nih.gov/42156546/)
- [FutureHouse research note, updated 19 May 2026](https://www.futurehouse.org/research/demonstrating-end-to-end-scientific-discovery-with-robin-a-multi-agent-system)
- [Nature press material, 20 May 2026](https://www.natureasia.com/en/info/press-releases/detail/9330)

### Google AI co-scientist

The same Nature press material describes Co-Scientist (Gottweis, Natarajan, and colleagues, Nature 2026) as a Gemini 2.0 multi-agent system. It says the system proposed drug candidates and combinations for acute myeloid leukaemia that looked potentially useful in cell-line experiments, proposed liver-fibrosis targets, and proposed genetic mechanisms in antimicrobial resistance. The authors, via that press material, say rigorous preclinical and clinical assessment would still be required. Stanford's 2026 AI Index chapter also reports a 78.4% top-1 figure on GPQA Diamond for the system's highest-rated hypothesis. GPQA is a question-answering benchmark, not a biological outcome. The disease claims are the authors' experiments.

- [Gottweis et al., Nature, 2026](https://doi.org/10.1038/s41586-026-10644-y)
- [Stanford HAI, AI Index Report 2026, chapter 5 (PDF)](https://hai.stanford.edu/assets/files/ai_index_report_2026_chapter_5_science.pdf)

### Arc Institute Evo 2

Brixi and colleagues (Nature, 4 March 2026) describe Evo 2, trained on a genomic atlas spanning bacteria, archaea, and eukaryotes. The 40-billion-parameter model was trained on 9.3 trillion tokens. The abstract says it predicts functional effects of genetic variation, including noncoding pathogenic mutations and clinically significant BRCA1 variants, without task-specific fine-tuning, and that weights, code, and the OpenGenome2 dataset were released. Arc's February 2025 announcement says the training set covers more than 128,000 genomes. The Stanford chapter groups Evo 2 with other 2025 "virtual cell" releases (it names STATE and AlphaGenome in the same sentence) and says these models still require experimental validation. Evo 2 itself, in the Nature abstract, is a genome sequence model. This memo did not find a separate Arc product page, in the sources opened here, that reports a finished virtual-cell clinical result. Treat "virtual cell" as a neighboring goal named by the index, not as a result Evo 2 has already delivered in patients.

- [Brixi et al., Nature, 2026](https://www.nature.com/articles/s41586-026-10176-5)
- [Arc Institute, 19 February 2025](https://arcinstitute.org/news/evo2)

## An outside test that failed one of three

Kosmos is an autonomous system associated with FutureHouse and Edison Scientific. An outside preprint, Nusrat and Nusrat, "When AI Does Science" (arXiv:2511.13825), rebuilt three Kosmos hypotheses in radiation biology against random-gene nulls, on the same public GEO datasets the system had used.

- Hypothesis 1, baseline DNA-damage-response score versus p53 response after irradiation (GSE30240): not supported. Spearman rho -0.40, empirical p 0.756 against random five-gene scores. The authors call this result false.
- Hypothesis 2, OGT and CDO1 (GSE59732): OGT was weak (r 0.23, empirical p 0.341). CDO1 was supported (r 0.70, empirical p 0.0039).
- Hypothesis 3, a 12-gene prostate-cancer signature (GSE116918): concordance index 0.613, better than most random signatures (empirical p 0.0166), but the hazard-ratio size was not unusual versus random signatures. They call this plausible but uncertain.

Their summary: one supported discovery (CDO1), one uncertain signature, one false hypothesis. They also say the test was retrospective, in silico, and on the same datasets, so it can check an association and cannot show cause. That is the standard this company should copy: every generated claim gets a second pass that can return "false."

- [Nusrat and Nusrat, arXiv:2511.13825](https://arxiv.org/pdf/2511.13825)

## Company-reported results

These pages are real and linked. The experiments were not, in the sources opened here, repeated by an outside lab or published as a peer-reviewed clinical result. Flag them as self-reported.

### Lila Sciences

Lila's own news post of 25 September 2026 says an AI-directed electrocatalysis lab screened 2,942 catalysts and identified six palladium-based families for acidic oxygen evolution, a reaction the post describes as a 50-year bottleneck in green hydrogen. The post says the lead composition matched ruthenium after more than 1,000 hours of acid testing, that the screen was 17 times faster than a standard lab on the company's accounting, and that a preprint describes the work. The same post says the catalyst is not an industrial product, and that humans still moved samples between machines. A separate Lila post (28 August 2026) describes mRNA and in vivo CAR-T results and states on the page that the data are preclinical, from internal testing, and have not been independently peer-reviewed. This memo did not open the catalyst preprint. The biology and materials claims remain the company's until someone else reports them.

- [Lila, 25 September 2026](https://www.lila.ai/news/how-an-ai-run-lab-cracked-open-green-hydrogens-catalyst-problem)
- [Lila, 28 August 2026, RNA engine, with the peer-review caveat on the page](https://www.lila.ai/news/inside-lilas-rna-discovery-engine)

### Periodic Labs

Periodic's launch post (30 September 2025) says the company is building AI scientists and autonomous labs, starting in the physical sciences, with higher-temperature practical superconductors as one goal. A 15 September 2026 post says Periodic Neon is a 1-trillion-parameter model post-trained on the company's lab data and deployed on X-ray diffraction analysis, and that it outperforms frontier models the post names, on that task, using the company's data and compute. No independent audit of that comparison was found for this memo. No new superconductor from the lab is claimed on the pages read here.

- [Periodic Labs, 30 September 2025](https://periodic.com/news/introducing-periodic-labs)
- [Periodic Labs, 15 September 2026](https://periodic.com/news/building-labs-that-learn)

### Recursion

Recursion's 3 September 2024 release on the SYCAMORE phase 2 trial of REC-994 in symptomatic cerebral cavernous malformation (62 participants) said the drug met its primary endpoint of safety and tolerability at 12 months. MRI measures showed a trend toward smaller lesion volume at 400 mg versus placebo. The study was not powered for statistical significance. Patient- and physician-reported outcomes had not improved at 12 months. On 5 May 2025 the company said it would discontinue REC-994: long-term extension data did not keep the earlier MRI or functional trends, and the continued 400 mg arm was indistinguishable from natural history. Both statements are company disclosures. The Alliance to Cure Cavernous Malformation's summer 2026 newsletter confirms the discontinuation and says the Alliance later licensed the program. The sourced result is a safety-positive, efficacy-unproven phase 2 that the sponsor stopped. It is a useful warning against treating an early trend as a drug.

- [Recursion, 3 September 2024](https://ir.recursion.com/news-releases/news-release-details/recursion-announces-phase-2-data-rec-994-first-disease)
- [Recursion, first-quarter 2025 update, 5 May 2025](https://www.stocktitan.net/news/RXRX/recursion-reports-first-quarter-2025-financial-results-and-provides-8kugl7un31it.html)
- [Alliance to Cure, summer 2026 newsletter (PDF)](https://www.alliancetocure.org/wp-content/uploads/2026/08/CCM-Cure_Web_Summer-2026.pdf)

### Isomorphic Labs

Isomorphic, spun out of DeepMind in 2021, announced partnerships with Eli Lilly and Novartis in January 2024. TechCrunch, citing the announcement, reported about $3 billion of combined headline value: $45 million upfront from Lilly and up to $1.7 billion in milestones before royalties, and $37.5 million upfront from Novartis plus as much as $1.2 billion in milestones before royalties. Those are deal terms as reported, not revenue received, and not a drug result. On 17 November 2026 the company announced a $5 billion Series C and said its engine was "yielding positive preclinical results" in internal oncology and immunology programs and with partners, and that it was preparing for clinical entry. The release does not name a candidate, a trial, or a peer-reviewed paper. "Positive preclinical results" stays self-reported.

- [TechCrunch, 7 January 2024, Lilly and Novartis deals](https://techcrunch.com/2024/01/07/isomorphic-inks-deals-with-eli-lilly-and-novartis-for-drug-discovery/)
- [Isomorphic Labs, Series C release, 17 November 2026](https://www.prnewswire.com/news-releases/isomorphic-labs-announces-5-billion-series-c-funding-302942093.html)
- [TechCrunch, 17 November 2026](https://techcrunch.com/2026/11/17/isomorphic-labs-raises-5b-as-it-looks-to-take-drug-candidates-to-clinical-trials/)

## What to copy, in one paragraph

Copy AlphaFold's habit of an outside score, Robin's habit of a journal paper that states what is still unproven, and the Kosmos audit's habit of publishing a false hypothesis. Do not copy a funding post as evidence that a drug works. Amodei's essay is a reason to respect wet-lab time, not a schedule.

## Firecrawl and the literature corpus

The engine proposed in [30-day-prototype-plan.md](30-day-prototype-plan.md) is deliberately the cheap layer of this playbook: frontier models reading a scraped scientific corpus, not an autonomous lab.

A practical corpus for heart disease is:

- PubMed and PubMed Central, for abstracts and open full text.
- ClinicalTrials.gov, for who is running what, and for status fields that go stale.
- bioRxiv and medRxiv, for preprints, labelled as preprints.
- Semantic Scholar, for citation trails between those papers.

Firecrawl is the retrieval layer: search to find the page, scrape to pull the main text, then a model to propose a claim. The claim is not done until a checker step opens the same URL and finds the sentence. That split is the whole method. The landscape note in this folder was built that way: WHO, CDC, NEJM, PubMed, ClinicalTrials.gov, and company pages were fetched, and figures that were not on the page were left out.

OpenAlex is a useful index of the same literature, and it is no longer a keyless production API. On 13 January 2026 Jason Priem told the OpenAlex users list that API keys would be required starting 13 February 2026. Without a key, calls would get a small test allowance and then fail. A free key still covers a large daily credit budget on that announcement. A 25 February 2026 OpenAlex blog post says keys are required, describes usage-based prices (list and filter, search, and PDF download are not the same price), and says each key gets a small daily free credit. The help center says the old "polite pool" (`mailto` on the URL) was replaced by keys before February 2026. The underlying dataset is still described as a free bulk download. Creating a key means creating an account. This research set does not create one. That is decision 2 in the 30-day plan.

- [Priem, OpenAlex users group, 13 January 2026](https://groups.google.com/g/openalex-users/c/rI1GIAySpVQ)
- [OpenAlex blog, 25 February 2026](https://blog.openalex.org/openalex-api-new-features-and-usage-based-pricing/)
- [OpenAlex help, deprecations](https://help.openalex.org/api/deprecations/)

## What this memo did not verify

- A full read of the AlphaGenome, Robin, Co-Scientist, or Evo 2 papers beyond abstracts, press pages, and the excerpts fetched for this note. Quantitative sentences above are from those abstracts and posts.
- Any independent replication of Robin's ripasudil experiment, Lila's catalyst or mRNA results, Periodic's diffraction benchmark, or Isomorphic's preclinical candidates.
- The Kosmos preprint is not a journal review. Its authors list the limits above.
- Semantic Scholar's current key and rate policy. It is named as a corpus, not as a signed-up API.
- Whether a distinct Arc "virtual cell" model has a result beyond Evo 2. The Stanford chapter groups several models under that phrase. This note does not.
