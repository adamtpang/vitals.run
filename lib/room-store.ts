// Where the room snapshot lives between reads. KV over REST when configured, a git-ignored local file in
// development. It holds strains and salted hashes, never a user id, a name or an email.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { RoomSnapshot } from "./room-live";

const KEY = "vitals:room";
const FILE = () => path.join(process.cwd(), "data", "room.json");

const kvReady = () => Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

async function kv(command: string[]): Promise<unknown> {
  const res = await fetch(process.env.KV_REST_API_URL as string, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KV ${res.status}`);
  return ((await res.json()) as { result: unknown }).result;
}

function parse(raw: unknown): RoomSnapshot | null {
  if (typeof raw !== "string") return null;
  const value = JSON.parse(raw) as Partial<RoomSnapshot>;
  return typeof value.at === "string" && Array.isArray(value.entries) ? (value as RoomSnapshot) : null;
}

/** The last snapshot, or null when there is none or the store cannot be read. */
export async function readRoom(): Promise<RoomSnapshot | null> {
  try {
    if (kvReady()) return parse(await kv(["GET", KEY]));
    if (process.env.VERCEL) return null;
    return parse(await readFile(FILE(), "utf8"));
  } catch {
    return null;
  }
}

export async function writeRoom(snapshot: RoomSnapshot): Promise<void> {
  const raw = JSON.stringify(snapshot);
  if (kvReady()) {
    await kv(["SET", KEY, raw]);
    return;
  }
  if (process.env.VERCEL) return;
  await mkdir(path.dirname(FILE()), { recursive: true });
  await writeFile(FILE(), raw);
}
