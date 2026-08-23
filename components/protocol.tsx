import { Card, CardContent } from "@/components/ui/card";
import { Grade, type GradeLevel } from "@/components/grade";

export function StatsGrid({ stats }: { stats: { label: string; value: string }[] }) {
  return (
    <div className="my-10 grid grid-cols-2 gap-px border border-border bg-border">
      {stats.map((s) => (
        <Card key={s.label} className="border-0">
          <CardContent className="p-4">
            <div className="font-mono text-[0.72rem] uppercase tracking-wide text-muted-foreground">
              {s.label}
            </div>
            <div className="font-mono text-xl text-primary">{s.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ProtocolList({
  items,
}: {
  items: { title: string; note: string; grade?: GradeLevel }[];
}) {
  return (
    <ol className="my-6 list-none divide-y divide-border border-y border-border">
      {items.map((item, i) => (
        <li key={item.title} className="relative py-4 pl-11">
          <span className="absolute left-0 top-4 font-mono text-sm text-primary">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <strong className="text-foreground">{item.title}</strong>
            {item.grade ? <Grade level={item.grade} /> : null}
          </div>
          <span className="mt-1 block text-[0.92rem] text-muted-foreground">{item.note}</span>
        </li>
      ))}
    </ol>
  );
}

export function ProtocolTimeline({
  rows,
  label,
}: {
  rows: { t: string; d: string; grade?: GradeLevel }[];
  label?: string;
}) {
  return (
    <div className="my-4">
      <div className="border border-border bg-card p-5 font-mono text-sm">
        {rows.map((r) => (
          <div key={r.t} className="flex justify-between gap-4 py-1">
            <span className="flex shrink-0 items-baseline gap-2 text-primary">
              {r.t}
              {r.grade ? <Grade level={r.grade} /> : null}
            </span>
            <span className="text-right text-muted-foreground">{r.d}</span>
          </div>
        ))}
      </div>
      {label ? (
        <p className="mt-1 font-mono text-[0.8rem] text-muted-foreground">{label}</p>
      ) : null}
    </div>
  );
}
