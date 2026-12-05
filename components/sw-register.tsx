"use client";

import { useEffect } from "react";

const WAKE_EVENTS = ["pointerdown", "keydown", "touchstart", "scroll"] as const;
const IDLE_MS = 8000;

// Registers the app-shell service worker. Production only, so dev never serves a stale shell.
// Saving the shell fetches every demo page, so it waits for the first tap, key or scroll,
// or for eight quiet seconds after load. It never competes with first paint.
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let timer = 0;
    let done = false;
    const register = () => {
      if (done) return;
      done = true;
      stop();
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    };
    const idle = () => {
      timer = window.setTimeout(register, IDLE_MS);
    };
    const stop = () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", idle);
      for (const name of WAKE_EVENTS) window.removeEventListener(name, register);
    };
    for (const name of WAKE_EVENTS) window.addEventListener(name, register, { once: true, passive: true });
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    return stop;
  }, []);
  return null;
}
