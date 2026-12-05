import type { CSSProperties } from "react";

const R = 84;
const LENGTH = 2 * Math.PI * R;

/** Calm is teal, the middle is amber, strained is coral. */
export function strainTone(strain: number): "rose" | "amber" | "teal" {
  return strain >= 67 ? "rose" : strain >= 34 ? "amber" : "teal";
}

const STROKE = { rose: "stroke-rose", amber: "stroke-amber", teal: "stroke-teal" } as const;

// Heart Strain as an arc, coloured by strainTone.
export function StrainRing({ strain, className = "" }: { strain: number; className?: string }) {
  const offset = LENGTH * (1 - strain / 100);
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={`Heart Strain ${strain} out of 100`}
      className={className}
      style={{ "--ring-length": LENGTH } as CSSProperties}
    >
      <circle cx="100" cy="100" r={R} fill="none" strokeWidth="14" className="stroke-track" />
      <circle
        cx="100"
        cy="100"
        r={R}
        fill="none"
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={LENGTH}
        strokeDashoffset={offset}
        transform="rotate(-90 100 100)"
        className={`ring-arc ${STROKE[strainTone(strain)]}`}
      />
      <text x="100" y="98" textAnchor="middle" className="num fill-ink text-[52px] font-semibold">
        {strain}
      </text>
      <text x="100" y="124" textAnchor="middle" className="fill-muted text-[13px]">
        Heart Strain
      </text>
    </svg>
  );
}
