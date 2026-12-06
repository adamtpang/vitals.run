import type { CSSProperties } from "react";
import { SCORE_NAME, shownScore, strainWord } from "@/lib/strain-bands";

const R = 84;
const LENGTH = 2 * Math.PI * R;
/** The gauge is three quarters of a circle, open at the bottom. */
const SWEEP = 0.75 * LENGTH;
const START = 135;
const angle = (strain: number) => START + (270 * Math.min(100, Math.max(0, strain))) / 100;

const TONE = { Steady: "teal", Raised: "amber", Strained: "rose" } as const;

/** Steady is green, raised is yellow, strained is red. Same bands as the word. The names are older than the colours. */
export function strainTone(strain: number): "rose" | "amber" | "teal" {
  return TONE[strainWord(strain)];
}

const STROKE = { rose: "stroke-bad", amber: "stroke-warn", teal: "stroke-good" } as const;
const FILL = { rose: "fill-bad", amber: "fill-warn", teal: "fill-good" } as const;
export const TONE_TEXT = { rose: "text-bad", amber: "text-warn", teal: "text-good" } as const;

type Props = {
  /** Where the arc ends. */
  strain: number;
  /** The digits to show, when they are still counting toward `strain`. */
  display?: number;
  /** True while this is a what-if, not the night's real number. */
  imagined?: boolean;
  /** One word for the night. With it the ring becomes the open gauge of the Number screen. */
  word?: string;
  className?: string;
};

/** A short mark outside the arc where one band ends and the next begins. */
function BandTick({ at }: { at: number }) {
  const a = (angle(at) * Math.PI) / 180;
  const p = (r: number) => `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
  return <path d={`M${p(94)} L${p(99)}`} strokeWidth="1.5" strokeLinecap="round" className="stroke-muted" opacity="0.7" />;
}

// Recovery as an arc that fills as the number rises, coloured by its band. It takes strain and shows 100 minus it.
export function StrainRing({ strain, display, imagined = false, word, className = "" }: Props) {
  const level = shownScore(strain);
  const shown = display ?? level;
  const tone = strainTone(strain);
  const label = imagined ? `What if: ${SCORE_NAME} ${level} out of 100` : `${SCORE_NAME} ${level} out of 100`;

  if (word === undefined) {
    return (
      <svg viewBox="0 0 200 200" role="img" aria-label={label} className={className} style={{ "--ring-length": LENGTH } as CSSProperties}>
        <circle cx="100" cy="100" r={R} fill="none" strokeWidth="14" className="stroke-track" />
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - level / 100)}
          transform="rotate(-90 100 100)"
          className={`ring-arc ${STROKE[tone]}`}
        />
        <text x="100" y="98" textAnchor="middle" className="num fill-ink text-[52px] font-semibold">
          {shown}
        </text>
        <text x="100" y="124" textAnchor="middle" className="fill-muted text-[13px]">
          {SCORE_NAME}
        </text>
      </svg>
    );
  }

  const filled = `${(SWEEP * level) / 100} ${LENGTH}`;
  const arc = { cx: 100, cy: 100, r: R, fill: "none", strokeLinecap: "round", transform: `rotate(${START} 100 100)` } as const;
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={label} className={`${TONE_TEXT[tone]} ${className}`}>
      <circle {...arc} strokeWidth="12" strokeDasharray={`${SWEEP} ${LENGTH}`} className="stroke-track" />
      <BandTick at={34} />
      <BandTick at={67} />
      {level > 0 && (
        <>
          <circle {...arc} strokeWidth="12" strokeDasharray={filled} className={`gauge-arc gauge-glow ${STROKE[tone]}`} />
          <circle {...arc} strokeWidth="12" strokeDasharray={filled} className={`gauge-arc ${STROKE[tone]}`} />
          <g className="gauge-tip" style={{ transform: `rotate(${angle(level)}deg)` }}>
            <circle cx={100 + R} cy="100" r="3" className="fill-bg" />
          </g>
        </>
      )}
      <text x="100" y="68" textAnchor="middle" className="fill-muted text-[12px]">
        {imagined ? "What if" : SCORE_NAME}
      </text>
      <text x="100" y="126" textAnchor="middle" data-whatif-value className={`num text-[68px] ${imagined ? `font-normal ${FILL[tone]}` : "fill-ink font-semibold"}`}>
        {shown}
      </text>
      {imagined ? (
        <text x="100" y="172" textAnchor="middle" className="fill-muted text-[14px] font-semibold">
          at your normal
        </text>
      ) : (
        <text x="100" y="172" textAnchor="middle" data-state-word className={`text-[15px] font-semibold ${FILL[tone]}`}>
          {word}
        </text>
      )}
    </svg>
  );
}
