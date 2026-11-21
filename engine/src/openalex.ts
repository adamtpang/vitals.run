import { firstSentence } from "./text.ts";
import type { DigestItem } from "./types.ts";

export function abstractFromInverted(index: Record<string, number[]> | null | undefined): string {
  if (!index) return "";
  const words: string[] = [];
  for (const [word, positions] of Object.entries(index)) {
    for (const position of positions) words[position] = word;
  }
  return words.filter((word) => word !== undefined).join(" ");
}

interface OpenAlexWork {
  id?: string;
  display_name?: string;
  publication_date?: string;
  doi?: string | null;
  abstract_inverted_index?: Record<string, number[]> | null;
  is_retracted?: boolean;
}

export function parseOpenAlex(payload: { results?: OpenAlexWork[] }): DigestItem[] {
  const items: DigestItem[] = [];
  for (const work of payload.results ?? []) {
    const rawId = work.id ?? "";
    const shortId = rawId.split("/").pop() ?? "";
    if (!shortId) continue;
    const doi = (work.doi ?? "").replace(/^https?:\/\/doi.org\//i, "");
    const ids = [`openalex:${shortId}`];
    if (doi) ids.push(`doi:${doi.toLowerCase()}`);
    const abstract = abstractFromInverted(work.abstract_inverted_index);
    items.push({
      ids,
      title: (work.display_name ?? shortId).replace(/\s+/g, " ").trim(),
      source: "OpenAlex",
      date: work.publication_date ?? "",
      link: doi ? `https://doi.org/${doi}` : rawId || `https://openalex.org/${shortId}`,
      summary: firstSentence(abstract) || "[no abstract text in the OpenAlex record]",
      flags: work.is_retracted ? ["Retracted"] : [],
    });
  }
  return items;
}

export function openAlexUrl(search: string, fromDate: string, perPage: number, apiKey: string): string {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("search", search);
  url.searchParams.set("filter", `from_publication_date:${fromDate}`);
  url.searchParams.set("per-page", String(perPage));
  url.searchParams.set("api_key", apiKey);
  return url.toString();
}
