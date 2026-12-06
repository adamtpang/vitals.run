"use client";

import { useState } from "react";

const KEY = "vitals:admin";

const WHY: Record<string, string> = {
  "alerts-off": "Alerts are off in this build. The VAPID keys are not set.",
  "no-store": "There is nowhere to keep subscriptions. The KV store is not set.",
  "no-subscription": "No phone has turned on hard-night alerts from the demo profile yet.",
  "push-failed": "The push service did not accept it.",
};

// The presenter's on-cue control. The admin token stays in sessionStorage only.
export function CueButton() {
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("");

  async function send() {
    const secret = token || sessionStorage.getItem(KEY) || "";
    if (!secret) {
      setStatus("Enter the admin token first.");
      return;
    }
    sessionStorage.setItem(KEY, secret);
    setStatus("Sending");
    try {
      const res = await fetch("/api/alerts/demo", { method: "POST", headers: { Authorization: `Bearer ${secret}` } });
      if (!res.ok) {
        setStatus("Not sent.");
        return;
      }
      const body = (await res.json()) as { sent: boolean; reason?: string; delivered?: number };
      if (body.sent) setStatus(`Sent to ${body.delivered ?? 1} ${body.delivered === 1 || body.delivered === undefined ? "phone" : "phones"}.`);
      else setStatus(`Not sent. ${WHY[body.reason ?? ""] ?? "The push service did not accept it."}`);
    } catch {
      setStatus("Not sent.");
    }
  }

  return (
    <div className="mt-8 flex flex-col gap-4">
      <label htmlFor="admin-token" className="text-sm font-medium">
        Admin token
      </label>
      <input
        id="admin-token"
        type="password"
        value={token}
        onChange={(event) => setToken(event.target.value)}
        autoComplete="off"
        className="rounded-xl border border-line bg-card px-4 py-3 text-base text-ink focus:border-rose focus:outline-none"
      />
      <button
        type="button"
        onClick={send}
        className="self-start rounded-full bg-rose px-6 py-3 font-semibold text-bg transition hover:brightness-110"
      >
        Send the check-in
      </button>
      <p role="status" className="min-h-5 text-sm text-muted">
        {status}
      </p>
    </div>
  );
}
