import { shortWeekday } from "@/lib/format";
import { strainWord } from "@/lib/strain-bands";

const DOT = { Steady: "fill-good stroke-good", Raised: "fill-warn stroke-warn", Strained: "fill-bad stroke-bad" } as const;

export type ChartPoint = { date: string; value: number | undefined; pending?: boolean };

const W = 360;
const PAD_X = 26;

function xAt(i: number, n: number): number {
  return PAD_X + (i * (W - 2 * PAD_X)) / Math.max(1, n - 1);
}

type Props = {
  title: string;
  points: ChartPoint[];
  crash: readonly string[];
  experiment: readonly string[];
  height?: number;
  min?: number;
  max?: number;
  baseline?: number;
  main?: boolean;
  /** The values are Heart Recovery (100 minus strain), so each dot takes its band's colour. */
  status?: boolean;
};

// One line over the same days. A day with no sync yet gets a faint ring and no value.
export function TrendChart({ title, points, crash, experiment, height = 200, min, max, baseline, main, status }: Props) {
  const fillId = `trend-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  const values = points.map((p) => p.value).filter((v): v is number => v !== undefined);
  const lo = min ?? Math.min(...values, baseline ?? Infinity);
  const hi = max ?? Math.max(...values, baseline ?? -Infinity);
  const span = hi - lo || 1;
  const top = main ? 44 : 28;
  const bottom = height - 28;
  const yAt = (v: number) => bottom - ((v - lo) / span) * (bottom - top);
  const n = points.length;
  const step = (W - 2 * PAD_X) / Math.max(1, n - 1);

  const band = (dates: readonly string[]) => {
    const idx = dates.map((d) => points.findIndex((p) => p.date === d)).filter((i) => i >= 0);
    if (idx.length === 0) return null;
    return { x: xAt(Math.min(...idx), n) - step / 2, w: (Math.max(...idx) - Math.min(...idx) + 1) * step };
  };
  const crashBand = band(crash);
  const baselineDay = band(experiment.slice(0, 1));
  const trialBand = band(experiment.slice(1));

  const drawn = points.map((p, i) => ({ ...p, i })).filter((p) => p.value !== undefined);
  const segments = drawn.slice(1).map((p, k) => ({ a: drawn[k], b: p }));
  const ghosts = points.map((p, i) => ({ ...p, i })).filter((p) => p.pending && p.value === undefined);
  const ghostY = baseline !== undefined ? yAt(baseline) : (top + bottom) / 2;

  return (
    <figure>
      <figcaption className={main ? "text-base font-semibold" : "text-sm font-medium text-muted"}>{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${height}`} className="mt-2 w-full" role="img" aria-label={`${title} by day`}>
        {crashBand && <rect x={crashBand.x} y={top - 10} width={crashBand.w} height={bottom - top + 20} rx="10" className="fill-bad-soft" />}
        {trialBand && <rect x={trialBand.x} y={top - 10} width={trialBand.w} height={bottom - top + 20} rx="10" className="fill-teal-soft" />}
        {main && crashBand && (
          <text x={crashBand.x + crashBand.w / 2} y={13} textAnchor="middle" className="fill-bad text-[13px]">
            Crash
          </text>
        )}
        {main && baselineDay && (
          <text x={baselineDay.x + baselineDay.w / 2} y={13} textAnchor="middle" className="fill-muted text-[13px]">
            Baseline
          </text>
        )}
        {main && trialBand && (
          <text x={trialBand.x + trialBand.w / 2} y={13} textAnchor="middle" className="fill-teal text-[13px]">
            Experiment
          </text>
        )}
        {baseline !== undefined && (
          <line x1={PAD_X - 12} x2={W - PAD_X + 12} y1={yAt(baseline)} y2={yAt(baseline)} strokeDasharray="2 5" className="stroke-muted/60" />
        )}
        {drawn.length > 1 && (
          <>
            <defs>
              <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="var(--color-ink)" stopOpacity={main ? 0.16 : 0.1} />
                <stop offset="1" stopColor="var(--color-ink)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon
              fill={`url(#${fillId})`}
              points={[
                `${xAt(drawn[0].i, n)},${bottom + 10}`,
                ...drawn.map((p) => `${xAt(p.i, n)},${yAt(p.value as number)}`),
                `${xAt(drawn[drawn.length - 1].i, n)},${bottom + 10}`,
              ].join(" ")}
            />
          </>
        )}
        {segments.map(({ a, b }) => (
          <line
            key={b.date}
            x1={xAt(a.i, n)}
            y1={yAt(a.value as number)}
            x2={xAt(b.i, n)}
            y2={yAt(b.value as number)}
            strokeWidth={main ? 3 : 2}
            strokeLinecap="round"
            className="stroke-ink"
          />
        ))}
        {drawn.map((p) => (
          <g key={p.date}>
            <circle
              cx={xAt(p.i, n)}
              cy={yAt(p.value as number)}
              r={main ? 5 : 4}
              strokeWidth="2"
              className={status ? DOT[strainWord(100 - (p.value as number))] : "fill-ink stroke-ink"}
            />
            <text x={xAt(p.i, n)} y={yAt(p.value as number) - 10} textAnchor="middle" className="num fill-ink text-[13px]">
              {p.value}
            </text>
          </g>
        ))}
        {ghosts.map((p) => (
          <circle key={p.date} data-ghost cx={xAt(p.i, n)} cy={ghostY} r={main ? 6 : 5} fill="none" strokeWidth="1.5" strokeDasharray="2 4" className="stroke-muted" opacity="0.8" />
        ))}
        {points.map((p, i) => (
          <text key={p.date} x={xAt(i, n)} y={height - 8} textAnchor="middle" className="fill-muted text-[13px]">
            {shortWeekday(p.date)} {Number(p.date.slice(8))}
          </text>
        ))}
      </svg>
    </figure>
  );
}
