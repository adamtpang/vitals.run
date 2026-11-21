import type { FetchLike } from "./types.ts";

export class DeadlineReached extends Error {
  constructor() {
    super("Deadline reached");
    this.name = "DeadlineReached";
  }
}

export class PoliteClient {
  private lastAt: number | null = null;
  private readonly fetchImpl: FetchLike;
  private readonly minIntervalMs: number;
  private readonly deadlineMs: number;
  private readonly now: () => number;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly startedAt: number;

  constructor(
    fetchImpl: FetchLike,
    minIntervalMs: number,
    deadlineMs: number,
    now: () => number,
    sleep: (ms: number) => Promise<void>,
    startedAt: number,
  ) {
    this.fetchImpl = fetchImpl;
    this.minIntervalMs = minIntervalMs;
    this.deadlineMs = deadlineMs;
    this.now = now;
    this.sleep = sleep;
    this.startedAt = startedAt;
  }

  async getText(url: string): Promise<string> {
    const elapsed = this.now() - this.startedAt;
    if (elapsed > this.deadlineMs) throw new DeadlineReached();
    const wait = this.lastAt === null ? 0 : this.minIntervalMs - (this.now() - this.lastAt);
    if (wait > 0) await this.sleep(wait);
    if (this.now() - this.startedAt > this.deadlineMs) throw new DeadlineReached();
    this.lastAt = this.now();
    const response = await this.fetchImpl(url, {
      headers: { "User-Agent": "vitals-heart-engine", Accept: "application/json, application/xml, text/xml, */*" },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url.split("?")[0]}`);
    return response.text();
  }
}
