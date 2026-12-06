// Participant link tokens. The list lives in data/tokens.json (git-ignored) or, on Vercel,
// in the VITALS_TOKENS_JSON env var. Neither is ever committed.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const DEMO_TOKEN = "demo";
const TOKEN_RE = /^[a-f0-9]{64}$/;

type TokenRow = { token: string; participantKey: string };

function loadRows(): TokenRow[] {
  try {
    const fromEnv = process.env.VITALS_TOKENS_JSON;
    if (fromEnv) return JSON.parse(fromEnv) as TokenRow[];
    const file = path.join(process.cwd(), "data", "tokens.json");
    if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8")) as TokenRow[];
  } catch {
    // A malformed list means no participant links are active.
  }
  return [];
}

export function looksLikeToken(token: string): boolean {
  return TOKEN_RE.test(token);
}

/** The row key for the presenter's own series. Any other key is a Sensor Bio user id. */
export const PRESENTER_KEY = "presenter";

/** What a minted token is joined to: "presenter" or a Sensor Bio user id. Null for an unknown token. */
export function participantKeyFor(token: string): string | null {
  if (!looksLikeToken(token)) return null;
  return loadRows().find((row) => row.token === token)?.participantKey ?? null;
}

/** True for a minted participant token. The public demo token is not a participant. */
export function isParticipantToken(token: string): boolean {
  if (!looksLikeToken(token)) return false;
  return loadRows().some((row) => row.token === token);
}

/** Every Sensor Bio user id that has a link, for the room snapshot. Server only. */
export function participantKeys(): string[] {
  return [...new Set(loadRows().map((row) => row.participantKey))].filter((key) => key !== PRESENTER_KEY);
}
