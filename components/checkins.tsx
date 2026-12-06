"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { lastDays, localDay, type DoneMap } from "@/lib/plan-progress";

type Saved = "server" | "phone" | null;
type Checkins = { done: DoneMap; saved: Saved; today: string | null; toggle: (itemId: string, value: boolean) => void };

const CheckinsContext = createContext<Checkins>({ done: {}, saved: null, today: null, toggle: () => {} });

const storageKey = (token: string) => `vitals:checkins:${token}`;
/** How far back check-ins are read, so the day the plan started is still found. */
const HISTORY_DAYS = 120;

function readLocal(token: string): DoneMap {
  try {
    return JSON.parse(localStorage.getItem(storageKey(token)) ?? "{}") as DoneMap;
  } catch {
    return {};
  }
}

// One store of check-ins for the Plan screen. Participants save to the server, and the label says "Saved" once it answers.
// The demo is one public link shared by every visitor, so it keeps check-ins on the phone. So does any device that
// cannot reach the store. A tick always lands on the day it is where the person is.
export function CheckinsProvider({ token, demo, children }: { token: string; demo: boolean; children: ReactNode }) {
  const [done, setDone] = useState<DoneMap>({});
  const [saved, setSaved] = useState<Saved>(demo ? "phone" : null);
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    const now = localDay(new Date());
    const local = readLocal(token);
    queueMicrotask(() => live && setToday(now));
    if (demo) {
      queueMicrotask(() => live && setDone(local));
      return () => {
        live = false;
      };
    }
    fetch(`/api/checkin?token=${token}&from=${lastDays(now, HISTORY_DAYS)[0]}&to=${now}`)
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
  }, [token, demo]);

  function toggle(itemId: string, value: boolean) {
    const date = localDay(new Date());
    const next = { ...done, [date]: { ...done[date], [itemId]: value } };
    setDone(next);
    setToday(date);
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

  return <CheckinsContext.Provider value={{ done, saved, today, toggle }}>{children}</CheckinsContext.Provider>;
}

export function useCheckins(): Checkins {
  return useContext(CheckinsContext);
}
