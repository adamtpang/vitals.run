"use client";

import { useEffect, useRef, useState } from "react";
import { CloudCheck, CloudOff } from "lucide-react";
import { dayLabel, shortWeekday, weekday } from "@/lib/format";
import { adherencePercent, type Action } from "@/lib/protocol";

type DoneMap = Record<string, Record<string, boolean>>;

const storageKey = (token: string) => `vitals:checkins:${token}`;

function readLocal(token: string): DoneMap {
  try {
    return JSON.parse(localStorage.getItem(storageKey(token)) ?? "{}") as DoneMap;
  } catch {
    return {};
  }
}

type Props = { token: string; demo: boolean; protocol: Action[]; days: readonly string[]; dayNotes: string[] };

// Four checkboxes a day. Participants save to the server store, and the label says "Saved" once it answers.
// The demo is one public link shared by every visitor, so it keeps check-ins on the phone.
// So does any device that cannot reach the store. Both say so.
// On a phone the days are a swipeable row with day tabs. On a wide screen all three sit side by side.
export function Checklist({ token, demo, protocol, days, dayNotes }: Props) {
  const [done, setDone] = useState<DoneMap>({});
  const [saved, setSaved] = useState<"server" | "phone" | null>(demo ? "phone" : null);
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    const local = readLocal(token);
    if (demo) {
      queueMicrotask(() => live && setDone(local));
      return;
    }
    fetch(`/api/checkin?token=${token}&from=${days[0]}&to=${days[days.length - 1]}`)
      .then((res) => (res.ok ? (res.json() as Promise<{ days: DoneMap }>) : Promise.reject(new Error("no store"))))
      .then((body) => {
        if (!live) return;
        setDone(body.days);
        setSaved("server");
      })
      .catch(() => {
        if (!live) return;
        setDone(local);
        setSaved("phone");
      });
    return () => {
      live = false;
    };
  }, [token, demo, days]);

  function toggle(date: string, itemId: string, value: boolean) {
    const next = { ...done, [date]: { ...done[date], [itemId]: value } };
    setDone(next);
    navigator.vibrate?.(value ? 12 : 6);
    localStorage.setItem(storageKey(token), JSON.stringify(next));
    if (demo) return;
    fetch("/api/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, date, itemId, done: value }),
    })
      .then((res) => setSaved(res.ok ? "server" : "phone"))
      .catch(() => setSaved("phone"));
  }

  function showDay(index: number) {
    const panel = track.current?.children[index] as HTMLElement | undefined;
    if (!panel || !track.current) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current.scrollTo({ left: panel.offsetLeft - track.current.offsetLeft, behavior: calm ? "auto" : "smooth" });
    setActive(index);
  }

  function onScroll() {
    const el = track.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const index = Math.round((el.scrollLeft / (el.scrollWidth - el.clientWidth)) * (days.length - 1));
    if (index !== active) setActive(index);
  }

  const percents = days.map((date) => adherencePercent(protocol, done[date] ?? {}));

  return (
    <div>
      <div className="mb-4 grid grid-cols-3 gap-2 xl:hidden" role="group" aria-label="Choose a day">
        {days.map((date, i) => (
          <button
            key={date}
            type="button"
            onClick={() => showDay(i)}
            aria-pressed={active === i}
            className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border px-2 py-2 ${
              active === i ? "border-rose/50 bg-rose-soft text-ink" : "border-line bg-card text-muted"
            }`}
          >
            <span className="text-sm font-semibold">{shortWeekday(date)}</span>
            <span className={`num text-xs ${percents[i] === 100 ? "text-teal" : ""}`}>{percents[i]}%</span>
          </button>
        ))}
      </div>

      <div
        ref={track}
        onScroll={onScroll}
        className="day-track flex snap-x snap-mandatory gap-4 overflow-x-auto xl:grid xl:grid-cols-3 xl:overflow-visible"
      >
        {days.map((date, i) => {
          const percent = percents[i];
          return (
            <section key={date} className="surface w-full shrink-0 snap-center rounded-3xl p-5 xl:w-auto xl:p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-xl font-semibold tracking-tight">
                  {weekday(date)}, {dayLabel(date)}
                </h3>
                <span className={`num text-lg font-semibold ${percent === 100 ? "text-teal" : "text-muted"}`}>{percent}%</span>
              </div>
              <p className="mt-1 text-sm text-muted">{dayNotes[i]}</p>
              <span className="mt-4 block h-1.5 overflow-hidden rounded-full bg-track" aria-hidden>
                <span className="day-fill block h-full w-full rounded-full bg-teal" style={{ transform: `scaleX(${percent / 100})` }} />
              </span>
              <ul className="mt-5 flex flex-col gap-2.5">
                {protocol.map((action) => {
                  const id = `${date}-${action.id}`;
                  return (
                    <li key={action.id}>
                      <label
                        htmlFor={id}
                        className="check-row flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border border-line bg-raised px-4 py-3 has-[:checked]:border-teal/40 has-[:checked]:bg-teal-soft"
                      >
                        <span className="relative grid size-8 shrink-0 place-items-center">
                          <input
                            id={id}
                            type="checkbox"
                            checked={done[date]?.[action.id] ?? false}
                            onChange={(event) => toggle(date, action.id, event.target.checked)}
                            className="check-box peer size-8 cursor-pointer appearance-none rounded-xl border-2 border-muted/60 bg-bg checked:border-teal checked:bg-teal"
                          />
                          <svg viewBox="0 0 24 24" className="check-mark pointer-events-none absolute size-5" fill="none" aria-hidden>
                            <path d="M5 12.5l4.5 4.5L19 7.5" className="stroke-bg" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <span className="text-base leading-snug font-medium">{action.line}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <p className={`mt-4 text-sm ${percent === 100 ? "text-teal" : "text-muted"}`} aria-live="polite">
                {percent === 100 ? "Day complete. Wear the band tonight." : `${protocol.filter((a) => done[date]?.[a.id]).length} of ${protocol.length} done`}
              </p>
            </section>
          );
        })}
      </div>
      {saved && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-muted" role="status" data-save-state={saved}>
          {saved === "server" ? <CloudCheck className="size-3.5 text-teal" aria-hidden /> : <CloudOff className="size-3.5" aria-hidden />}
          {saved === "server" ? "Saved" : "Saved on this phone only."}
        </p>
      )}
    </div>
  );
}
