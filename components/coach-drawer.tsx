"use client";

import { useRef, type ReactNode } from "react";
import { ArrowUp, X } from "lucide-react";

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
        aria-label="Ask the coach"
        className="mt-4 flex min-h-14 w-full cursor-text items-center gap-3 rounded-full border border-ink/25 bg-white py-1.5 pr-1.5 pl-5 text-left text-muted hover:border-ink"
        onClick={() => {
          ref.current?.showModal();
          ref.current?.querySelector<HTMLInputElement>("#coach-question")?.focus();
        }}
      >
        <span className="min-w-0 flex-1 truncate">Ask the coach about your heart</span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-rose text-bg" aria-hidden="true">
          <ArrowUp className="size-5" strokeWidth={2.6} />
        </span>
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
          <h2 id="coach-title" className="display pr-10 text-2xl leading-tight font-semibold sm:text-3xl">
            Ask about your number
          </h2>
          {children}
        </div>
      </dialog>
    </>
  );
}
