"use client";

import { useRef, type ReactNode } from "react";
import { MessageCircle, X } from "lucide-react";

/**
 * The coach opens from the number screen as a bottom sheet, so the app keeps its three tabs.
 * A native dialog: focus is trapped, Escape closes it, and a tap on the dimmed page closes it.
 */
export function CoachDrawer({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        data-coach-open
        aria-haspopup="dialog"
        className="number-button mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line px-6 font-semibold hover:border-ink"
        onClick={() => ref.current?.showModal()}
      >
        <MessageCircle className="size-4" aria-hidden />
        Ask the coach
      </button>
      <dialog
        ref={ref}
        data-coach
        aria-labelledby="coach-title"
        className="sheet sheet-paper text-left"
        onClick={(event) => {
          if (event.target === ref.current) ref.current?.close();
        }}
      >
        <div className="relative px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-8">
          <button
            type="button"
            aria-label="Close"
            className="absolute top-3 right-3 grid size-11 place-items-center rounded-full text-muted hover:text-ink"
            onClick={() => ref.current?.close()}
          >
            <X className="size-5" aria-hidden />
          </button>
          <p className="text-xs font-semibold tracking-[0.08em] text-teal uppercase">Coach</p>
          <h2 id="coach-title" className="display mt-2 pr-10 text-2xl leading-tight font-semibold sm:text-3xl">
            Ask about your number
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">Why you got it, what would move it, and the studies behind it. Wellness only.</p>
          {children}
        </div>
      </dialog>
    </>
  );
}
