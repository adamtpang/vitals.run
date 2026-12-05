"use client";

import { useEffect, useState } from "react";
import { dayLabel, weekday } from "@/lib/format";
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

// Four checkboxes a day. Participants save to the server. The demo, and any device that
// cannot reach a store, keeps check-ins on the phone and says so.
export function Checklist({ token, demo, protocol, days, dayNotes }: Props) {
  const [done, setDone] = useState<DoneMap>({});
  const [localOnly, setLocalOnly] = useState(demo);

  useEffect(() => {
    let live = true;
    const local = readLocal(token);
    if (demo) {
      queueMicrotask(() => live && setDone(local));
      return;
    }
    fetch(`/api/checkin?token=${token}&from=${days[0]}&to=${days[days.length - 1]}`)
      .then((res) => (res.ok ? (res.json() as Promise<{ days: DoneMap }>) : Promise.reject(new Error("no store"))))
      .then((body) => live && setDone(body.days))
      .catch(() => {
        if (!live) return;
        setDone(local);
        setLocalOnly(true);
      });
    return () => {
      live = false;
    };
  }, [token, demo, days]);

  function toggle(date: string, itemId: string, value: boolean) {
    const next = { ...done, [date]: { ...done[date], [itemId]: value } };
    setDone(next);
    localStorage.setItem(storageKey(token), JSON.stringify(next));
    if (demo) return;
    fetch("/api/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, date, itemId, done: value }),
    })
      .then((res) => {
        if (!res.ok) setLocalOnly(true);
      })
      .catch(() => setLocalOnly(true));
  }

  return (
    <div>
      <div className="grid gap-4 xl:grid-cols-3">
        {days.map((date, i) => {
          const percent = adherencePercent(protocol, done[date] ?? {});
          return (
            <section key={date} className="rounded-2xl border border-line bg-card p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-lg font-semibold">
                  {weekday(date)}, {dayLabel(date)}
                </h3>
                <span className={`num text-sm font-medium ${percent === 100 ? "text-teal" : "text-muted"}`}>
                  {percent}%
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">{dayNotes[i]}</p>
              <ul className="mt-4 flex flex-col gap-1">
                {protocol.map((action) => {
                  const id = `${date}-${action.id}`;
                  return (
                    <li key={action.id}>
                      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3 py-1">
                        <input
                          id={id}
                          type="checkbox"
                          checked={done[date]?.[action.id] ?? false}
                          onChange={(event) => toggle(date, action.id, event.target.checked)}
                          className="size-5 shrink-0 accent-teal"
                        />
                        <span>{action.line}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      {localOnly && (
        <p className="mt-3 text-xs text-muted" role="status">
          Saved on this phone only.
        </p>
      )}
    </div>
  );
}
