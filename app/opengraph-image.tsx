import { ImageResponse } from "next/og";
import { getFixtureProfile } from "@/lib/profile";
import { SCORE_NAME, shownScore, shownWord, strainWord } from "@/lib/strain-bands";

// The picture a pasted vitals.run link shows. The number is the saved real night the demo opens on, never typed in.
export const alt = "Vitals: heart disease takes years, start tonight. A Heart Recovery gauge from one real night on a Sensor Bio band.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#121110";
const IVORY = "#f7f3f0";
const QUIET = "#b5a899";
const ORANGE = "#ff7140";
const TRACK = "#2c2826";
const BAND = { Steady: "#4fd58a", Raised: "#f2c14b", Strained: "#ff6257" } as const;

const C = 180;
const R = 150;

/** An arc of the gauge, clockwise from the lower left, as an SVG path. */
function arc(fromShare: number, toShare: number): string {
  const at = (share: number) => {
    const a = ((135 + 270 * share) * Math.PI) / 180;
    return `${(C + R * Math.cos(a)).toFixed(1)} ${(C + R * Math.sin(a)).toFixed(1)}`;
  };
  const large = (toShare - fromShare) * 270 > 180 ? 1 : 0;
  return `M${at(fromShare)} A${R} ${R} 0 ${large} 1 ${at(toShare)}`;
}

export default async function Image() {
  const strain = getFixtureProfile().morning.score.heartStrain;
  const word = strainWord(strain);
  const tone = BAND[word];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", background: INK, color: IVORY, padding: "64px 72px" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 660 }}>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: -0.5 }}>Vitals</div>
          <div style={{ display: "flex", marginTop: 56, fontSize: 22, letterSpacing: 2, color: ORANGE }}>THE WORLD&apos;S #1 KILLER</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 14, fontSize: 76, lineHeight: 1.04, fontWeight: 700, letterSpacing: -2 }}>
            <span>Heart disease takes years.</span>
            <span>Start tonight.</span>
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 28, lineHeight: 1.35, color: QUIET }}>
            See what is straining your heart, from the Sensor Bio band you already wear.
          </div>
          <div style={{ display: "flex", marginTop: 40, fontSize: 24, color: IVORY }}>vitals.run</div>
        </div>

        <div style={{ display: "flex", position: "relative", width: 360, height: 360 }}>
          <svg width="360" height="360" viewBox="0 0 360 360">
            <path d={arc(0, 1)} fill="none" stroke={TRACK} strokeWidth="24" strokeLinecap="round" />
            <path d={arc(0, Math.max(0.01, shownScore(strain) / 100))} fill="none" stroke={tone} strokeWidth="24" strokeLinecap="round" />
          </svg>
          <div style={{ position: "absolute", top: 0, left: 0, width: 360, height: 360, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ display: "flex", fontSize: 22, color: QUIET }}>{SCORE_NAME}</div>
            <div style={{ display: "flex", fontSize: 128, fontWeight: 700, lineHeight: 1, letterSpacing: -4 }}>{shownScore(strain)}</div>
            <div style={{ display: "flex", marginTop: 6, fontSize: 28, fontWeight: 700, color: tone }}>{shownWord(strain)}</div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
