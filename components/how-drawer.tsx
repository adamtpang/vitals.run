"use client";

import { useRef, type ReactNode } from "react";
import { X } from "lucide-react";

/**
 * The number is the button. It opens a bottom sheet that shows how the number was made.
 * A native dialog: focus is trapped, Escape closes it, and a tap on the dimmed page closes it.
 */
export function HowDrawer({ label, trigger, children, onOpen }: { label: string; trigger: ReactNode; children: ReactNode; onOpen?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        data-how-open
        aria-haspopup="dialog"
        aria-label={label}
        className="number-button rounded-full"
        onClick={() => {
          onOpen?.();
          ref.current?.showModal();
        }}
      >
        {trigger}
      </button>
      <dialog
        ref={ref}
        data-how
        aria-labelledby="how-title"
        className="sheet text-left"
        onClick={(event) => {
          if (event.target === ref.current) ref.current?.close();
        }}
      >
        <div className="relative px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-8">
          <button
            type="button"
            aria-label="Close"
            className="absolute top-3 right-3 grid size-11 place-items-center rounded-full text-ivory/70 hover:text-ivory"
            onClick={() => ref.current?.close()}
          >
            <X className="size-5" aria-hidden />
          </button>
          {children}
        </div>
      </dialog>
    </>
  );
}
