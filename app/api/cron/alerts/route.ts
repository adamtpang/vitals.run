import { bearerMatches } from "@/lib/bearer";
import { NoPushStoreError } from "@/lib/push-store";
import { refreshRoom } from "@/lib/room-source";
import { runStrainCheck } from "@/lib/strain-check";

// The 15-minute strain check. Vercel Cron calls this with Authorization: Bearer <CRON_SECRET>.
// Anything else, including the secret in the query string, gets a plain 404.

export async function GET(request: Request): Promise<Response> {
  if (!bearerMatches(request, process.env.CRON_SECRET)) return new Response("Not found", { status: 404 });
  try {
    const env = {
      VITALS_DATA_SOURCE: process.env.VITALS_DATA_SOURCE,
      VITALS_WEARABLE: process.env.VITALS_WEARABLE,
      SENSORBIO_API_KEY: process.env.SENSORBIO_API_KEY,
      SENSORBIO_USER_ID: process.env.SENSORBIO_USER_ID,
      SENSORBIO_BASE_URL: process.env.SENSORBIO_BASE_URL,
    };
    const result = await runStrainCheck(env);
    // The anonymous room is rebuilt here too, at most every 45 minutes. A failure never fails the alert check.
    const room = await refreshRoom(env).catch(() => ({ refreshed: false }));
    return Response.json({ ok: true, ...result, room });
  } catch (error) {
    return Response.json({ ok: false, reason: error instanceof NoPushStoreError ? "no-store" : "check-failed" }, { status: 500 });
  }
}
