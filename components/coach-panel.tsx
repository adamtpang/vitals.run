"use client";

import { useState } from "react";
import { Chip } from "@/components/chip";
import { citation, shortRef } from "@/lib/citations";
import { localCoachReply, type CoachReply } from "@/lib/coach";
import { COACH_OFF_COPY, HEART_BASICS_SHORT } from "@/lib/heart-basics";
import type { Action } from "@/lib/protocol";
import type { MetricId } from "@/lib/score";

const QUESTIONS = ["Why is this my top lever?", "What should I do tonight?", "Which studies is this based on?", "Do I have AFib?"];

// The deterministic coach. Preset questions only, answered on the device with no model call.
export function CoachPanel({ levers, protocol }: { levers: MetricId[]; protocol: Action[] }) {
  const [asked, setAsked] = useState<string | null>(null);
  const [reply, setReply] = useState<CoachReply | null>(null);

  return (
    <div className="mt-8 xl:grid xl:grid-cols-2 xl:gap-12">
      <section className="rounded-2xl border border-line bg-card p-5 xl:p-8">
        <h2 className="text-sm font-medium text-muted">Your 48-hour protocol</h2>
        <ol className="mt-3 flex flex-col gap-2 text-lg font-medium xl:text-2xl">
          {protocol.map((action, i) => (
            <li key={action.id} className="flex gap-3" data-protocol-item>
              <span className="num text-muted">{i + 1}</span>
              {action.line}
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm leading-relaxed text-muted">{HEART_BASICS_SHORT}</p>
      </section>

      <section className="mt-8 xl:mt-0">
        <h2 className="text-sm font-medium text-muted">Ask about your levers</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUESTIONS.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => {
                setAsked(question);
                setReply(localCoachReply(question, levers));
              }}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm transition ${asked === question ? "border-rose text-ink" : "border-line text-muted hover:text-ink"}`}
            >
              {question}
            </button>
          ))}
        </div>
        {reply && (
          <div className="mt-4 rounded-2xl border border-line bg-card p-5" role="status" data-coach-reply>
            <p className="leading-relaxed">{reply.text}</p>
            {reply.citationIds.length > 0 && (
              <p className="mt-3 flex flex-wrap gap-2">
                {reply.citationIds.map((id) => {
                  const source = citation(id);
                  return (
                    <a key={id} href={source.href} target="_blank" rel="noreferrer">
                      <Chip>{shortRef(source)}</Chip>
                    </a>
                  );
                })}
              </p>
            )}
          </div>
        )}
        <p className="mt-6 text-xs text-muted">{COACH_OFF_COPY}</p>
      </section>
    </div>
  );
}
