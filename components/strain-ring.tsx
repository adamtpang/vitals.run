import type { CSSProperties } from "react";

const R = 84;
const LENGTH = 2 * Math.PI * R;

// Heart Strain as an arc. Rose when strain is high, teal when it is low.
export function StrainRing({ strain, className = "" }: { strain: number; className?: string }) {
  const high = strain >= 50;
  const offset = LENGTH * (1 - strain / 100);
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={`Heart Strain ${strain} out of 100`}
      className={className}
      style={{ "--ring-length": LENGTH } as CSSProperties}
    >
      <circle cx="100" cy="100" r={R} fill="none" strokeWidth="14" className="stroke-line" />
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
        className={`ring-arc ${high ? "stroke-rose" : "stroke-teal"}`}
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
