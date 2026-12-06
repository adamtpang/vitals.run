import { Chip } from "@/components/chip";
import { signed, type EffectRow } from "@/lib/plan-progress";

const LABEL_TONE = { small: "quiet", medium: "amber", large: "teal" } as const;

/** Change against a person's normal, one card per signal. */
export function EffectList({ rows }: { rows: EffectRow[] }) {
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
      {rows.map((row) => (
        <li key={row.title} className="rounded-2xl border border-line bg-raised p-4">
          <p className="text-sm text-muted">{row.title}</p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-2">
            <span className="num text-3xl font-semibold tracking-tight">{row.change}</span>
            <span data-effect-label>
              <Chip tone={LABEL_TONE[row.effect.label]}>{row.effect.label} effect</Chip>
            </span>
          </p>
          <p className="num mt-2 text-xs text-muted">{signed(row.effect.d, 2)} baseline spreads</p>
        </li>
      ))}
    </ul>
  );
}
