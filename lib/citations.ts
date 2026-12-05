// Every effect size shown on screen comes from this file, not from a string in a component.
// Source: docs/context/heart-evidence.md section 1. These are results from studies of groups of
// people. They are not a personal risk estimate.

export type CitationMetric =
  | "rhr"
  | "hrv"
  | "spo2"
  | "resp"
  | "sleepDuration"
  | "sleepRegularity"
  | "steps"
  | "hrDip"
  | "waveform";

export type Citation = {
  id: string;
  metric: CitationMetric;
  authors: string;
  year: number;
  journal: string;
  doi: string;
  href: string;
  /** Headline ratio as reported. For steps this is the protective ratio (0.75). */
  hr: number;
  hrLabel: string;
  population: string;
  caveat: string;
  /** Evidence quality factor used by the weights. 0 means context only. */
  q: number;
};

function cite(c: Omit<Citation, "href">): Citation {
  return { ...c, href: `https://doi.org/${c.doi}` };
}

export const CITATIONS: Citation[] = [
  cite({
    id: "aune-2017",
    metric: "rhr",
    authors: "Aune",
    year: 2017,
    journal: "Nutr Metab Cardiovasc Dis",
    doi: "10.1016/j.numecd.2017.04.004",
    hr: 1.15,
    hrLabel: "CVD RR 1.15 per +10 bpm",
    population: "87 prospective studies (35 for CVD)",
    caveat: "High heterogeneity. Not all resting heart rates were measured asleep.",
    q: 1.0,
  }),
  cite({
    id: "hillebrand-2013",
    metric: "hrv",
    authors: "Hillebrand",
    year: 2013,
    journal: "Europace",
    doi: "10.1093/europace/eus341",
    hr: 1.35,
    hrLabel: "First CVD event RR 1.35, lowest vs highest HRV",
    population: "8 studies, 21,988 people without known CVD",
    caveat: "Measured as SDNN on short recordings. The band reports RMSSD, so read this as direction of effect.",
    q: 1.0,
  }),
  cite({
    id: "jarczok-2022",
    metric: "hrv",
    authors: "Jarczok",
    year: 2022,
    journal: "Neurosci Biobehav Rev",
    doi: "10.1016/j.neubiorev.2022.104907",
    hr: 1.56,
    hrLabel: "Mortality HR 1.56, lowest RMSSD quartile",
    population: "32 studies plus 2 datasets, 38,008 people",
    caveat: "Closest match to the band's RMSSD. Mixed healthy and patient groups.",
    q: 0,
  }),
  cite({
    id: "trzepizur-2022",
    metric: "spo2",
    authors: "Trzepizur",
    year: 2022,
    journal: "Am J Respir Crit Care Med",
    doi: "10.1164/rccm.202105-1274OC",
    hr: 1.34,
    hrLabel: "MACE HR 1.34, sleep time under 90% oxygen",
    population: "5,358 people with newly diagnosed sleep apnea",
    caveat: "Clinic patients, not healthy people. The band gives only a proxy.",
    q: 0.5,
  }),
  cite({
    id: "itani-2017",
    metric: "sleepDuration",
    authors: "Itani",
    year: 2017,
    journal: "Sleep Med",
    doi: "10.1016/j.sleep.2016.08.006",
    hr: 1.16,
    hrLabel: "CVD RR 1.16, short sleep",
    population: "153 studies, 5,172,710 people",
    caveat: "Mostly self-reported sleep.",
    q: 1.0,
  }),
  cite({
    id: "chaput-2025",
    metric: "sleepRegularity",
    authors: "Chaput",
    year: 2025,
    journal: "J Epidemiol Community Health",
    doi: "10.1136/jech-2024-222795",
    hr: 1.26,
    hrLabel: "MACE HR 1.26, irregular vs regular sleep",
    population: "UK Biobank, 72,269 people over 8 years",
    caveat: "Measured over 7 days by wrist accelerometer.",
    q: 0.75,
  }),
  cite({
    id: "baumert-2019",
    metric: "resp",
    authors: "Baumert",
    year: 2019,
    journal: "Eur Respir J",
    doi: "10.1183/13993003.02175-2018",
    hr: 1.57,
    hrLabel: "CV mortality HR 1.57, nightly rate of 16 or more",
    population: "MrOS, 2,686 older men",
    caveat: "Older adults in two cohorts. Vitals uses your own baseline, not the cutoff.",
    q: 0.5,
  }),
  cite({
    id: "ding-2025",
    metric: "steps",
    authors: "Ding",
    year: 2025,
    journal: "Lancet Public Health",
    doi: "10.1016/S2468-2667(25)00164-1",
    hr: 0.75,
    hrLabel: "CVD HR 0.75, 7,000 vs 2,000 steps a day",
    population: "31 studies from 24 cohorts",
    caveat: "Observational. People who are unwell walk less, so the link can run both ways.",
    q: 1.0,
  }),
  cite({
    id: "cuspidi-2018",
    metric: "hrDip",
    authors: "Cuspidi",
    year: 2018,
    journal: "J Hypertens",
    doi: "10.1097/HJH.0000000000001703",
    hr: 1.8,
    hrLabel: "CV events HR 1.8, smallest night-time heart-rate drop",
    population: "PAMELA cohort, 2,021 people",
    caveat: "Single cohort, measured with a cuff monitor. Strong effect, thin evidence.",
    q: 0.5,
  }),
  cite({
    id: "cecelja-2022",
    metric: "waveform",
    authors: "Cecelja",
    year: 2022,
    journal: "J Am Heart Assoc",
    doi: "10.1161/JAHA.122.026361",
    hr: 1.02,
    hrLabel: "Null result: HR 1.02 for a finger pulse stiffness index",
    population: "UK Biobank, 8,435 people",
    caveat: "Why the waveform screen makes no stiffness or disease claim.",
    q: 0,
  }),
];

export function citation(id: string): Citation {
  const found = CITATIONS.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown citation: ${id}`);
  return found;
}

export function shortRef(c: Citation): string {
  return `${c.authors} ${c.year}`;
}
