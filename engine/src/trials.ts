import { firstSentence } from "./text.ts";
import type { DigestItem } from "./types.ts";

interface TrialStudy {
  protocolSection?: {
    identificationModule?: { nctId?: string; briefTitle?: string; officialTitle?: string };
    statusModule?: {
      overallStatus?: string;
      lastKnownStatus?: string;
      startDateStruct?: { date?: string };
      lastUpdatePostDateStruct?: { date?: string };
    };
    descriptionModule?: { briefSummary?: string };
  };
}

export function trialStatusFlags(status: string | undefined): string[] {
  const value = (status ?? "").toUpperCase();
  if (value === "TERMINATED") return ["Terminated"];
  if (value === "SUSPENDED") return ["Suspended"];
  return [];
}

export function parseTrials(payload: { studies?: TrialStudy[] }): DigestItem[] {
  const items: DigestItem[] = [];
  for (const study of payload.studies ?? []) {
    const protocol = study.protocolSection;
    const nct = protocol?.identificationModule?.nctId ?? "";
    if (!nct) continue;
    const status = protocol?.statusModule?.overallStatus || protocol?.statusModule?.lastKnownStatus;
    const summary = protocol?.descriptionModule?.briefSummary ?? "";
    const date = protocol?.statusModule?.lastUpdatePostDateStruct?.date
      || protocol?.statusModule?.startDateStruct?.date
      || "";
    items.push({
      ids: [`nct:${nct}`],
      title: (protocol?.identificationModule?.briefTitle || protocol?.identificationModule?.officialTitle || nct).replace(/\s+/g, " ").trim(),
      source: "ClinicalTrials.gov",
      date,
      link: `https://clinicaltrials.gov/study/${nct}`,
      summary: firstSentence(summary) || "[no brief summary in the registry record]",
      flags: trialStatusFlags(status),
    });
  }
  return items;
}

export function trialsUrl(params: Record<string, string>, pageSize: number, updatedSince: string): string {
  const url = new URL("https://clinicaltrials.gov/api/v2/studies");
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set("pageSize", String(pageSize));
  url.searchParams.set("filter.advanced", `AREA[LastUpdatePostDate]RANGE[${updatedSince},MAX]`);
  return url.toString();
}
