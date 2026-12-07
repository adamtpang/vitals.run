import { BeatView } from "@/components/beat-view";
import { citation, shortRef } from "@/lib/citations";
import { clockLabel, dayLabel } from "@/lib/format";
import type { Profile } from "@/lib/profile";
import { SIGNAL_UNIT as UNIT, showSignal as show } from "@/lib/forecast";
import { LEVER_WHY } from "@/lib/lever-copy";
import { METRICS, type MetricId } from "@/lib/score";
import { SCORE_NAME, shownScore } from "@/lib/strain-bands";

/**
 * What is inside the sheet behind the number: every signal that went into it, this band's own normal,
 * how far the night sat from that normal, and the study that sets how much the signal counts.
 */
export function HowMade({ profile }: { profile: Profile }) {
  const { score, date, baseline } = profile.morning;
  const day = profile.days.find((d) => d.date === date);
  const rows = (Object.keys(score.z) as MetricId[])
    .map((metric) => {
      const base = baseline[metric];
      const value = day?.[metric as "rhr" | "hrv" | "resp" | "steps"];
      const source = citation(METRICS[metric].citationId);
      return {
        metric,
        value,
        normal: base ? (METRICS[metric].log ? Math.exp(base.b) : base.b) : undefined,
        z: score.z[metric] as number,
        weight: score.weights[metric] as number,
        source,
      };
    })
    .sort((a, b) => b.z * b.weight - a.z * a.weight);
  const live = profile.source === "live" && profile.syncedAt;

  return (
    <div data-how-body>
      <p className="text-xs font-semibold tracking-[0.08em] text-ember uppercase">How this number was made</p>
      <h2 id="how-title" className="display mt-2 pr-10 text-2xl leading-tight font-semibold text-ivory sm:text-3xl">
        {SCORE_NAME} <span className="num">{shownScore(score.heartStrain)}</span>, {dayLabel(date)}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ivory/80">
        Each signal is compared with this band&apos;s own normal. The further it sits on the wrong side, the more it takes off.
        How much each signal counts comes from a published study.
      </p>

      <ol className="mt-5 flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row.metric} data-how-row={row.metric} className="rounded-2xl border border-ivory/15 p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-semibold text-ivory">
                {METRICS[row.metric].label}
                <span className="num ml-2 text-xs font-normal text-ivory/60" data-how-endpoint>
                  {row.metric === "steps" ? "Sensor Bio /v1/step/details" : "Sensor Bio /v1/sleep"}
                </span>
              </h3>
              <span className="num text-sm text-ivory/80">counts {Math.round(row.weight * 100)}%</span>
            </div>
            <p className="mt-1 text-sm text-ivory/80">
              {row.value !== undefined && (
                <>
                  <span className="num font-semibold text-ivory">{show(row.metric, row.value)}</span> {UNIT[row.metric]}
                </>
              )}
              {row.normal !== undefined && (
                <>
                  , your normal <span className="num">{show(row.metric, row.normal)}</span>
                </>
              )}
            </p>
            <span className="mt-3 block h-2 overflow-hidden rounded-full bg-ivory/15" aria-hidden="true">
              <span className={`block h-full rounded-full ${row.z > 0 ? "bg-ember" : "bg-ivory/40"}`} style={{ width: `${Math.max(3, (row.z / 3) * 100)}%` }} />
            </span>
            <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-ivory/80">
              <span className="num">{row.z > 0 ? `${row.z.toFixed(1)}x your usual night-to-night swing, the wrong way` : "At or better than your normal"}</span>
              <a href={row.source.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ivory">
                {shortRef(row.source)} · {row.source.hrLabel}
              </a>
            </p>
            {row.z > 0 && (
              <p className="text-sm leading-relaxed text-ivory/80" data-how-why>
                {LEVER_WHY[row.metric]}
              </p>
            )}
            {row.metric === "hrv" && profile.beats && profile.beats.hard.night === date && <BeatView pair={profile.beats} />}
          </li>
        ))}
      </ol>

      <p className="mt-5 text-sm leading-relaxed text-ivory/80" data-how-source>
        {live
          ? `Read from ${profile.device} at ${clockLabel(profile.syncedAt as string)}. Daily summaries only, read-only.`
          : `One real week from one ${profile.device} band, saved with the app.`}{" "}
        {SCORE_NAME} is 100 minus the weighted sum, so 100 is a night at your normal or better. The scale is ours, not a published risk score, and not a
        diagnosis.
      </p>
    </div>
  );
}
