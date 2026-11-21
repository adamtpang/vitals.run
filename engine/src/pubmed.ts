import { decodeXml, firstSentence, isoDate } from "./text.ts";
import type { DigestItem } from "./types.ts";

function tag(block: string, name: string): string {
  const match = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return match ? decodeXml(match[1].replace(/<[^>]+>/g, " ")) : "";
}

function allTags(block: string, name: string): string[] {
  const out: string[] = [];
  const re = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "g");
  let match: RegExpExecArray | null;
  while ((match = re.exec(block))) {
    out.push(decodeXml(match[1].replace(/<[^>]+>/g, " ")));
  }
  return out;
}

function dateFrom(block: string, wrapper: string): string {
  const section = block.match(new RegExp(`<${wrapper}[^>]*>([\\s\\S]*?)</${wrapper}>`));
  if (!section) return "";
  const year = section[1].match(/<Year>(\d{4})<\/Year>/)?.[1] ?? "";
  const month = section[1].match(/<Month>([^<]+)<\/Month>/)?.[1];
  const day = section[1].match(/<Day>([^<]+)<\/Day>/)?.[1];
  return isoDate(year, month, day);
}

export function retractionFlags(publicationTypes: string[]): string[] {
  const flags: string[] = [];
  for (const type of publicationTypes) {
    const text = type.trim();
    if (/^retracted publication$/i.test(text)) flags.push("Retracted publication");
    else if (/retraction/i.test(text)) flags.push("Retraction notice");
  }
  return [...new Set(flags)];
}

export function parsePubmedXml(xml: string): DigestItem[] {
  const articles = xml.split(/<PubmedArticle[\s>]/).slice(1);
  const items: DigestItem[] = [];
  for (const article of articles) {
    const pmid = article.match(/<PMID[^>]*>(\d+)<\/PMID>/)?.[1] ?? "";
    if (!pmid) continue;
    const title = tag(article, "ArticleTitle").replace(/\s+/g, " ").trim();
    const abstracts = allTags(article, "AbstractText").map((part) => part.replace(/\s+/g, " ").trim());
    const abstract = abstracts.filter(Boolean).join(" ");
    const doi = article.match(/<ELocationID[^>]*EIdType="doi"[^>]*>([^<]+)<\/ELocationID>/)?.[1]
      ?? article.match(/<ArticleId IdType="doi">([^<]+)<\/ArticleId>/)?.[1]
      ?? "";
    const types = [...article.matchAll(/<PublicationType[^>]*>([^<]*)<\/PublicationType>/g)].map((match) =>
      decodeXml(match[1]).trim(),
    );
    const date = dateFrom(article, "ArticleDate") || dateFrom(article, "PubDate");
    const ids = [`pmid:${pmid}`];
    if (doi) ids.push(`doi:${doi.toLowerCase()}`);
    items.push({
      ids,
      title: title || `PubMed ${pmid}`,
      source: "PubMed",
      date,
      link: doi ? `https://doi.org/${doi}` : `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
      summary: firstSentence(abstract) || "[no abstract text in the source record]",
      flags: retractionFlags(types),
    });
  }
  return items;
}

export function pubmedSearchUrl(term: string, retmax: number, reldateDays: number): string {
  const url = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi");
  url.searchParams.set("db", "pubmed");
  url.searchParams.set("retmode", "json");
  url.searchParams.set("retmax", String(retmax));
  url.searchParams.set("reldate", String(reldateDays));
  url.searchParams.set("datetype", "pdat");
  url.searchParams.set("term", term);
  url.searchParams.set("tool", "vitals-heart-engine");
  return url.toString();
}

export function pubmedFetchUrl(pmids: string[]): string {
  const url = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi");
  url.searchParams.set("db", "pubmed");
  url.searchParams.set("retmode", "xml");
  url.searchParams.set("id", pmids.join(","));
  url.searchParams.set("tool", "vitals-heart-engine");
  return url.toString();
}
