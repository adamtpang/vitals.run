import { METRICS } from "@/lib/score";
import type { RoomView } from "@/lib/room";

// Pure render of the room. No links and no data access, so evals can render it directly.
export function RoomBoard({ view }: { view: RoomView }) {
  if (!view.enough || !view.spread) {
    return (
      <p className="mt-8 rounded-2xl border border-line bg-card p-5 text-muted" data-room="not-enough">
        Not enough bands yet. The room shows up once 5 bands have a score.
      </p>
    );
  }
  const { spread, tally, rows, total } = view;
  return (
    <div className="mt-8 xl:grid xl:grid-cols-[1.6fr_1fr] xl:gap-12">
      <section aria-label="Heart Strain by band">
        <h2 className="text-sm font-medium text-muted">Heart Strain by band, calmest first</h2>
        <p className="mt-2 text-sm" data-room="spread">
          Middle half of the room: <span className="num font-semibold">{spread.p25}</span> to{" "}
          <span className="num font-semibold">{spread.p75}</span>. Median{" "}
          <span className="num font-semibold">{spread.median}</span>. Range <span className="num">{spread.min}</span> to{" "}
          <span className="num">{spread.max}</span>.
        </p>
        <ol className="mt-3 flex flex-col gap-1.5">
          {rows.map((row) => (
            <li key={row.label} className="flex items-center gap-3 text-sm" data-band-row>
              <span className={`w-24 shrink-0 ${row.own ? "font-semibold text-ink" : "text-muted"}`}>
                {row.label}
                {row.own && <span className="ml-1.5 text-xs text-rose">you</span>}
              </span>
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-card">
                <span
                  className={`block h-full rounded-full ${row.own ? "bg-rose" : "bg-muted/45"}`}
                  style={{ width: `${row.heartStrain}%` }}
                />
              </span>
              <span className={`num w-8 text-right ${row.own ? "font-semibold text-rose" : "text-muted"}`}>
                {row.heartStrain}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10 xl:mt-0" aria-label="Top levers in the room">
        <h2 className="text-sm font-medium text-muted">What the room should change first</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {tally.map((item, i) => (
            <li key={item.metric} className="rounded-2xl border border-line bg-card p-4" data-tally={item.metric}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold xl:text-xl">
                  {i === 0 && <span className="mr-2 text-rose">#1</span>}
                  {METRICS[item.metric].label}
                </span>
                <span className="num text-muted">
                  {item.count} of {total}
                </span>
              </div>
              <span className="mt-3 block h-2 overflow-hidden rounded-full bg-raised">
                <span className="block h-full rounded-full bg-teal" style={{ width: `${(100 * item.count) / total}%` }} />
              </span>
            </li>
          ))}
        </ul>
        {view.hiddenLevers > 0 && (
          <p className="mt-3 text-xs text-muted">Levers shared by fewer than 5 bands are not shown.</p>
        )}
      </section>
    </div>
  );
}
