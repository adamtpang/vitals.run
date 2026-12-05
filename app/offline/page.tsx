import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";
import { RetryButton } from "@/components/retry-button";

export const metadata: Metadata = { title: "Offline | Vitals", robots: { index: false, follow: false } };

// Shown by the service worker when a page was never saved on this phone and there is no connection.
export default function Offline() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-5 pt-20 pb-16 text-center" data-offline>
      <span className="grid size-16 place-items-center rounded-full bg-raised text-amber">
        <WifiOff className="size-7" aria-hidden />
      </span>
      <svg viewBox="0 0 240 40" className="mt-8 w-56" aria-hidden>
        <path d="M0 20h70l8-14 10 28 9-20 6 6h137" fill="none" className="stroke-track" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h1 className="display mt-8 text-4xl">You are offline</h1>
      <p className="mt-3 text-lg text-muted">
        This page was not saved on this phone. The demo score, the 48-hour checklist, the room and the waveform still open
        without a connection.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <RetryButton />
        <Link href="/demo" className="inline-flex min-h-12 items-center rounded-full border border-line px-6 py-3 font-semibold hover:border-ink">
          Open the demo profile
        </Link>
      </div>
      <p className="mt-6 text-sm text-muted">Check-ins you make offline stay on this phone.</p>
    </main>
  );
}
