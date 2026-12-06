import { nightRead, type AreaRead } from "@/lib/areas";
import type { NightScore } from "@/lib/score";
import { STRAIN_BANDS, shownScore, shownWord } from "@/lib/strain-bands";

const lower = (label: string) => label.toLowerCase().replace("hrv", "HRV");

// Left to right is low to strong, so the bands are drawn in reverse of how strain counts them.
const SCALE_BANDS = [...STRAIN_BANDS].reverse();

/** Which way is good, and where this number sits. Three bands, the same ones the ring and the word use. */
export function StrainScale({ strain }: { strain: number }) {
  const at = Math.min(100, Math.max(0, shownScore(strain)));
  return (
    <div className="mt-4 w-full max-w-xs" data-strain-scale>
      <div className="relative" aria-hidden>
        <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
          {SCALE_BANDS.map((band) => (
            <span key={band.word} className={`h-full ${band.fill}`} style={{ flexGrow: band.to - band.from + 1 }} />
          ))}
        </div>
        <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg bg-ink" style={{ left: `${at}%` }} />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted" aria-hidden>
        {SCALE_BANDS.map((band) => (
          <span key={band.word}>{shownWord(band.from)}</span>
        ))}
      </div>
      <p className="mt-1 text-xs font-medium text-ink">Higher is better. 100 is a night at your normal or better.</p>
    </div>
  );
}

function Row({ tone, title, areas, empty }: { tone: "good" | "bad"; title: string; areas: AreaRead[]; empty: string }) {
  return (
    <div className="flex gap-3" data-night-row={tone}>
      <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${tone === "good" ? "bg-good" : "bg-bad"}`} aria-hidden />
      <p className="min-w-0 text-sm leading-snug">
        <span className="font-semibold">{title}</span>
        <span className="block text-muted">
          {areas.length === 0
            ? empty
            : areas.map((area, i) => (
                <span key={area.id}>
                  {i > 0 && ". "}
                  <span className="text-ink">{area.label}</span>: {area.signals.map((s) => lower(s.label)).join(", ")}
                </span>
              ))}
        </span>
      </p>
    </div>
  );
}

// What held up last night and what did not, by area. Read against this band's own normal, one night only.
export function NightRead({ score }: { score: NightScore }) {
  const read = nightRead(score);
  return (
    <section className="mb-6 flex flex-col gap-3 border-b border-line pb-6" aria-label="How this night went" data-night-read>
      <Row tone="good" title="Working for you" areas={read.strengths} empty="Nothing held at your normal this night." />
      <Row tone="bad" title="Working against you" areas={read.weak} empty="Nothing was off your normal this night." />
    </section>
  );
}
