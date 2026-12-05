import { ALERT_COPY } from "@/lib/alerts";
import { bearerMatches } from "@/lib/bearer";
import { sendPush } from "@/lib/push";
import { DEMO_TOKEN } from "@/lib/tokens";

// The on-cue demo push. Only an Authorization: Bearer header with the admin token works.
// Anything else, including the token in the query string, gets a plain 404.
// It sends to every phone that turned on alerts from the demo profile. It does not call Sensor Bio,
// and it ignores the once-a-day limit of the scheduled check.

export async function POST(request: Request): Promise<Response> {
  if (!bearerMatches(request, process.env.VITALS_ADMIN_TOKEN)) return new Response("Not found", { status: 404 });
  const result = await sendPush(DEMO_TOKEN, { title: "Vitals", body: ALERT_COPY, url: "/demo" });
  return Response.json({ ok: true, ...result });
}
