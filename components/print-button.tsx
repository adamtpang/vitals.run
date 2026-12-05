"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="cta inline-flex min-h-12 items-center gap-2 rounded-full bg-rose px-6 py-3 font-semibold text-bg">
      <Printer className="size-4" aria-hidden />
      Print or save as PDF
    </button>
  );
}
