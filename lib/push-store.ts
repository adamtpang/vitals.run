// Push subscription store. KV over REST when configured, a git-ignored local file in development.
// Keyed by link token. It holds the browser's push endpoint and keys and nothing else: no name, no email.
// On Vercel with no KV this throws NoPushStoreError, and the screen says alerts are off.

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export class NoPushStoreError extends Error {}

export type StoredSubscription = { endpoint: string; keys: { p256dh: string; auth: string } };

export type PushStore = {
  save(token: string, subscription: StoredSubscription): Promise<void>;
  list(token: string): Promise<StoredSubscription[]>;
  remove(token: string, endpoint: string): Promise<void>;
  tokens(): Promise<string[]>;
  /** True the first time it is called for this token and day. False after that. */
  claimDay(token: string, day: string): Promise<boolean>;
};

/** Enough for a room of phones, and a ceiling on what a stranger can add under the public demo token. */
export const MAX_PER_TOKEN = 200;

// Browser push services only. The server posts to this address, so nothing else is accepted.
const PUSH_HOSTS = [/\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];

/** A subscription from the browser, checked and reduced to the three fields that are stored. */
export function parseSubscription(value: unknown): StoredSubscription | null {
  if (value === null || typeof value !== "object") return null;
  const { endpoint, keys } = value as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  if (typeof endpoint !== "string" || endpoint.length > 2000) return null;
  if (!keys || typeof keys.p256dh !== "string" || typeof keys.auth !== "string") return null;
  if (keys.p256dh.length > 200 || keys.auth.length > 100 || !/^[\w-]+=*$/.test(keys.p256dh) || !/^[\w-]+=*$/.test(keys.auth)) return null;
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !PUSH_HOSTS.some((host) => host.test(url.hostname))) return null;
  return { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };
}

const fieldFor = (endpoint: string) => createHash("sha256").update(endpoint).digest("hex").slice(0, 32);

const kvUrl = () => process.env.KV_REST_API_URL;
const kvToken = () => process.env.KV_REST_API_TOKEN;

async function kv(command: (string | number)[]): Promise<unknown> {
  const res = await fetch(kvUrl() as string, {
    method: "POST",
    headers: { Authorization: `Bearer ${kvToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KV ${res.status}`);
  return ((await res.json()) as { result: unknown }).result;
}

const TOKENS_KEY = "vitals:push:tokens";
const subsKey = (token: string) => `vitals:push:subs:${token}`;

const kvStore: PushStore = {
  async save(token, subscription) {
    const count = Number((await kv(["HLEN", subsKey(token)])) ?? 0);
    const field = fieldFor(subscription.endpoint);
    if (count >= MAX_PER_TOKEN && !(await kv(["HEXISTS", subsKey(token), field]))) throw new Error("Too many subscriptions");
    await kv(["HSET", subsKey(token), field, JSON.stringify(subscription)]);
    await kv(["SADD", TOKENS_KEY, token]);
  },
  async list(token) {
    const values = ((await kv(["HVALS", subsKey(token)])) as string[] | null) ?? [];
    return values.map((v) => parseSubscription(JSON.parse(v))).filter((s): s is StoredSubscription => s !== null);
  },
  async remove(token, endpoint) {
    await kv(["HDEL", subsKey(token), fieldFor(endpoint)]);
  },
  async tokens() {
    return ((await kv(["SMEMBERS", TOKENS_KEY])) as string[] | null) ?? [];
  },
  async claimDay(token, day) {
    // Two days is long enough to cover the local day and short enough to clean itself up.
    return (await kv(["SET", `vitals:push:sent:${token}:${day}`, "1", "NX", "EX", 172800])) === "OK";
  },
};

type FileShape = { subscriptions: Record<string, StoredSubscription>; sentDays: string[] };
const filePath = (token: string) => path.join(process.cwd(), "data", "push", `${token.replace(/[^a-z0-9]/gi, "")}.json`);

async function readFileShape(token: string): Promise<FileShape> {
  try {
    const parsed = JSON.parse(await readFile(filePath(token), "utf8")) as Partial<FileShape>;
    return { subscriptions: parsed.subscriptions ?? {}, sentDays: parsed.sentDays ?? [] };
  } catch {
    return { subscriptions: {}, sentDays: [] };
  }
}

async function writeFileShape(token: string, shape: FileShape): Promise<void> {
  await mkdir(path.dirname(filePath(token)), { recursive: true });
  await writeFile(filePath(token), JSON.stringify(shape, null, 2));
}

const fileStore: PushStore = {
  async save(token, subscription) {
    const shape = await readFileShape(token);
    const field = fieldFor(subscription.endpoint);
    if (Object.keys(shape.subscriptions).length >= MAX_PER_TOKEN && !shape.subscriptions[field]) throw new Error("Too many subscriptions");
    shape.subscriptions[field] = subscription;
    await writeFileShape(token, shape);
  },
  async list(token) {
    return Object.values((await readFileShape(token)).subscriptions);
  },
  async remove(token, endpoint) {
    const shape = await readFileShape(token);
    delete shape.subscriptions[fieldFor(endpoint)];
    await writeFileShape(token, shape);
  },
  async tokens() {
    const { readdir } = await import("node:fs/promises");
    try {
      return (await readdir(path.join(process.cwd(), "data", "push"))).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
    } catch {
      return [];
    }
  },
  async claimDay(token, day) {
    const shape = await readFileShape(token);
    if (shape.sentDays.includes(day)) return false;
    shape.sentDays = [...shape.sentDays.slice(-6), day];
    await writeFileShape(token, shape);
    return true;
  },
};

/** An in-memory store, for tests and evals. */
export function memoryPushStore(): PushStore {
  const subs = new Map<string, Map<string, StoredSubscription>>();
  const sent = new Set<string>();
  return {
    async save(token, subscription) {
      const forToken = subs.get(token) ?? new Map<string, StoredSubscription>();
      forToken.set(fieldFor(subscription.endpoint), subscription);
      subs.set(token, forToken);
    },
    async list(token) {
      return [...(subs.get(token)?.values() ?? [])];
    },
    async remove(token, endpoint) {
      subs.get(token)?.delete(fieldFor(endpoint));
    },
    async tokens() {
      return [...subs.keys()];
    },
    async claimDay(token, day) {
      const key = `${token}:${day}`;
      if (sent.has(key)) return false;
      sent.add(key);
      return true;
    },
  };
}

let override: PushStore | null = null;

export function setPushStore(store: PushStore): void {
  override = store;
}

export function resetPushStore(): void {
  override = null;
}

/** True when subscriptions have somewhere to live. */
export function pushStoreReady(): boolean {
  return override !== null || Boolean(kvUrl() && kvToken()) || !process.env.VERCEL;
}

export function pushStore(): PushStore {
  if (override) return override;
  if (kvUrl() && kvToken()) return kvStore;
  if (process.env.VERCEL) throw new NoPushStoreError("No push store configured");
  return fileStore;
}
