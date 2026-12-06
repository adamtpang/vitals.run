"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, HeartPulse, Stethoscope } from "lucide-react";
import { Chip } from "@/components/chip";
import { citation, shortRef } from "@/lib/citations";
import { localCoachReply, type CoachReply } from "@/lib/coach";
import type { CoachContext } from "@/lib/forecast";
import { HEART_BASICS_SHORT } from "@/lib/heart-basics";
import type { Action } from "@/lib/protocol";
import type { MetricId } from "@/lib/score";

const PROMPTS = ["Why did I get this number?", "What if I fix my top lever?", "What should I do tonight?", "Which studies is this based on?", "Is this serious?"];

const SCRIPTED_NOTE = "Scripted answers, worked out from your own numbers and the cited studies. No AI model runs in this build.";

type Turn = { id: number; question: string; reply: CoachReply };

// The deterministic coach as a chat. Every answer comes from lib/coach.ts on the device, with no model call.
// Medical questions get the clinician handoff.
export function CoachPanel({ levers, protocol, context, chatOnly = false }: { levers: MetricId[]; protocol: Action[]; context?: CoachContext; chatOnly?: boolean }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (turns.length > 0) end.current?.scrollIntoView({ block: "nearest" });
  }, [turns.length]);

  function ask(question: string) {
    const text = question.trim().slice(0, 240);
    if (!text) return;
    setTurns((all) => [...all, { id: all.length, question: text, reply: localCoachReply(text, levers, context) }]);
    setDraft("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  const used = new Set(turns.map((t) => t.question));

  return (
    <div className={chatOnly ? "mt-5 flex flex-col gap-5" : "mt-8 flex flex-col gap-6 xl:grid xl:grid-cols-[1fr_1.15fr] xl:items-start xl:gap-10"}>
      <section className={chatOnly ? "border-t border-line pt-5" : "surface rounded-3xl p-5 xl:sticky xl:top-8 xl:p-8"}>
        <h2 className="text-sm font-medium text-muted">Your 48-hour protocol</h2>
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

      <section className={chatOnly ? "order-first flex flex-col" : "surface order-first flex flex-col rounded-3xl xl:order-none"} aria-label="Coach chat">
        <div className={chatOnly ? "flex flex-col gap-4 pb-5" : "flex flex-col gap-4 p-5 xl:p-6"} role="log" aria-live="polite">
          <Bubble>
            <p className="leading-relaxed">
              I can explain your number, what would move it, tonight&apos;s plan and the studies behind them. Pick a question, or type your own.
            </p>
          </Bubble>

          {turns.map((turn) => (
            <div key={turn.id} className="flex flex-col gap-4">
              <p className="bubble-in ml-auto max-w-[85%] rounded-3xl rounded-br-lg bg-rose px-4 py-2.5 font-medium text-bg">
                {turn.question}
              </p>
              <Bubble clinician={turn.reply.clinician}>
                <p className="leading-relaxed">{turn.reply.text}</p>
                {turn.reply.citationIds.length > 0 && (
                  <p className="mt-3 flex flex-wrap gap-2">
                    {turn.reply.citationIds.map((id) => {
                      const source = citation(id);
                      return (
                        <a key={id} href={source.href} target="_blank" rel="noreferrer" title={source.caveat}>
                          <Chip tone="teal">{shortRef(source)}</Chip>
                        </a>
                      );
                    })}
                  </p>
                )}
              </Bubble>
            </div>
          ))}
          <div ref={end} />
        </div>

        <div className={chatOnly ? "border-t border-line pt-4" : "border-t border-line p-4 xl:p-5"}>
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
              disabled={!draft.trim()}
              aria-label="Send"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-rose text-bg disabled:bg-raised disabled:text-muted"
            >
              <ArrowUp className="size-5" strokeWidth={2.6} />
            </button>
          </form>
          <p className="mt-3 text-xs text-muted">{SCRIPTED_NOTE}</p>
        </div>
      </section>
    </div>
  );
}

function Bubble({ children, clinician = false }: { children: React.ReactNode; clinician?: boolean }) {
  const Icon = clinician ? Stethoscope : HeartPulse;
  return (
    <div className="bubble-in flex max-w-[92%] items-start gap-3" data-coach-reply>
      <span className={`mt-1 grid size-8 shrink-0 place-items-center rounded-full ${clinician ? "bg-amber/15 text-amber" : "bg-teal-soft text-teal"}`}>
        <Icon className="size-4" aria-hidden />
      </span>
      <div className={`rounded-3xl rounded-tl-lg border px-4 py-3 ${clinician ? "border-amber/40 bg-raised" : "border-line bg-raised"}`}>{children}</div>
    </div>
  );
}
