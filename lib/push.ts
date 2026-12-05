// Web Push. Routes call sendPush with a link token and a payload.
// The default transport looks up that token's subscriptions and sends to each over VAPID.
// Tests and evals swap the transport, or only the last hop (deliver), for a mock.

import { NoPushStoreError, pushStore, pushStoreReady, type StoredSubscription } from "./push-store";

export type PushPayload = { title: string; body: string; url: string };
/** reason is one of: alerts-off, no-store, no-subscription, push-failed. */
export type PushResult = { sent: boolean; reason?: string; delivered?: number };
export type PushTransport = (target: string, payload: PushPayload) => Promise<PushResult>;

export type Vapid = { publicKey: string; privateKey: string; subject: string };
/** gone means the push service says this subscription no longer exists. */
export type DeliverResult = { ok: boolean; gone?: boolean; status?: number };
export type PushDeliver = (subscription: StoredSubscription, payload: PushPayload, vapid: Vapid) => Promise<DeliverResult>;

const DEFAULT_SUBJECT = "https://vitals.run";

/** Null when either key is missing. Then every send reports alerts-off and the screens say so. */
export function vapidConfig(): Vapid | null {
  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  if (!publicKey || !privateKey) return null;
  return { publicKey, privateKey, subject: process.env.VAPID_SUBJECT?.trim() || DEFAULT_SUBJECT };
}

/** What the browser may know: whether alerts can work here, and the public key. Never the private key. */
export function pushStatus(): { enabled: boolean; publicKey: string | null; reason?: "alerts-off" | "no-store" } {
  const vapid = vapidConfig();
  if (!vapid) return { enabled: false, publicKey: null, reason: "alerts-off" };
  if (!pushStoreReady()) return { enabled: false, publicKey: null, reason: "no-store" };
  return { enabled: true, publicKey: vapid.publicKey };
}

const webPushDeliver: PushDeliver = async (subscription, payload, vapid) => {
  // The package is CommonJS. Depending on the loader, its exports sit on the module or on its default.
  const loaded = await import("web-push");
  const webpush = loaded.default ?? loaded;
  try {
    await webpush.sendNotification(subscription, JSON.stringify(payload), {
      vapidDetails: { subject: vapid.subject, publicKey: vapid.publicKey, privateKey: vapid.privateKey },
      TTL: 3600,
      urgency: "high",
    });
    return { ok: true };
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode;
    return { ok: false, gone: status === 404 || status === 410, status };
  }
};

let deliver: PushDeliver = webPushDeliver;

export function setPushDeliver(next: PushDeliver): void {
  deliver = next;
}

export function resetPushDeliver(): void {
  deliver = webPushDeliver;
}

const defaultTransport: PushTransport = async (target, payload) => {
  const vapid = vapidConfig();
  if (!vapid) return { sent: false, reason: "alerts-off" };
  let subscriptions: StoredSubscription[];
  try {
    subscriptions = await pushStore().list(target);
  } catch (error) {
    return { sent: false, reason: error instanceof NoPushStoreError ? "no-store" : "push-failed" };
  }
  if (subscriptions.length === 0) return { sent: false, reason: "no-subscription" };

  const results = await Promise.all(subscriptions.map((subscription) => deliver(subscription, payload, vapid)));
  // A phone that removed the app is dropped, so the next send does not try it again.
  await Promise.all(
    results.map((result, i) => (result.gone ? pushStore().remove(target, subscriptions[i].endpoint).catch(() => {}) : null)),
  );
  const delivered = results.filter((r) => r.ok).length;
  return delivered > 0 ? { sent: true, delivered } : { sent: false, reason: "push-failed", delivered: 0 };
};

let transport: PushTransport = defaultTransport;

export function setPushTransport(next: PushTransport): void {
  transport = next;
}

export function resetPushTransport(): void {
  transport = defaultTransport;
}

/** target is a link token. Every phone subscribed under that token gets the payload. */
export function sendPush(target: string, payload: PushPayload): Promise<PushResult> {
  return transport(target, payload);
}
