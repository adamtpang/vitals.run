export type SourceName = "PubMed" | "ClinicalTrials.gov" | "OpenAlex";

export interface DigestItem {
  ids: string[];
  title: string;
  source: SourceName;
  date: string;
  link: string;
  summary: string;
  flags: string[];
}

export interface SourceNote {
  source: SourceName | "run";
  message: string;
}

export interface FetchLike {
  (url: string, init?: { headers?: Record<string, string> }): Promise<{
    ok: boolean;
    status: number;
    text: () => Promise<string>;
  }>;
}

export interface RunLimits {
  retmax: number;
  pubmedReldateDays: number;
  trialsLookbackDays: number;
  minIntervalMs: number;
  deadlineMs: number;
}

export const DEFAULT_LIMITS: RunLimits = {
  retmax: 5,
  pubmedReldateDays: 7,
  trialsLookbackDays: 14,
  minIntervalMs: 400,
  deadlineMs: 20 * 60 * 1000,
};
