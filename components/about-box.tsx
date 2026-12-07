"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy } from "lucide-react";
import { Fold } from "@/components/fold";
import { ABOUT_KEY, ABOUT_MAX, ABOUT_PROMPT, cleanAbout } from "@/lib/about";

const EVENT = "vitals:about";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function read(): string {
  try {
    return window.localStorage.getItem(ABOUT_KEY) ?? "";
  } catch {
    return "";
  }
}

/** What the person wrote about themselves, kept on this phone. */
export function useAbout(): string {
  return cleanAbout(useSyncExternalStore(subscribe, read, () => ""));
}

// Lets a person paste a short profile, often written by their own AI assistant, so the coach can fit its answers to their life.
export function AboutBox() {
  const saved = useSyncExternalStore(subscribe, read, () => "");
  const [copied, setCopied] = useState(false);

  function save(value: string) {
    try {
      window.localStorage.setItem(ABOUT_KEY, value.slice(0, ABOUT_MAX));
    } catch {
      // Private mode: the box still works for this visit through the event below.
    }
    window.dispatchEvent(new Event(EVENT));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(ABOUT_PROMPT);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Fold label={saved.trim() ? "About you: saved" : "Make the coach personal"} data-about={saved.trim() ? "saved" : "empty"}>
      <p className="text-sm leading-relaxed text-muted">Ask your own AI assistant to describe you, then paste what it says. It stays on this phone.</p>
      <button type="button" onClick={copy} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:border-ink" data-about-copy>
        {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        {copied ? "Copied" : "Copy the prompt"}
      </button>
      <label htmlFor="about-text" className="sr-only">
        About you
      </label>
      <textarea
        id="about-text"
        value={saved}
        onChange={(event) => save(event.target.value)}
        maxLength={ABOUT_MAX}
        rows={5}
        placeholder="Where you live, your schedule, what you like doing, what gets in the way."
        className="mt-3 w-full rounded-2xl border border-line bg-bg p-4 text-base leading-relaxed placeholder:text-muted"
      />
    </Fold>
  );
}
