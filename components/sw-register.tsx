"use client";

import { useEffect } from "react";

// Registers the app-shell service worker. Production only, so dev never serves a stale shell.
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
