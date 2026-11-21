const MONTHS: Record<string, string> = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

export function decodeXml(value: string): string {
  return value
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

export function collapseSpace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function isAbbreviationPeriod(textBeforePeriod: string): boolean {
  return /(?:\b[A-Z]|\bet al|\b(?:e\.g|i\.e|Dr|Mr|Mrs|Ms|vs|etc|Fig|St))$/.test(textBeforePeriod);
}

/** First sentence of source text. No words are added. Periods inside initials such as U.S. are not treated as the end. */
export function firstSentence(value: string, maxChars = 500): string {
  const clean = collapseSpace(value);
  if (!clean) return "";
  for (let i = 0; i < clean.length && i < maxChars; i++) {
    const ch = clean[i];
    if (ch !== "." && ch !== "!" && ch !== "?") continue;
    const next = clean[i + 1];
    if (next !== undefined && next !== " ") continue;
    if (ch === "." && isAbbreviationPeriod(clean.slice(0, i))) continue;
    return clean.slice(0, i + 1);
  }
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  return lastSpace > 40 ? cut.slice(0, lastSpace) : cut;
}

export function isoDate(year: string, month?: string, day?: string): string {
  if (!year) return "";
  const monthNum = month
    ? MONTHS[month.slice(0, 3).toLowerCase()] ?? month.padStart(2, "0")
    : "";
  if (!monthNum) return year;
  if (!day) return `${year}-${monthNum}`;
  return `${year}-${monthNum}-${day.padStart(2, "0")}`;
}

export function utcDate(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function daysBefore(isoDay: string, days: number): string {
  const [year, month, day] = isoDay.split("-").map((part) => Number(part));
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}
