"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

// Remembers the last private band link opened on this phone, so the site can take the wearer straight back.
// It is kept in this browser only. Nothing is sent anywhere, and "Forget it" clears it.
const BAND_KEY = "vitals:band";
const BAND_EVENT = "vitals:band-change";
const TOKEN_RE = /^[a-f0-9]{64}$/;

function readBand(): string | null {
  try {
    const token = window.localStorage.getItem(BAND_KEY);
    return token && TOKEN_RE.test(token) ? token : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(BAND_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(BAND_EVENT, onChange);
  };
}

/** The remembered band token, or null. Null on the server and on a phone that never opened a link. */
function useBand(): string | null {
  return useSyncExternalStore(subscribe, readBand, () => null);
}

/** Put on a wearer's own screens. Only an active link ever renders it. */
export function RememberBand({ token }: { token: string }) {
  useEffect(() => {
    if (!TOKEN_RE.test(token)) return;
    try {
      window.localStorage.setItem(BAND_KEY, token);
      window.dispatchEvent(new Event(BAND_EVENT));
    } catch {
      // Private browsing can block storage. The link itself still works.
    }
  }, [token]);
  return null;
}

/** The second button on the landing page. "Open your band" until this phone has opened one. */
export function BandDoor({ className }: { className: string }) {
  const token = useBand();
  return (
    <Link href={token ? `/p/${token}` : "/link"} data-cta data-band-door={token ? "back" : "open"} className={className}>
      {token ? "Back to your band" : "Open your band"}
    </Link>
  );
}

/** On the link page: a way straight back, and a way to forget the band on a shared phone. */
export function BandReturn() {
  const token = useBand();
  if (!token) return null;
  return (
    <div className="surface mt-8 rounded-2xl p-5" data-band-return>
      <p className="text-sm text-muted">This phone opened a band before.</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href={`/p/${token}`} className="cta inline-flex min-h-12 items-center rounded-full bg-rose px-6 font-semibold text-bg hover:brightness-110">
          Back to your band
        </Link>
        <button
          type="button"
          className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4 hover:text-ink"
          onClick={() => {
            try {
              window.localStorage.removeItem(BAND_KEY);
            } catch {
              // Nothing stored, nothing to clear.
            }
            window.dispatchEvent(new Event(BAND_EVENT));
          }}
        >
          Forget it on this phone
        </button>
      </div>
    </div>
  );
}
