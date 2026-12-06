"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/** Shares this page's link through the phone's share sheet, or copies it where there is none. */
export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      data-share
      className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-card px-6 py-3 font-semibold hover:bg-raised"
      onClick={async () => {
        const url = window.location.href;
        try {
          if (navigator.share) {
            await navigator.share({ title, url });
            return;
          }
          await navigator.clipboard.writeText(url);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          // The person closed the share sheet, or the clipboard is blocked. Nothing to do.
        }
      }}
    >
      {copied ? <Check className="size-4" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
      <span role="status">{copied ? "Link copied" : "Share link"}</span>
    </button>
  );
}
