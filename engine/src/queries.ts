/** Fixed, small query set. Three PubMed searches and three trial searches. */
export const PUBMED_QUERIES = [
  '"lipoprotein(a)"[Title/Abstract] AND cardiovascular',
  "atherosclerosis[Title/Abstract] AND (inflammation OR colchicine OR ziltivekimab)",
  '"heart failure"[Title/Abstract]',
];

export const TRIAL_QUERIES: { label: string; params: Record<string, string> }[] = [
  {
    label: "Lp(a) and named Lp(a) or IL-6 agents",
    params: {
      "query.term": "olpasiran OR lepodisiran OR muvalaplin OR pelacarsen OR ziltivekimab OR lipoprotein(a)",
    },
  },
  {
    label: "atherosclerosis",
    params: { "query.cond": "Atherosclerosis" },
  },
  {
    label: "heart failure",
    params: { "query.cond": "Heart Failure" },
  },
];

export const OPENALEX_SEARCH = "lipoprotein(a) OR atherosclerosis OR heart failure";
