import { NoStoreError, readCheckins, saveCheckin } from "@/lib/checkins";
import { ACTION_IDS } from "@/lib/protocol";
import { isParticipantToken } from "@/lib/tokens";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function fail(error: unknown): Response {
  if (error instanceof NoStoreError) return Response.json({ error: "no-store" }, { status: 503 });
  return Response.json({ error: "store-failed" }, { status: 500 });
}

export async function POST(request: Request): Promise<Response> {
  let body: { token?: unknown; date?: unknown; itemId?: unknown; done?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad-json" }, { status: 400 });
  }
  const { token, date, itemId, done } = body;
  if (
    typeof token !== "string" ||
    typeof date !== "string" ||
    typeof itemId !== "string" ||
    typeof done !== "boolean" ||
    !DATE_RE.test(date) ||
    !(ACTION_IDS as string[]).includes(itemId)
  ) {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  if (!isParticipantToken(token)) return Response.json({ error: "not-active" }, { status: 404 });
  try {
    await saveCheckin(token, date, itemId, done);
    return Response.json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}

export async function GET(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const token = params.get("token") ?? "";
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  if (!DATE_RE.test(from) || !DATE_RE.test(to)) return Response.json({ error: "bad-request" }, { status: 400 });
  if (!isParticipantToken(token)) return Response.json({ error: "not-active" }, { status: 404 });
  try {
    return Response.json({ days: await readCheckins(token, from, to) });
  } catch (error) {
    return fail(error);
  }
}
