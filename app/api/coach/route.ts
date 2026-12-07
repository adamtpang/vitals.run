import Anthropic from "@anthropic-ai/sdk";
import { CLINICIAN_TEXT, isMedicalQuestion, localCoachReply, type CoachReply } from "@/lib/coach";
import { cleanHistory, coachFacts, coachSystemPrompt, COACH_MODEL, MAX_QUESTION, violatesRules } from "@/lib/coach-model";
import { coachContext } from "@/lib/forecast";
import { cleanAbout } from "@/lib/about";
import { cleanAnswers, coachLines } from "@/lib/lifestyle";
import { getParticipantProfile, getProfile } from "@/lib/profile-source";
import { METRICS } from "@/lib/score";
import { DEMO_TOKEN, participantKeyFor, PRESENTER_KEY } from "@/lib/tokens";

// The coach. A model writes the answer when a key is configured, from one night's numbers and the cited studies.
// The browser may send the person's interview answers and a short text about themselves. Only known questions and options are
// kept, the text is cleaned of contact details, they are passed to the model
// for this one answer, and they are never stored or logged here.
// Medical questions never reach the model. Any failure, refusal or rule break falls back to the scripted answer.

export const maxDuration = 30;

const DAILY_CAP = 1500;

type Answer = CoachReply & { model: boolean };

/** Counts model answers per day in KV, so a public page cannot run up a bill. No KV means no cap (local only). */
async function underDailyCap(): Promise<boolean> {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return !process.env.VERCEL;
  try {
    const key = `vitals:coach:${new Date().toISOString().slice(0, 10)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["INCR", key]),
      cache: "no-store",
    });
    if (!res.ok) return false;
    const count = ((await res.json()) as { result: number }).result;
    if (count === 1) {
      await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(["EXPIRE", key, "172800"]),
        cache: "no-store",
      });
    }
    return count <= DAILY_CAP;
  } catch {
    return false;
  }
}

export async function POST(request: Request): Promise<Response> {
  let body: { token?: unknown; question?: unknown; history?: unknown; answers?: unknown; about?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad-json" }, { status: 400 });
  }
  const { token } = body;
  const question = typeof body.question === "string" ? body.question.trim().slice(0, MAX_QUESTION) : "";
  if (typeof token !== "string" || !question) return Response.json({ error: "bad-request" }, { status: 400 });

  // The numbers come from the server's own read of the band, never from the browser.
  const key = token === DEMO_TOKEN ? PRESENTER_KEY : participantKeyFor(token);
  if (!key) return Response.json({ error: "not-active" }, { status: 404 });
  const profile = key === PRESENTER_KEY ? await getProfile() : await getParticipantProfile(key);
  if (!profile) return Response.json({ error: "no-nights" }, { status: 404 });

  const levers = profile.morning.score.levers.filter((l) => !l.nearBaseline).map((l) => l.metric);
  const context = coachContext(profile);
  const scripted = (): Answer => ({ ...localCoachReply(question, levers, context), model: false });

  const clinician: Answer = { text: CLINICIAN_TEXT, protocol: profile.protocol, citationIds: [], clinician: true, model: false };
  if (isMedicalQuestion(question)) return Response.json(clinician);
  if (!process.env.ANTHROPIC_API_KEY || !(await underDailyCap())) return Response.json(scripted());

  try {
    const client = new Anthropic({ timeout: 15_000, maxRetries: 1 });
    const history = cleanHistory(body.history).filter((turn) => !isMedicalQuestion(turn.question));
    const response = await client.messages.create({
      model: COACH_MODEL,
      max_tokens: 1500,
      output_config: { effort: "low" },
      system: coachSystemPrompt(coachFacts(context, levers, profile.protocol, profile.morning.title, coachLines(cleanAnswers(body.answers)), cleanAbout(body.about))),
      messages: [
        ...history.flatMap((turn) => [
          { role: "user" as const, content: turn.question },
          { role: "assistant" as const, content: turn.answer },
        ]),
        { role: "user" as const, content: question },
      ],
    });
    if (response.stop_reason === "refusal") return Response.json(clinician);
    if (response.stop_reason !== "end_turn") return Response.json(scripted());
    const text = response.content
      .flatMap((block) => (block.type === "text" ? [block.text] : []))
      .join(" ")
      .replace(/\s+/g, " ")
      .replace(/\s*—\s*/g, ", ")
      .trim();
    if (!text) return Response.json(scripted());
    // A reply that breaks a wording rule means the question was medical after all.
    if (violatesRules(text)) return Response.json(clinician);
    return Response.json({
      text,
      protocol: profile.protocol,
      citationIds: levers.map((metric) => METRICS[metric].citationId),
      clinician: false,
      model: true,
    } satisfies Answer);
  } catch {
    return Response.json(scripted());
  }
}
