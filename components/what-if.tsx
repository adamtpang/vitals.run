"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { HowDrawer } from "@/components/how-drawer";
import { StrainRing, TONE_TEXT, strainTone } from "@/components/strain-ring";
import { whatIfKey, type WhatIfTable } from "@/lib/forecast";
import { SCORE_NAME, shownScore } from "@/lib/strain-bands";

type WhatIf = {
  table: WhatIfTable;
  on: ReadonlySet<string>;
  toggle: (metric: string) => void;
  reset: () => void;
};

const Context = createContext<WhatIf | null>(null);

/**
 * Which levers the person has switched to "at my normal". It lives only on this screen and is never saved.
 * The table of results is worked out on the server, so the browser only looks a number up.
 */
export function WhatIfProvider({
  table,
  children,
}: {
  table: WhatIfTable;
  children: ReactNode;
}) {
  const [on, setOn] = useState<ReadonlySet<string>>(new Set());
  const toggle = useCallback((metric: string) => {
    setOn((current) => {
      const next = new Set(current);
      if (next.has(metric)) next.delete(metric);
      else next.add(metric);
      return next;
    });
  }, []);
  const reset = useCallback(() => setOn(new Set()), []);
  const value = useMemo(
    () => ({ table, on, toggle, reset }),
    [table, on, toggle, reset],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

const COUNT_MS = 500;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Counts from the number on screen to the target. Jumps at once when the device asks for less motion. */
function useCounted(target: number): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    // With reduced motion the first frame lands on the target, so nothing counts.
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : COUNT_MS;
    let frame = 0;
    const began = performance.now();
    const step = (now: number) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - began) / duration);
      const value = Math.round(start + (target - start) * easeOut(t));
      from.current = value;
      setShown(value);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}

function joinPhrases(phrases: string[]): string {
  if (phrases.length <= 1) return phrases[0] ?? "";
  return `${phrases.slice(0, -1).join(", ")} and ${phrases[phrases.length - 1]}`;
}

/**
 * The number at the top of the screen. It is the button that opens the "how this was made" sheet,
 * and it shows the imagined number while any what-if switch is on.
 */
export function WhatIfNumber({
  label,
  word,
  ringClassName,
  backdrop,
  children,
}: {
  label: string;
  word: string;
  ringClassName: string;
  /** Drawn behind the number. It inherits the band's colour. */
  backdrop?: ReactNode;
  children: ReactNode;
}) {
  const whatIf = useContext(Context);
  if (!whatIf) throw new Error("WhatIfNumber needs a WhatIfProvider");
  const { table, on, reset } = whatIf;
  const imagined = on.size > 0;
  const target = table.results[whatIfKey(on)] ?? table.real;
  const shown = useCounted(shownScore(target));
  const phrases = table.signals
    .filter((s) => on.has(s.metric))
    .map((s) => s.phrase);

  return (
    <div
      data-whatif
      data-whatif-state={imagined ? "imagined" : "real"}
      className={`tone-shift relative isolate flex w-full scroll-mt-20 flex-col items-center ${TONE_TEXT[strainTone(target)]}`}
    >
      {backdrop}
      <HowDrawer
        label={label}
        onOpen={reset}
        trigger={
          <StrainRing
            strain={target}
            display={shown}
            imagined={imagined}
            word={word}
            className={ringClassName}
          />
        }
      >
        {children}
      </HowDrawer>
      <p
        data-whatif-line
        aria-live="polite"
        className="mt-1 flex min-h-10 max-w-xs items-center text-center text-xs leading-snug text-muted"
      >
        {imagined ? (
          <span>
            <span className="font-semibold text-ink">
              {shownScore(table.real)} becomes {shownScore(target)}
            </span>{" "}
            if {joinPhrases(phrases)} {phrases.length > 1 ? "were" : "was"} at
            your normal. Arithmetic on this night, not a promise.
          </span>
        ) : (
          <span className="mx-auto">Tap the number to see how it was made</span>
        )}
      </p>
    </div>
  );
}

/** One per lever: imagine this signal back at the person's own normal. */
export function WhatIfSwitch({
  metric,
  className = "",
}: {
  metric: string;
  className?: string;
}) {
  const whatIf = useContext(Context);
  if (!whatIf) return null;
  const signal = whatIf.table.signals.find((s) => s.metric === metric);
  if (!signal) return null;
  const checked = whatIf.on.has(metric);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`Show ${SCORE_NAME} with ${signal.phrase} at my normal`}
      data-whatif-switch={metric}
      onClick={() => {
        whatIf.toggle(metric);
        // On a phone the number is above the levers. Bring it back so the change is seen.
        const number = document.querySelector("[data-whatif]");
        if (number && number.getBoundingClientRect().top < 0) {
          const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          number.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
        }
      }}
      className={`whatif-switch group flex min-h-11 w-full items-center gap-2.5 text-left text-sm font-medium ${className}`}
    >
      <span className="whatif-track" aria-hidden="true">
        <span className="whatif-thumb" />
      </span>
      At my normal
      {/* The forecast for this one signal on its own. Flipping the switch shows it on the ring, with the "not a promise" line. */}
      <span className="num ml-auto font-normal text-muted" data-forecast={metric}>
        would be {shownScore(whatIf.table.results[metric])}
      </span>
    </button>
  );
}
