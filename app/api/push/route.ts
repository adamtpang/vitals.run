import { pushStatus } from "@/lib/push";
import { parseSubscription, pushStore } from "@/lib/push-store";
import { DEMO_TOKEN, isParticipantToken } from "@/lib/tokens";

const NO_STORE = { "Cache-Control": "no-store" };

// Whether alerts can work in this build, and the public key the browser needs. Never the private key.
export async function GET(request: Request): Promise<Response> {
  // Reading the request keeps this answer out of the build-time cache, so it follows the server's env.
  void request.headers.get("accept");
  return Response.json(pushStatus(), { headers: NO_STORE });
}

// Saves one phone's push subscription under a link token. The demo token is public, so anyone may subscribe there.
export async function POST(request: Request): Promise<Response> {
  let body: { token?: unknown; subscription?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad-json" }, { status: 400 });
  }
  const { token } = body;
  if (typeof token !== "string" || !(token === DEMO_TOKEN || isParticipantToken(token))) {
    return Response.json({ error: "not-active" }, { status: 404 });
  }
  const status = pushStatus();
  if (!status.enabled) return Response.json({ error: status.reason }, { status: 503 });
  const subscription = parseSubscription(body.subscription);
  if (!subscription) return Response.json({ error: "bad-subscription" }, { status: 400 });
  try {
    await pushStore().save(token, subscription);
    return Response.json({ ok: true }, { headers: NO_STORE });
  } catch {
    return Response.json({ error: "store-failed" }, { status: 500 });
  }
}
