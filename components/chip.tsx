import type { ReactNode } from "react";

const TONES = {
  quiet: "border-line text-muted",
  rose: "border-rose/40 bg-rose-soft text-rose",
  teal: "border-teal/40 bg-teal-soft text-teal",
  amber: "border-amber/40 text-amber",
} as const;

export function Chip({ children, tone = "quiet" }: { children: ReactNode; tone?: keyof typeof TONES }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${TONES[tone]}`}>
      {children}
    </span>
  );
}
