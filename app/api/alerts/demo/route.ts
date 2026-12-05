import { timingSafeEqual } from "node:crypto";
import { ALERT_COPY } from "@/lib/alerts";
import { sendPush } from "@/lib/push";

// The on-cue demo push. Only an Authorization: Bearer header with the admin token works.
// Anything else, including the token in the query string, gets a plain 404.

function authorized(request: Request): boolean {
  const expected = process.env.VITALS_ADMIN_TOKEN;
  const header = request.headers.get("authorization") ?? "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const given = Buffer.from(header.slice(7));
  const want = Buffer.from(expected);
  return given.length === want.length && timingSafeEqual(given, want);
}

export async function POST(request: Request): Promise<Response> {
  if (!authorized(request)) return new Response("Not found", { status: 404 });
  const result = await sendPush("presenter", { title: "Vitals", body: ALERT_COPY, url: "/demo" });
  return Response.json({ ok: true, ...result });
}
