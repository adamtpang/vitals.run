"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Renders its children only once the hero call to action has scrolled away. */
export function AfterHero({ targetId, children }: { targetId: string; children: ReactNode }) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setPast(!entry.isIntersecting && entry.boundingClientRect.top <= 0));
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);
  return past ? children : null;
}

/** Counts up to a fixture number when it scrolls into view. The server renders the final value. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / 900);
          el.textContent = Math.round(value * (1 - (1 - t) ** 3)).toLocaleString("en-US");
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value.toLocaleString("en-US");
    };
  }, [value]);
  return (
    <span ref={ref} className="num">
      {value.toLocaleString("en-US")}
    </span>
  );
}

type InstallEvent = Event & { prompt: () => Promise<void> };

/** Opens the browser's install prompt when there is one. Otherwise it says how to add the app by hand. */
export function InstallButton({ className }: { className: string }) {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [help, setHelp] = useState(false);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  return (
    <span className="flex flex-col items-center gap-2">
      <button
        type="button"
        data-cta
        className={className}
        onClick={() => {
          if (event) void event.prompt();
          else setHelp(true);
        }}
      >
        Install the app
      </button>
      {help && (
        <span role="status" className="max-w-xs text-center text-xs leading-relaxed text-muted">
          On iPhone, tap Share, then Add to Home Screen. On Android or a laptop, open the browser menu and choose
          Install.
        </span>
      )}
    </span>
  );
}

/** Saves the top lever's action to this phone. The 48-hour protocol already includes it. */
export function ProtocolButton({ storageKey, experimentHref }: { storageKey: string; experimentHref: string }) {
  const [added, setAdded] = useState(false);
  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey) === "1";
    if (stored) queueMicrotask(() => setAdded(true));
  }, [storageKey]);
  if (added) {
    return (
      <a
        href={experimentHref}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-teal/40 bg-teal-soft px-5 py-2.5 text-sm font-semibold text-teal"
      >
        In your protocol. Open it
      </a>
    );
  }
  return (
    <button
      type="button"
      className="cta inline-flex min-h-11 items-center gap-2 rounded-full bg-rose px-5 py-2.5 text-sm font-semibold text-bg"
      onClick={() => {
        window.localStorage.setItem(storageKey, "1");
        navigator.vibrate?.(12);
        setAdded(true);
      }}
    >
      Add to my protocol
    </button>
  );
}
