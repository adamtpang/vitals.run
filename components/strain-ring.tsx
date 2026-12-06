import type { CSSProperties } from "react";
import { strainWord } from "@/lib/strain-bands";

const R = 84;
const LENGTH = 2 * Math.PI * R;

const TONE = { Steady: "teal", Raised: "amber", Strained: "rose" } as const;

/** Steady is teal, raised is amber, strained is coral. Same bands as the word. */
export function strainTone(strain: number): "rose" | "amber" | "teal" {
  return TONE[strainWord(strain)];
}

const STROKE = {
  rose: "stroke-rose",
  amber: "stroke-amber",
  teal: "stroke-teal",
} as const;
const FILL = {
  rose: "fill-rose",
  amber: "fill-amber",
  teal: "fill-teal",
} as const;

type Props = {
  /** Where the arc ends. */
  strain: number;
  /** The digits to show, when they are still counting toward `strain`. */
  display?: number;
  /** True while this is a what-if, not the night's real number. */
  imagined?: boolean;
  /** One word for the night, shown under the number. Without it the ring keeps its plain label. */
  word?: string;
  className?: string;
};

// Heart Strain as an arc, coloured by strainTone.
export function StrainRing({
  strain,
  display,
  imagined = false,
  word,
  className = "",
}: Props) {
  const offset = LENGTH * (1 - strain / 100);
  const shown = display ?? strain;
  const tone = strainTone(strain);
  const big = word !== undefined;
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={
        imagined
          ? `What if: Heart Strain ${strain} out of 100`
          : `Heart Strain ${strain} out of 100`
      }
      className={className}
      style={{ "--ring-length": LENGTH } as CSSProperties}
    >
      <circle
        cx="100"
        cy="100"
        r={R}
        fill="none"
        strokeWidth="14"
        className="stroke-track"
      />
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
        className={`ring-arc ${STROKE[tone]}`}
      />
      {big ? (
        <>
          <text
            x="100"
            y="66"
            textAnchor="middle"
            className="fill-muted text-[12px]"
          >
            {imagined ? "What if" : "Heart Strain"}
          </text>
          <text
            x="100"
            y="122"
            textAnchor="middle"
            data-whatif-value
            className={`num text-[68px] ${imagined ? `font-normal ${FILL[tone]}` : "fill-ink font-semibold"}`}
          >
            {shown}
          </text>
          {imagined ? (
            <text
              x="100"
              y="146"
              textAnchor="middle"
              className="fill-muted text-[14px] font-semibold"
            >
              at your normal
            </text>
          ) : (
            <text
              x="100"
              y="146"
              textAnchor="middle"
              data-state-word
              className={`text-[14px] font-semibold ${FILL[tone]}`}
            >
              {word}
            </text>
          )}
        </>
      ) : (
        <>
          <text
            x="100"
            y="98"
            textAnchor="middle"
            className="num fill-ink text-[52px] font-semibold"
          >
            {shown}
          </text>
          <text
            x="100"
            y="124"
            textAnchor="middle"
            className="fill-muted text-[13px]"
          >
            Heart Strain
          </text>
        </>
      )}
    </svg>
  );
}
