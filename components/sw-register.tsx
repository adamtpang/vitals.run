"use client";

import { useEffect } from "react";

// Registers the app-shell service worker. Production only, so dev never serves a stale shell.
// It waits until the page has loaded and settled, so saving the shell never competes with first paint.
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => navigator.serviceWorker.register("/sw.js").catch(() => {}), 3000);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, []);
  return null;
}
