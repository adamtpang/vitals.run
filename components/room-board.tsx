import { Users } from "lucide-react";
import { strainTone } from "@/components/strain-ring";
import { METRICS } from "@/lib/score";
import { strainWord } from "@/lib/strain-bands";
import { K_ANON, type RoomRow, type RoomView } from "@/lib/room";

const X0 = 14;
const SCALE = 3.72;
const x = (strain: number) => X0 + strain * SCALE;

const PILL = {
  teal: "border-teal/40 bg-teal-soft text-teal",
  amber: "border-amber/50 text-amber",
  rose: "border-rose/40 bg-rose-soft text-rose",
} as const;

/** A band's last scored nights of Heart Strain. Nothing is drawn for a band with fewer than two. */
function Spark({ series, own }: { series?: number[]; own: boolean }) {
  if (!series || series.length < 2) return <span className="block h-6 w-16" aria-hidden="true" />;
  const px = (i: number) => 2 + (i * 60) / (series.length - 1);
  const py = (v: number) => 21 - (v / 100) * 18;
  return (
    <svg viewBox="0 0 64 24" className="h-6 w-16" aria-hidden="true" data-spark>
      <polyline
        points={series.map((v, i) => `${px(i)},${py(v)}`).join(" ")}
        fill="none"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={own ? "stroke-rose" : "stroke-muted"}
      />
      <circle cx={px(series.length - 1)} cy={py(series[series.length - 1])} r="2.5" className={own ? "fill-rose" : "fill-muted"} />
    </svg>
  );
}

function BandRow({ row }: { row: RoomRow }) {
  const status = { label: strainWord(row.heartStrain), pill: PILL[strainTone(row.heartStrain)] };
  return (
    <li className={`flex items-center gap-3 px-4 py-2.5 text-sm ${row.own ? "bg-rose-soft" : ""}`} data-band-row data-own={row.own || undefined}>
      <span className={`w-20 shrink-0 ${row.own ? "font-semibold text-ink" : "text-muted"}`}>{row.label}</span>
      <span className="w-8 shrink-0 text-xs font-semibold text-rose">{row.own ? "you" : ""}</span>
      <span className="mr-auto">
        <Spark series={row.series} own={row.own} />
      </span>
      <span className={`num w-8 text-right text-base font-semibold ${row.own ? "text-rose" : "text-ink"}`}>{row.heartStrain}</span>
      <span className={`inline-flex w-[4.75rem] shrink-0 justify-center rounded-full border px-2 py-1 text-xs font-semibold ${status.pill}`} data-status>
        {status.label}
      </span>
    </li>
  );
}

