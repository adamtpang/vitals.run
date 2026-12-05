// Read-only Sensor Bio client. Server only. Spec section 7.
// GET requests to three daily-summary paths, over HTTP/2, and nothing else.
// There is no write, invite, notify or Signal Studio call in this file, and no way to make one.
// The key is never logged and never returned.

import http2 from "node:http2";

export const HTTP1_REFUSED = "The API refused HTTP/1.1. Retry over HTTP/2.";
export const NOT_ALLOWED = "Vitals only reads daily summaries. That path is not allowed.";
export const TIMED_OUT = "Sensor Bio did not answer in time.";

/** The only paths this client will request. */
export const READ_PATHS: readonly string[] = ["/v1/scores", "/v1/sleep", "/v1/step/details"];

export class SensorBioError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "SensorBioError";
    this.status = status;
  }
}

export type SensorBioResponse = { status: number; body: string };
/** method is always "GET". It is passed so a test can prove that. */
export type SensorBioTransport = (request: { method: "GET"; url: URL; key: string; signal: AbortSignal }) => Promise<SensorBioResponse>;

const IDLE_MS = 20_000;
const sessions = new Map<string, http2.ClientHttp2Session>();

function sessionFor(origin: string): http2.ClientHttp2Session {
  const open = sessions.get(origin);
  if (open && !open.closed && !open.destroyed) return open;
  const session = http2.connect(origin);
  const drop = () => {
    if (sessions.get(origin) === session) sessions.delete(origin);
  };
  session.on("error", drop);
  session.on("close", drop);
  session.setTimeout(IDLE_MS, () => session.close());
  session.unref();
  sessions.set(origin, session);
  return session;
}

const http2Transport: SensorBioTransport = ({ method, url, key, signal }) =>
  new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new SensorBioError(TIMED_OUT));
    const request = sessionFor(url.origin).request({
      ":method": method,
      ":path": url.pathname + url.search,
      authorization: `APIKey ${key}`,
      accept: "application/json",
    });
    let status = 0;
    const chunks: Buffer[] = [];
    const abort = () => {
      request.close(http2.constants.NGHTTP2_CANCEL);
      reject(new SensorBioError(TIMED_OUT));
    };
    signal.addEventListener("abort", abort, { once: true });
    request.on("response", (headers) => {
      status = Number(headers[":status"]);
    });
    request.on("data", (chunk: Buffer) => chunks.push(chunk));
    request.on("end", () => {
      signal.removeEventListener("abort", abort);
      resolve({ status, body: Buffer.concat(chunks).toString("utf8") });
    });
    request.on("error", () => {
      signal.removeEventListener("abort", abort);
      reject(new SensorBioError("Could not reach Sensor Bio."));
    });
    request.end();
  });

let transport: SensorBioTransport = http2Transport;

/** Tests and evals swap the transport. Nothing else should. */
export function setSensorBioTransport(next: SensorBioTransport): void {
  transport = next;
  cache.clear();
}

export function resetSensorBioTransport(): void {
  transport = http2Transport;
  cache.clear();
}

const CACHE_MS = 60_000;
const cache = new Map<string, { at: number; value: unknown }>();

export type SensorBioConfig = { base: string; key: string };

/** One read. Successful answers are kept in memory for 60 seconds, keyed by the full path and query. */
export async function readJson(config: SensorBioConfig, pathAndQuery: string, signal: AbortSignal): Promise<unknown> {
  const bare = pathAndQuery.split("?")[0];
  if (!READ_PATHS.includes(bare)) throw new SensorBioError(NOT_ALLOWED);

  const cacheKey = config.base + pathAndQuery;
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;

  const { status, body } = await transport({ method: "GET", url: new URL(pathAndQuery, config.base), key: config.key, signal });
  // No retry here. A 464 means the transport spoke HTTP/1.1, and asking again would get the same answer.
  if (status === 464) throw new SensorBioError(HTTP1_REFUSED, 464);
  if (status !== 200) throw new SensorBioError(`Sensor Bio answered ${status}.`, status);
  const value: unknown = JSON.parse(body);
  cache.set(cacheKey, { at: Date.now(), value });
  return value;
}
