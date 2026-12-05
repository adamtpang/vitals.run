// Push transport seam. Routes call sendPush. Tests and evals swap the transport for a mock.
// The real Web Push sender (VAPID) is not built yet, so the default reports that honestly.

export type PushPayload = { title: string; body: string; url: string };
export type PushResult = { sent: boolean; reason?: string };
export type PushTransport = (target: string, payload: PushPayload) => Promise<PushResult>;

const defaultTransport: PushTransport = async () => {
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return { sent: false, reason: "alerts-off" };
  return { sent: false, reason: "transport-not-built" };
};

let transport: PushTransport = defaultTransport;

export function setPushTransport(next: PushTransport): void {
  transport = next;
}

export function resetPushTransport(): void {
  transport = defaultTransport;
}

export function sendPush(target: string, payload: PushPayload): Promise<PushResult> {
  return transport(target, payload);
}
