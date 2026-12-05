"use client";

import { RotateCw } from "lucide-react";

export function RetryButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="cta inline-flex min-h-12 items-center gap-2 rounded-full bg-rose px-6 py-3 font-semibold text-bg"
    >
      <RotateCw className="size-4" aria-hidden />
      Try again
    </button>
  );
}