// Pure render of the room. No links and no data access, so evals can render it directly.
export function RoomBoard({ view }: { view: RoomView }) {
  if (!view.enough || !view.spread) {
    return (
      <div className="surface mt-8 flex flex-col items-center rounded-3xl px-6 py-12 text-center" data-room="not-enough">
        <span className="grid size-14 place-items-center rounded-full bg-raised text-muted">
          <Users className="size-6" aria-hidden />
        </span>
        <p className="mt-5 text-xl font-semibold tracking-tight">Not enough bands yet.</p>
        <p className="mt-2 max-w-sm text-muted">Other bands show up once {K_ANON} have a score. Until then nothing about a small group is shown.</p>
        <p className="mt-6 flex items-center gap-2" aria-label={`${view.total} of ${K_ANON} bands`}>
          {Array.from({ length: K_ANON }, (_, i) => (
            <span key={i} className={`size-3 rounded-full ${i < view.total ? "bg-teal" : "bg-track"}`} />
          ))}
          <span className="num ml-2 text-sm text-muted">
            {view.total} of {K_ANON}
          </span>
        </p>
      </div>
    );
  }
  const { spread, tally, rows, total } = view;
  const own = rows.find((row) => row.own);
  const others = rows.filter((row) => !row.own);
  const mid = Math.min(340, Math.max(60, (x(spread.p25) + x(spread.p75)) / 2));
  return (
    <div className="mt-6 xl:grid xl:grid-cols-[1.6fr_1fr] xl:gap-12">
      <section aria-label="Heart Strain by band">
        <div className="surface rounded-3xl p-5 xl:p-8" data-room="strip">
          <div className="flex flex-col gap-1 text-sm text-muted sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
            <h2 className="font-medium">Where you sit, steady to strained</h2>
            {own && (
              <span>
                Calmer than you: <span className="num font-semibold text-ink">{others.filter((r) => r.heartStrain < own.heartStrain).length}</span> of{" "}
                <span className="num">{others.length}</span>
              </span>
            )}
          </div>
          <svg
            viewBox="0 0 400 124"
            className="mt-3 w-full"
            role="img"
            aria-label={`Heart Strain of ${total} anonymous bands from 0 to 100${own ? `, with yours at ${own.heartStrain}` : ""}`}
          >
            <rect x={x(spread.p25)} y="58" width={x(spread.p75) - x(spread.p25)} height="28" rx="14" className="fill-teal-soft" />
            <line x1={X0} x2={x(100)} y1="72" y2="72" className="stroke-track" strokeWidth="2" strokeLinecap="round" />
            <line x1={x(spread.median)} x2={x(spread.median)} y1="56" y2="88" className="stroke-teal" strokeWidth="2" strokeLinecap="round" />
            {others.map((row) => (
              <circle key={row.label} cx={x(row.heartStrain)} cy="72" r="5.5" className="fill-muted" opacity="0.6" />
            ))}
            {own && (
              <>
                <circle cx={x(own.heartStrain)} cy="72" r="17" className="fill-rose" opacity="0.2" />
                <circle cx={x(own.heartStrain)} cy="72" r="10" className="fill-rose" />
                <text x={Math.min(360, Math.max(40, x(own.heartStrain)))} y="38" textAnchor="middle" className="num fill-ink text-[16px] font-semibold">
                  you, {own.heartStrain}
                </text>
              </>
            )}
            <text x={X0} y="116" className="num fill-muted text-[14px]">
              0
            </text>
            <text x={mid} y="116" textAnchor="middle" className="fill-teal text-[14px]">
              middle half
            </text>
            <text x={x(100)} y="116" textAnchor="end" className="num fill-muted text-[14px]">
              100
            </text>
          </svg>
          <p className="mt-1 text-sm" data-room="spread">
            Middle half of all bands: <span className="num font-semibold">{spread.p25}</span> to <span className="num font-semibold">{spread.p75}</span>.
            Median <span className="num font-semibold">{spread.median}</span>. Range <span className="num">{spread.min}</span> to{" "}
            <span className="num">{spread.max}</span>.
          </p>
        </div>

        <div className="surface mt-4 overflow-hidden rounded-3xl" data-room="table">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3 text-xs font-semibold tracking-[0.08em] text-muted uppercase">
            <span className="w-20 shrink-0">Band</span>
            <span className="w-8 shrink-0" />
            <span className="mr-auto">Nights</span>
            <span className="w-8 text-right">Strain</span>
            <span className="w-[4.75rem] shrink-0 text-center">Status</span>
          </div>
          <ol className="divide-y divide-line">
            {rows.map((row) => (
              <BandRow key={row.label} row={row} />
            ))}
          </ol>
        </div>
      </section>

      <section className="mt-8 xl:mt-0" aria-label="Top levers across all bands">
        <h2 className="text-sm font-medium text-muted">What most bands should change first</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {tally.map((item, i) => (
            <li key={item.metric} className="surface rounded-2xl p-4" data-tally={item.metric}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold xl:text-xl">
                  {i === 0 && <span className="mr-2 text-rose">#1</span>}
                  {METRICS[item.metric].label}
                </span>
                <span className="num text-muted">
                  {item.count} of {total}
                </span>
              </div>
              <span className="mt-3 block h-2.5 overflow-hidden rounded-full bg-track">
                <span className="block h-full rounded-full bg-teal" style={{ width: `${(100 * item.count) / total}%` }} />
              </span>
            </li>
          ))}
        </ul>
        {tally.length === 0 && <p className="mt-3 text-sm text-muted">No single lever is shared by {K_ANON} bands yet.</p>}
        {view.hiddenLevers > 0 && <p className="mt-3 text-xs text-muted">Levers shared by fewer than 5 bands are not shown.</p>}
      </section>
    </div>
  );
}
