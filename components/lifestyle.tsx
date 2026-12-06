"use client";

import { useMemo, useSyncExternalStore } from "react";
import { Fold } from "@/components/fold";
import { ABOUT, ALL, answeredAll, cleanAnswers, lifestyleRead, nextQuestion, previousQuestion, type Answers } from "@/lib/lifestyle";

// The onboarding interview: age and gender, then five habit questions, one at a time. The answers are stored in this browser only.
// Answering sends nothing. The coach panel sends them along with a question so the coach can use them. "Start over" clears them.
const KEY = "vitals:lifestyle";
const EVENT = "vitals:lifestyle-change";

// Held in memory too, so the interview still works where private browsing blocks storage.
let memory: string | null = null;

function readRaw(): string {
  if (memory !== null) return memory;
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function write(answers: Answers | null) {
  memory = answers ? JSON.stringify(answers) : "";
  try {
    if (answers) window.localStorage.setItem(KEY, memory);
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked. The answers last until the page is closed.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/** The answers kept on this phone. Empty on the server and before anything is answered. */
export function useAnswers(): Answers {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
  return useMemo(() => {
    try {
      return cleanAnswers(JSON.parse(raw || "{}"));
    } catch {
      return {};
    }
  }, [raw]);
}

// Sits above today's habits. One question at a time until all are answered, then one quiet line.
export function LifestyleCard() {
  const answers = useAnswers();
  const question = nextQuestion(answers);
  const done = ALL.filter((q) => answers[q.id] !== undefined).length;

  if (!question && answeredAll(answers)) {
    const read = lifestyleRead(answers);
    return (
      <Fold label="About you" className="mb-3" data-lifestyle="done">
        {read.about.length > 0 && (
          <p className="mb-2 text-sm leading-relaxed text-muted" data-lifestyle-about>
            {read.about.join(". ")}.
          </p>
        )}
        {read.strengths.length > 0 && (
          <p className="text-sm leading-relaxed" data-lifestyle-strengths>
            <span className="font-semibold">Already yours:</span> <span className="text-muted">{read.strengths.join(", ").toLowerCase()}.</span>
          </p>
        )}
        {read.open.length > 0 && (
          <ul className="mt-2 flex flex-col gap-1 text-sm text-muted">
            {read.open.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs leading-relaxed text-muted">Your answers are stored on this phone only. When you ask the coach a question they go with it, so it can fit its answer, and they are not saved there. Nothing here changes your number.</p>
        <button type="button" onClick={() => write(null)} className="mt-1 inline-flex min-h-11 items-center text-sm underline underline-offset-4 hover:text-ink" data-lifestyle-reset>
          Start over
        </button>
      </Fold>
    );
  }
  if (!question) return null;

  const previous = previousQuestion(answers, question);
  const about = ABOUT.some((q) => q.id === question.id);
  return (
    <section className="surface mb-6 rounded-3xl p-5 xl:p-6" aria-labelledby="lifestyle-title" data-lifestyle="asking">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs font-semibold tracking-[0.08em] text-rose uppercase">Make this plan yours</p>
        <span className="num text-xs text-muted" data-lifestyle-step>
          {done + 1} of {ALL.length}
        </span>
      </div>
      <span className="mt-3 block h-1 overflow-hidden rounded-full bg-track" aria-hidden>
        <span className="day-fill block h-full w-full rounded-full bg-rose" style={{ transform: `scaleX(${done / ALL.length})` }} />
      </span>
      <h2 id="lifestyle-title" className="mt-4 text-xl leading-snug font-semibold tracking-tight" aria-live="polite">
        {question.ask}
      </h2>
      <div className="mt-4 flex flex-col gap-2.5">
        {question.options.map((option) => (
          <button
            key={`${question.id}-${option.id}`}
            type="button"
            onClick={() => write({ ...answers, [question.id]: option.id })}
            data-lifestyle-option={option.id}
            className="number-button min-h-14 rounded-2xl border border-line bg-raised px-4 text-left text-base font-medium hover:border-ink"
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="mt-3 flex flex-wrap items-center justify-between gap-x-3 text-xs leading-relaxed text-muted">
        <span>{about ? "Stored on this phone. The coach sees it only when you ask it. Not in your number." : "Stored on this phone. The coach sees it only when you ask it. Never changes your number."}</span>
        {previous && (
          <button
            type="button"
            className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink"
            onClick={() => write(Object.fromEntries(Object.entries(answers).filter(([id]) => id !== previous.id)))}
            data-lifestyle-back
          >
            Back
          </button>
        )}
      </p>
    </section>
  );
}
