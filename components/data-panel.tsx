import { PRESENTER_BEATS } from "@/lib/beats-data";
import type { RoomContext } from "@/lib/room-source";
import { METRICS } from "@/lib/score";
import { READ_PATHS } from "@/lib/sensorbio";

// Where the numbers come from, in plain words. Counts are read from the room, the client's path list and the saved recording.
export function DataPanel({ room }: { room: RoomContext }) {
  const stretches = [PRESENTER_BEATS.hard, PRESENTER_BEATS.normal].filter((s) => s !== undefined);
  const samples = stretches.reduce((sum, s) => sum + s.samples.length, 0);
  const signals = Object.values(METRICS).map((m) => m.label);
  const rows: { term: string; detail: React.ReactNode }[] = [
    {
      term: "Bands",
      detail: room.live
        ? `${room.view.total} real bands scored${room.asked ? `, of ${room.asked} paired` : ""}. Stored as "Band N", no names.`
        : "One real band. The others on this screen are samples until five real bands have a score.",
    },
    {
      term: "Sensor Bio API",
      detail: (
        <>
          {READ_PATHS.length} paths, read-only:{" "}
          {READ_PATHS.map((p, i) => (
            <span key={p}>
              {i > 0 && ", "}
              <code className="num text-xs">{p}</code>
            </span>
          ))}
          . Vitals never writes to a band or an account.
        </>
      ),
    },
    { term: "Signals", detail: `Up to ${signals.length}, when the band reports them: ${signals.join(", ")}.` },
    {
      term: "Raw pulse",
      detail: `${samples} samples at ${PRESENTER_BEATS.hard.hz} Hz, shown as beats behind the number. ${PRESENTER_BEATS.source}`,
    },
    { term: "Not used", detail: "The live SDK stream. It needs a phone app, and Vitals is a web app." },
  ];
  return (
    <section className="surface mt-8 rounded-3xl p-5 xl:p-6" aria-labelledby="data-title" data-data-panel>
      <h2 id="data-title" className="text-lg font-semibold">
        Where the numbers come from
      </h2>
      <p className="mt-1 text-sm text-muted">Everything in Vitals is read from Sensor Bio bands.</p>
      <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-[9rem_1fr]">
        {rows.map((row) => (
          <div key={row.term} className="contents">
            <dt className="font-semibold">{row.term}</dt>
            <dd className="leading-relaxed text-muted">{row.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
