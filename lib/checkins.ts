// Check-in store. KV over REST when configured, a local file in development.
// On Vercel with no KV this throws NoStoreError, and the client keeps check-ins on the phone.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export class NoStoreError extends Error {}

export type CheckinMap = Record<string, Record<string, boolean>>; // date -> itemId -> done

const kvUrl = () => process.env.KV_REST_API_URL;
const kvToken = () => process.env.KV_REST_API_TOKEN;

async function kv(command: string[]): Promise<unknown> {
  const res = await fetch(kvUrl() as string, {
    method: "POST",
    headers: { Authorization: `Bearer ${kvToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KV ${res.status}`);
  return ((await res.json()) as { result: unknown }).result;
}

function filePath(token: string): string {
  return path.join(process.cwd(), "data", "checkins", `${token}.json`);
}

async function readFlat(token: string): Promise<Record<string, boolean>> {
  if (kvUrl() && kvToken()) {
    const flat = ((await kv(["HGETALL", `vitals:checkin:${token}`])) as string[] | null) ?? [];
    const out: Record<string, boolean> = {};
    for (let i = 0; i + 1 < flat.length; i += 2) out[flat[i]] = flat[i + 1] === "1";
    return out;
  }
  if (process.env.VERCEL) throw new NoStoreError("No check-in store configured");
  try {
    return JSON.parse(await readFile(filePath(token), "utf8")) as Record<string, boolean>;
  } catch {
    return {};
  }
}

export async function saveCheckin(token: string, date: string, itemId: string, done: boolean): Promise<void> {
  const field = `${date}:${itemId}`;
  if (kvUrl() && kvToken()) {
    await kv(["HSET", `vitals:checkin:${token}`, field, done ? "1" : "0"]);
    return;
  }
  if (process.env.VERCEL) throw new NoStoreError("No check-in store configured");
  const flat = await readFlat(token);
  flat[field] = done;
  await mkdir(path.dirname(filePath(token)), { recursive: true });
  await writeFile(filePath(token), JSON.stringify(flat, null, 2));
}

export async function readCheckins(token: string, from: string, to: string): Promise<CheckinMap> {
  const flat = await readFlat(token);
  const out: CheckinMap = {};
  for (const [field, done] of Object.entries(flat)) {
    const [date, itemId] = field.split(":");
    if (date < from || date > to) continue;
    (out[date] ??= {})[itemId] = done;
  }
  return out;
}
