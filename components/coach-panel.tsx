"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, HeartPulse, Stethoscope } from "lucide-react";
import { AboutBox, useAbout } from "@/components/about-box";
import { Chip } from "@/components/chip";
import { useAnswers } from "@/components/lifestyle";
import { citation, shortRef } from "@/lib/citations";
import { localCoachReply, type CoachReply } from "@/lib/coach";
import type { CoachContext } from "@/lib/forecast";
import { HEART_BASICS_SHORT } from "@/lib/heart-basics";
import type { Action } from "@/lib/protocol";
import type { MetricId } from "@/lib/score";

const PROMPTS = ["Why did I get this number?", "What should I do tonight?", "Is this serious?"];

const NOTES = {
  model: "Written by an AI model (Claude) from your own numbers, your interview answers and the cited studies. It can be wrong. Not medical advice.",
  scripted: "Scripted answer, worked out from your own numbers and the cited studies. No AI model wrote this one.",
  none: "Wellness only. Not medical advice.",
} as const;

type Answer = CoachReply & { model?: boolean };
type Turn = { id: number; question: string; reply: Answer | null };

// The coach as a chat. With a link token it asks the server, where a model writes the answer from the band's
// own numbers. Offline, or when the server has no model, the scripted answer from lib/coach.ts is used instead.
// Medical questions get the clinician handoff and never reach a model.
export function CoachPanel({ levers, protocol, context, chatOnly = false, token }: { levers: MetricId[]; protocol: Action[]; context?: CoachContext; chatOnly?: boolean; token?: string }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);
  // The interview answers kept on this phone. They go to the server only with a question, so the coach can use them.
  const answers = useAnswers();
  // The free text they wrote about themselves, also kept on this phone and sent only with a question.
  const about = useAbout();

  useEffect(() => {
    if (turns.length > 0) end.current?.scrollIntoView({ block: "nearest" });
  }, [turns.length]);

  async function ask(question: string) {
    const text = question.trim().slice(0, 240);
    if (!text || turns.some((t) => t.reply === null)) return;
    const id = turns.length;
    const history = turns.flatMap((t) => (t.reply && !t.reply.clinician ? [{ question: t.question, answer: t.reply.text }] : []));
    setTurns((all) => [...all, { id, question: text, reply: null }]);
    setDraft("");
    let reply: Answer = { ...localCoachReply(text, levers, context), model: false };
    if (token) {
      try {
        const res = await fetch("/api/coach", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, question: text, history, answers, about }),
          signal: AbortSignal.timeout(25_000),
        });
        if (res.ok) reply = (await res.json()) as Answer;
      } catch {
        // Offline or slow: the scripted answer above stands.
      }
    }
    setTurns((all) => all.map((t) => (t.id === id ? { ...t, reply } : t)));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  const used = new Set(turns.map((t) => t.question));
  const busy = turns.some((t) => t.reply === null);
  const last = [...turns].reverse().find((t) => t.reply && !t.reply.clinician)?.reply;
  const source = last ? (last.model ? "model" : "scripted") : "none";

  return (
    <div className={chatOnly ? "mt-5 flex flex-col gap-5" : "mt-8 flex flex-col gap-6 xl:grid xl:grid-cols-[1fr_1.15fr] xl:items-start xl:gap-10"}>
      {!chatOnly && (
      <section className="surface rounded-3xl p-5 xl:sticky xl:top-8 xl:p-8">
        <h2 className="text-sm font-medium text-muted">Your game plan</h2>
        <ol className="mt-4 flex flex-col gap-3 text-lg font-medium xl:text-xl">
          {protocol.map((action, i) => (
            <li key={action.id} className="flex items-center gap-3" data-protocol-item>
              <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-raised text-sm text-muted">{i + 1}</span>
              {action.line}
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm leading-relaxed text-muted">{HEART_BASICS_SHORT}</p>
      </section>
      )}

      <section className={chatOnly ? "order-first flex flex-col" : "surface order-first flex flex-col rounded-3xl xl:order-none"} aria-label="Coach chat">
        <div className={chatOnly ? (turns.length > 0 ? "flex flex-col gap-4 pb-5" : "") : "flex flex-col gap-4 p-5 xl:p-6"} role="log" aria-live="polite">
          {!chatOnly && (
            <Bubble>
              <p className="leading-relaxed">
                I can explain your number, what would move it, tonight&apos;s plan and the studies behind them. Pick a question, or type your own.
              </p>
            </Bubble>
          )}

          {turns.map((turn) => (
            <div key={turn.id} className="flex flex-col gap-4">
              <p className="bubble-in ml-auto max-w-[85%] rounded-3xl rounded-br-lg bg-rose px-4 py-2.5 font-medium text-bg">
                {turn.question}
              </p>
              <Bubble clinician={turn.reply?.clinician ?? false} source={turn.reply ? (turn.reply.model ? "model" : "scripted") : "pending"}>
                <p className="leading-relaxed">{turn.reply ? turn.reply.text : <span className="text-muted">Reading your numbers...</span>}</p>
                {turn.reply && turn.reply.citationIds.length > 0 && (
                  <details className="mt-2 text-sm text-muted" data-coach-sources>
                    <summary className="inline-flex min-h-9 cursor-pointer items-center text-xs underline underline-offset-4">
                      {turn.reply.citationIds.length === 1 ? "1 study" : `${turn.reply.citationIds.length} studies`}
                    </summary>
                    <p className="mt-1 flex flex-wrap gap-2">
                      {turn.reply.citationIds.map((id) => {
                        const source = citation(id);
                        return (
                          <a key={id} href={source.href} target="_blank" rel="noreferrer" title={source.caveat}>
                            <Chip tone="teal">{shortRef(source)}</Chip>
                          </a>
                        );
                      })}
                    </p>
                  </details>
                )}
              </Bubble>
            </div>
          ))}
          <div ref={end} />
        </div>

        <div className={chatOnly ? (turns.length > 0 ? "border-t border-line pt-4" : "") : "border-t border-line p-4 xl:p-5"}>
          <div className="flex flex-wrap gap-2">
            {PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => ask(prompt)}
                className={`min-h-11 rounded-full border px-4 py-2 text-sm ${
                  used.has(prompt) ? "border-line text-muted" : "border-rose/40 bg-rose-soft text-ink hover:border-rose"
                }`}
              >
                {prompt}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="mt-3 flex items-center gap-2">
            <label htmlFor="coach-question" className="sr-only">
              Ask about your number
            </label>
            <input
              id="coach-question"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={240}
              autoComplete="off"
              placeholder="Ask about your number"
              className="min-h-12 min-w-0 flex-1 rounded-full border border-line bg-bg px-4 text-base placeholder:text-muted"
            />
            <button
              type="submit"
              disabled={!draft.trim() || busy}
              aria-label="Send"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-rose text-bg disabled:bg-raised disabled:text-muted"
            >
              <ArrowUp className="size-5" strokeWidth={2.6} />
            </button>
          </form>
          <p className="mt-3 text-xs text-muted" data-coach-note={source}>
            {NOTES[source]}
          </p>
          {chatOnly && <AboutBox />}
        </div>
      </section>
    </div>
  );
}

function Bubble({ children, clinician = false, source }: { children: React.ReactNode; clinician?: boolean; source?: string }) {
  const Icon = clinician ? Stethoscope : HeartPulse;
  return (
    <div className="bubble-in flex max-w-[92%] items-start gap-3" data-coach-reply data-coach-source={source}>
      <span className={`mt-1 grid size-8 shrink-0 place-items-center rounded-full ${clinician ? "bg-amber/15 text-amber" : "bg-teal-soft text-teal"}`}>
        <Icon className="size-4" aria-hidden />
      </span>
      <div className={`rounded-3xl rounded-tl-lg border px-4 py-3 ${clinician ? "border-amber/40 bg-raised" : "border-line bg-raised"}`}>{children}</div>
    </div>
  );
}
