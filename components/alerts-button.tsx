"use client";

import { useEffect, useState } from "react";
import { BellOff, BellRing, Check } from "lucide-react";

type State = "checking" | "ready" | "working" | "on" | "off" | "denied" | "needs-install" | "unsupported" | "error";

const NOTE: Record<Exclude<State, "checking" | "ready" | "working" | "on">, string> = {
  off: "Alerts are off in this build.",
  denied: "Alerts are blocked for Vitals on this phone. Allow notifications for Vitals in Settings, then come back here.",
  "needs-install":
    "On iPhone, alerts need the Home Screen app. Tap Share, then Add to Home Screen, then open Vitals from there. iOS 16.4 or newer.",
  unsupported: "This browser cannot receive alerts. Open Vitals in Safari or Chrome.",
  error: "That did not work. Check your connection and try again.",
};

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const padded = base64url.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (base64url.length % 4)) % 4);
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const installed = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

async function save(token: string, subscription: PushSubscription): Promise<number> {
  const res = await fetch("/api/push", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, subscription: subscription.toJSON() }),
  });
  return res.status;
}

// "Turn on strain alerts". One tap asks for permission, subscribes this phone, and saves the subscription
// under the link token. Every state that stops it says why in plain words.
export function AlertsButton({ token }: { token: string }) {
  const [state, setState] = useState<State>("checking");
  const [publicKey, setPublicKey] = useState("");

  useEffect(() => {
    let live = true;
    (async () => {
      let next: State;
      let key = "";
      try {
        if (!supported()) {
          next = isIphone() && !installed() ? "needs-install" : "unsupported";
        } else {
          const status = (await (await fetch("/api/push")).json()) as { enabled: boolean; publicKey: string | null };
          key = status.publicKey ?? "";
          if (!status.enabled || !key) next = "off";
          else if (Notification.permission === "denied") next = "denied";
          else {
            const registration = await navigator.serviceWorker.getRegistration();
            const existing = await registration?.pushManager.getSubscription();
            // A phone that already said yes is saved again, in case the server lost it.
            next = existing && Notification.permission === "granted" && (await save(token, existing)) === 200 ? "on" : "ready";
          }
        }
      } catch {
        next = supported() ? "error" : "unsupported";
      }
      if (!live) return;
      setPublicKey(key);
      setState(next);
    })();
    return () => {
      live = false;
    };
  }, [token]);

  async function turnOn() {
    setState("working");
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "ready");
        return;
      }
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) }));
      const status = await save(token, subscription);
      setState(status === 200 ? "on" : status === 503 ? "off" : "error");
    } catch {
      setState(Notification.permission === "denied" ? "denied" : "error");
    }
  }

  const canTap = state === "ready" || state === "error";
  const showButton = state === "checking" || state === "ready" || state === "working" || state === "error";

  return (
    <div className="mt-3" data-alerts data-alerts-state={state}>
      {showButton && (
        <button
          type="button"
          onClick={turnOn}
          disabled={!canTap}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line bg-white/[0.03] px-6 font-semibold text-ink hover:bg-white/[0.08] disabled:opacity-70"
        >
          <BellRing className="size-4" aria-hidden />
          {state === "working" ? "Turning on" : "Turn on strain alerts"}
        </button>
      )}
      {state === "on" && (
        <p className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-teal/40 bg-teal-soft px-6 font-semibold text-teal">
          <Check className="size-4" aria-hidden />
          Strain alerts are on for this phone
        </p>
      )}
      <p role="status" className="mt-2 text-xs leading-relaxed text-muted">
        {state === "checking" || state === "ready" || state === "working" ? (
          "One calm nudge after a hard night. Never more than one a day."
        ) : state === "on" ? (
          "One calm nudge after a hard night. Never more than one a day."
        ) : (
          <span className="inline-flex items-start gap-1.5 text-left">
            {state !== "error" && <BellOff className="mt-0.5 size-3.5 shrink-0" aria-hidden />}
            {NOTE[state]}
          </span>
        )}
      </p>
    </div>
  );
}
